import fallbackSnapshot from "../../data/fellowships-fallback.json" with { type: "json" };

export type FellowRecord = {
  id: string;
  displayName: string | null;
  githubProfileUrl: string | null;
  projectName: string | null;
  projectGithubLink: string | null;
  type: "DEVELOPER" | "EDUCATOR";
  kind: "FELLOWSHIP" | "STARTER_GRANT";
};

export type ProjectLink = {
  name: string;
  href: string | null;
};

export type Person = {
  key: string;
  name: string;
  avatar: string | null;
  githubUser: string | null;
  github: string | null;
  profileLabel: string | null;
  profileUrl: string | null;
  projects: ProjectLink[];
  desc: string | null;
  starterGrant: boolean;
};

export type FellowGroup = {
  id: "developers" | "designers" | "educators" | "alumni";
  title: string;
  people: Person[];
};

const API_URL =
  "https://api.bitshala.org/fellowships/public";
const PAGE_SIZE = 100; // API maximum
const MAX_PAGES = 10;
const REQUEST_TIMEOUT_MS = 10_000;
const AVATAR_TIMEOUT_MS = 4_000;
const MAX_RETRIES = 3;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour (avoids hitting rate limits in dev)

const RESERVED_GITHUB_PATHS = new Set([
  "about",
  "account",
  "collections",
  "contact",
  "enterprise",
  "events",
  "explore",
  "features",
  "issues",
  "login",
  "marketplace",
  "new",
  "notifications",
  "orgs",
  "pricing",
  "pulls",
  "search",
  "security",
  "settings",
  "signup",
  "sponsors",
  "topics",
  "trending",
]);

// Local portraits already in public/ for fellows who don't have a GitHub URL in the API.
const LOCAL_AVATARS: Record<string, string> = {
  amol: "/people/amol.png",
  bala: "/apprenticeship/bala.webp",
  "btc noob": "/apprenticeship/btcnoob.webp",
  chaitika: "/apprenticeship/chaitika.webp",
  codingp110: "/apprenticeship/codingp110.webp",
  digant: "/apprenticeship/digant.webp",
  satori: "/people/satori.png",
};

let recordsCache: {
  at: number;
  records: FellowRecord[];
} | null = null;
const avatarCache = new Map<string, string | null>();

export const safeHttpUrl = (
  raw: string | null | undefined,
): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:"
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
};

export const extractGithubUser = (
  raw: string | null | undefined,
): string | null => {
  const validUrl = safeHttpUrl(raw);
  if (!validUrl) return null;
  try {
    const parsed = new URL(validUrl);
    const host = parsed.hostname.toLowerCase();
    if (host !== "github.com" && host !== "www.github.com")
      return null;
    const segments = parsed.pathname
      .split("/")
      .filter(Boolean);
    if (segments.length !== 1) return null;
    const candidate = segments[0];
    if (
      !/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(
        candidate,
      )
    ) {
      return null;
    }
    if (RESERVED_GITHUB_PATHS.has(candidate.toLowerCase()))
      return null;
    return candidate;
  } catch {
    return null;
  }
};

export const getInitial = (name: string): string =>
  (name.match(/[\p{L}\p{N}]/u)?.[0] ?? "?").toUpperCase();

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const retryDelayMs = (
  res: Response | null,
  attempt: number,
): number => {
  if (res) {
    const retryAfter = Number(
      res.headers.get("retry-after"),
    );
    if (Number.isFinite(retryAfter) && retryAfter > 0) {
      return Math.min(retryAfter * 1000, 10_000);
    }
    const rateReset = Number(
      res.headers.get("x-ratelimit-reset"),
    );
    if (
      res.status === 429 &&
      Number.isFinite(rateReset) &&
      rateReset > 0
    ) {
      // Header can be either delta-seconds or epoch-seconds.
      const seconds =
        rateReset > 1_000_000_000
          ? rateReset - Math.floor(Date.now() / 1000)
          : rateReset;
      if (seconds > 0)
        return Math.min(seconds * 1000 + 150, 10_000);
    }
  }
  return Math.min(400 * 2 ** attempt, 5_000);
};

async function fetchJsonWithRetry(
  url: string,
  fetchImpl: typeof fetch = fetch,
): Promise<any> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const res = await fetchImpl(url, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (res.ok) return await res.json();

      const retryable =
        res.status === 429 || res.status >= 500;
      if (!retryable || attempt === MAX_RETRIES - 1) {
        throw new Error(
          `HTTP ${res.status} from ${url}`,
        );
      }
      await sleep(retryDelayMs(res, attempt));
    } catch (err) {
      lastError = err;
      if (attempt === MAX_RETRIES - 1) throw lastError;
      await sleep(retryDelayMs(null, attempt));
    }
  }
  throw lastError;
}

const getFallbackRecords = (): FellowRecord[] =>
  Array.isArray(fallbackSnapshot?.records)
    ? (fallbackSnapshot.records as FellowRecord[])
    : [];

export async function fetchFellowRecords(
  fetchImpl: typeof fetch = fetch,
  { bypassCache = false } = {},
): Promise<{
  records: FellowRecord[];
  source: "api" | "fallback";
}> {
  if (
    !bypassCache &&
    recordsCache &&
    Date.now() - recordsCache.at < CACHE_TTL_MS
  ) {
    return { records: recordsCache.records, source: "api" };
  }

  const records: FellowRecord[] = [];
  const seen = new Set<string>();

  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const data = await fetchJsonWithRetry(
        `${API_URL}?pageSize=${PAGE_SIZE}&page=${page}`,
        fetchImpl,
      );
      const batch: FellowRecord[] = Array.isArray(
        data?.records,
      )
        ? data.records
        : [];
      const fresh = batch.filter(
        (r) => r?.id && !seen.has(r.id),
      );
      fresh.forEach((r) => seen.add(r.id));
      records.push(...fresh);

      const total = Number(data?.totalRecords) || 0;
      if (
        fresh.length === 0 ||
        batch.length < PAGE_SIZE ||
        (total > 0 && records.length >= total)
      ) {
        break;
      }
    }

    if (records.length > 0) {
      recordsCache = { at: Date.now(), records };
      return { records, source: "api" };
    }
    throw new Error("API returned 0 fellowship records");
  } catch (err) {
    const fallback = getFallbackRecords();
    console.warn(
      `[fellowships] Live API fetch failed; using fallback snapshot (${fallback.length} records):`,
      err instanceof Error ? err.message : err,
    );
    return { records: fallback, source: "fallback" };
  }
}

// Resolve github.com/<user>.png?size=96 redirects at build time so the browser
// loads directly from avatars.githubusercontent.com with zero 302 hops.
export async function resolveGithubAvatars(
  usernames: string[],
  fetchImpl: typeof fetch = fetch,
): Promise<Map<string, string | null>> {
  const unique = [
    ...new Set(usernames.map((u) => u.trim()).filter(Boolean)),
  ];
  const resolved = new Map<string, string | null>();
  const toResolve: string[] = [];

  for (const user of unique) {
    const lower = user.toLowerCase();
    if (avatarCache.has(lower)) {
      resolved.set(lower, avatarCache.get(lower) ?? null);
    } else {
      toResolve.push(user);
    }
  }

  const CONCURRENCY = 6;
  let index = 0;

  const worker = async () => {
    while (index < toResolve.length) {
      const user = toResolve[index++];
      const lower = user.toLowerCase();
      const proxyUrl = `https://github.com/${encodeURIComponent(user)}.png?size=96`;
      try {
        const res = await fetchImpl(proxyUrl, {
          method: "HEAD",
          redirect: "manual",
          signal: AbortSignal.timeout(AVATAR_TIMEOUT_MS),
        });
        if (res.status >= 300 && res.status < 400) {
          const location = safeHttpUrl(
            res.headers.get("location"),
          );
          const finalUrl = location ?? proxyUrl;
          avatarCache.set(lower, finalUrl);
          resolved.set(lower, finalUrl);
        } else if (res.status === 404 || res.status === 410) {
          avatarCache.set(lower, null);
          resolved.set(lower, null);
        } else if (res.ok) {
          avatarCache.set(lower, proxyUrl);
          resolved.set(lower, proxyUrl);
        } else {
          resolved.set(lower, proxyUrl);
        }
      } catch {
        // Network/timeout error at build time: let the browser try proxyUrl
        // (with an onerror fallback to the initial-letter badge).
        resolved.set(lower, proxyUrl);
      }
    }
  };

  await Promise.all(
    Array.from(
      { length: Math.min(CONCURRENCY, toResolve.length) },
      () => worker(),
    ),
  );

  return resolved;
}

const richnessScore = (p: Person): number =>
  (p.avatar ? 4 : 0) +
  (p.projects.length > 0 ? 2 : 0) +
  (p.github || p.profileUrl ? 1 : 0);

// One API record per fellowship; merge records that belong to one person.
export function mergeApiRecords(
  list: FellowRecord[],
  resolvedAvatars: Map<string, string | null> = new Map(),
): Person[] {
  const byKey = new Map<string, Person>();
  const keyByName = new Map<string, string>();

  for (const r of list) {
    const name = (r.displayName ?? "").trim();
    if (!name) continue;

    const normName = name.toLowerCase();
    const user = extractGithubUser(r.githubProfileUrl);
    const ghKey = user ? `gh:${user.toLowerCase()}` : null;

    // Match either by GitHub handle or by an existing person with the same name.
    let key = ghKey ?? keyByName.get(normName) ?? `name:${normName}`;
    let person = byKey.get(key);

    if (!person && ghKey && keyByName.has(normName)) {
      const existingNameKey = keyByName.get(normName)!;
      const existing = byKey.get(existingNameKey);
      if (existing && !existing.githubUser) {
        byKey.delete(existingNameKey);
        existing.key = ghKey;
        byKey.set(ghKey, existing);
        keyByName.set(normName, ghKey);
        person = existing;
        key = ghKey;
      }
    }

    if (!person) {
      const avatarFromGh = user
        ? resolvedAvatars.has(user.toLowerCase())
          ? (resolvedAvatars.get(user.toLowerCase()) ?? null)
          : `https://github.com/${encodeURIComponent(user)}.png?size=96`
        : null;
      const localAvatar = LOCAL_AVATARS[normName] ?? null;

      person = {
        key,
        name,
        avatar: avatarFromGh ?? localAvatar,
        githubUser: user,
        github: user ? `https://github.com/${user}` : null,
        profileLabel: null,
        profileUrl: null,
        projects: [],
        desc: null,
        starterGrant: false,
      };
      byKey.set(key, person);
      keyByName.set(normName, key);
    } else if (user && !person.githubUser) {
      person.githubUser = user;
      person.github = `https://github.com/${user}`;
      const avatarFromGh = resolvedAvatars.has(
        user.toLowerCase(),
      )
        ? (resolvedAvatars.get(user.toLowerCase()) ?? null)
        : `https://github.com/${encodeURIComponent(user)}.png?size=96`;
      if (avatarFromGh) person.avatar = avatarFromGh;
    }

    const projectName = (r.projectName ?? "").trim();
    if (projectName) {
      const projectHref = safeHttpUrl(r.projectGithubLink);
      const existingProj = person.projects.find(
        (p) =>
          p.name.toLowerCase() === projectName.toLowerCase(),
      );
      if (!existingProj) {
        person.projects.push({
          name: projectName,
          href: projectHref,
        });
      } else if (!existingProj.href && projectHref) {
        existingProj.href = projectHref;
      }
    }

    if (r.kind === "STARTER_GRANT") {
      person.starterGrant = true;
    }
  }

  return [...byKey.values()].sort((a, b) => {
    const scoreDiff = richnessScore(b) - richnessScore(a);
    if (scoreDiff !== 0) return scoreDiff;
    return a.name.localeCompare(b.name, undefined, {
      sensitivity: "base",
    });
  });
}

type CuratedInput = {
  name: string;
  desc: string;
  avatar?: string;
  github?: string;
  profileLabel?: string;
  profileUrl?: string;
};

const curated = ({
  name,
  desc,
  avatar,
  github,
  profileLabel,
  profileUrl,
}: CuratedInput): Person => {
  const user = extractGithubUser(github);
  const safeProfileUrl = safeHttpUrl(profileUrl);
  return {
    key: `curated:${name.toLowerCase()}`,
    name,
    avatar: avatar ?? null,
    githubUser: user,
    github: user ? `https://github.com/${user}` : null,
    profileLabel: safeProfileUrl
      ? (profileLabel ?? null)
      : null,
    profileUrl: safeProfileUrl,
    projects: [],
    desc,
    starterGrant: false,
  };
};

const DESIGNERS: Person[] = [
  curated({
    name: "Deeksha",
    desc: "UX patterns and interaction design for TwelveCash and Arora.",
    avatar: "/apprenticeship/deeksha.webp",
    profileLabel: "Portfolio",
    profileUrl: "https://deekshasatapathy.framer.website/",
  }),
  curated({
    name: "Nandini",
    desc: "User study and design improvements at Saving Satoshi.",
    avatar: "/apprenticeship/nandini.webp",
  }),
  curated({
    name: "Veronika",
    desc: "Usability research and interface prototypes for federated ecash.",
    avatar: "/apprenticeship/v.webp",
  }),
  curated({
    name: "paperpsych",
    desc: "Working with the Bitcoin Design Community.",
    avatar: "/apprenticeship/paper.webp",
    github: "https://github.com/paperpsych",
  }),
];

const ALUMNI: Person[] = [
  curated({
    name: "Faisal",
    desc: "Non-tech guy, cohort top-performer. Now hosts Latest in Bitcoin Tech and the Mastering Bitcoin clubs.",
    avatar: "/apprenticeship/faisal.webp",
    profileLabel: "@faisal_qrs",
    profileUrl: "https://x.com/faisal_qrs",
  }),
  curated({
    name: "Bitaloo",
    desc: "Left Oracle to work full-time on Bitcoin open source. Building on Stratum V2.",
    avatar: "/apprenticeship/bitaloo.webp",
    github: "https://github.com/Shourya742",
  }),
  curated({
    name: "Rishabh",
    desc: "Bitcoin privacy advocate developing the Coinswap Protocol.",
    avatar: "/apprenticeship/rishabh.webp",
    profileLabel: "@rishkwal",
    profileUrl: "https://x.com/rishkwal",
  }),
  curated({
    name: "Harsh Mahajan",
    desc: "Straight from college, via the fellowship, became a backend engineer at Bitgo.",
    avatar: "/apprenticeship/tremploar.webp",
    github: "https://github.com/007harshmahajan",
  }),
  curated({
    name: "Neo",
    desc: "Skilled writer slinging serious code at Coinswap.",
    avatar: "/apprenticeship/neo.webp",
    github: "https://github.com/NeoZ666",
  }),
  curated({
    name: "Claddy",
    desc: "Two-time Summer of Bitcoin alum, now a full-time Rust developer.",
    avatar: "/apprenticeship/claddy.webp",
    github: "https://github.com/claddyy",
  }),
  curated({
    name: "Joshua",
    desc: "Started with Silent Payments, moved into a full-time position at Ark Labs.",
    avatar: "/apprenticeship/joshua.webp",
    github: "https://github.com/aruokhai",
  }),
  curated({
    name: "Tanveer",
    desc: "Early-career dev working on Bitcoin privacy and Silent Payments.",
    avatar: "/testimonial/tanveer.png",
    github: "https://github.com/notTanveer",
  }),
  curated({
    name: "Whoami",
    desc: "Shipping code at Coinswap and other OSS since day 1.",
    avatar: "/apprenticeship/whoami.webp",
    github: "https://github.com/KnowWhoami",
  }),
  curated({
    name: "Sushant",
    desc: "Designing the frontier of Ecash UX at Sovran Wallet.",
    avatar: "/apprenticeship/sushant.webp",
    profileLabel: "Behance",
    profileUrl: "https://www.behance.net/sushantfaujdar",
  }),
  curated({
    name: "Sanya",
    desc: "Designing for BTCPay Server, one figma file at a time.",
    avatar: "/apprenticeship/sanya.webp",
    github: "https://github.com/sanya031",
  }),
];

export async function getFellowGroups(
  fetchImpl: typeof fetch = fetch,
  { bypassCache = false } = {},
): Promise<FellowGroup[]> {
  const { records } = await fetchFellowRecords(fetchImpl, {
    bypassCache,
  });

  const githubUsers = records
    .map((r) => extractGithubUser(r.githubProfileUrl))
    .filter((u): u is string => Boolean(u));
  const resolvedAvatars = await resolveGithubAvatars(
    githubUsers,
    fetchImpl,
  );

  const developers = mergeApiRecords(
    records.filter((r) => r.type === "DEVELOPER"),
    resolvedAvatars,
  );
  const educators = mergeApiRecords(
    records.filter((r) => r.type === "EDUCATOR"),
    resolvedAvatars,
  );

  // Exclude anyone currently listed as an active fellow from Alumni so they
  // don't appear duplicated across tabs (e.g. Tanveer).
  const activeNames = new Set(
    [...developers, ...educators].map((p) =>
      p.name.toLowerCase(),
    ),
  );
  const activeGithubs = new Set(
    [...developers, ...educators]
      .map((p) => p.githubUser?.toLowerCase())
      .filter((u): u is string => Boolean(u)),
  );
  const alumni = ALUMNI.filter(
    (p) =>
      !activeNames.has(p.name.toLowerCase()) &&
      !(
        p.githubUser &&
        activeGithubs.has(p.githubUser.toLowerCase())
      ),
  );

  const allGroups: FellowGroup[] = [
    {
      id: "developers",
      title: "Developers",
      people: developers,
    },
    {
      id: "designers",
      title: "Designers",
      people: DESIGNERS,
    },
    {
      id: "educators",
      title: "Educators",
      people: educators,
    },
    {
      id: "alumni",
      title: "Alumni",
      people: alumni,
    },
  ];

  return allGroups.filter((g) => g.people.length > 0);
}
