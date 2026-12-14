// Shared newsletter signup for every [data-newsletter-form] on the page
// (home calendar block, first-visit popup). Each form posts the email to the
// Google Sheet web app in data-endpoint (scripts/newsletter-sheet.gs), then
// swaps itself for the [data-newsletter-success] panel in the same
// [data-newsletter] wrapper.

// Same rule as isValidEmail() in scripts/newsletter-sheet.gs: plain
// addresses only, so the client never shows success for an email the sheet
// would reject.
const EMAIL_PATTERN = /^[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const REQUEST_TIMEOUT_MS = 15000;

export const SUBSCRIBED_KEY = "bitshala-newsletter-subscribed";
export const SUBSCRIBED_EVENT = "bitshala:newsletter-subscribed";

export const isSubscribed = () => {
  try {
    return localStorage.getItem(SUBSCRIBED_KEY) === "1";
  } catch {
    return false;
  }
};

const markSubscribed = (kind: SuccessKind) => {
  try {
    localStorage.setItem(SUBSCRIBED_KEY, "1");
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  document.dispatchEvent(
    new CustomEvent<SuccessKind>(SUBSCRIBED_EVENT, { detail: kind }),
  );
};

type Tone = "success" | "error" | "info";

const setStatus = (status: HTMLElement, message: string, tone: Tone) => {
  status.textContent = message;
  status.dataset.tone = message ? tone : "";
};

type SuccessKind = "new" | "already" | "returning";

const SUCCESS_TEXT: Record<SuccessKind, { title: string; body: string }> = {
  new: {
    title: "You're subscribed!",
    body: "Thanks for joining. Bitshala Monthly will land in your inbox.",
  },
  already: {
    title: "You're already subscribed",
    body: "That email is already on the list, so there's nothing more to do.",
  },
  returning: {
    title: "You're subscribed",
    body: "This browser already signed up. Bitshala Monthly lands in your inbox.",
  },
};

// Swap a form for its success panel. Returns false if it has none.
const showSuccess = (
  form: HTMLFormElement,
  focus: boolean,
  kind: SuccessKind = "new",
) => {
  const success = form
    .closest<HTMLElement>("[data-newsletter]")
    ?.querySelector<HTMLElement>("[data-newsletter-success]");
  if (!success) return false;
  const text = SUCCESS_TEXT[kind];
  const title = success.querySelector("[data-newsletter-success-title]");
  const body = success.querySelector("[data-newsletter-success-body]");
  if (title) title.textContent = text.title;
  if (body) body.textContent = text.body;
  form.classList.replace("flex", "hidden");
  success.classList.replace("hidden", "flex");
  if (focus) success.focus({ preventScroll: true });
  return true;
};

const bindForm = (form: HTMLFormElement) => {
  if (form.dataset.bound === "1") return;
  form.dataset.bound = "1";

  const wrapper = form.closest<HTMLElement>("[data-newsletter]");
  const status = wrapper?.querySelector<HTMLElement>(
    "[data-newsletter-status]",
  );
  const input = form.querySelector<HTMLInputElement>('input[name="email"]');
  const button = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  );
  if (!status || !input || !button) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = input.value.trim().toLowerCase();
    if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
      setStatus(status, "Enter a valid email address.", "error");
      input.focus();
      return;
    }

    const endpoint = form.dataset.endpoint?.trim();
    if (!endpoint) {
      setStatus(
        status,
        "Newsletter signup is not connected yet. Email contact@bitshala.org to subscribe.",
        "info",
      );
      return;
    }

    const originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = "Subscribing...";
    setStatus(status, "", "info");

    // Sent to the sheet script as "website" (its honeypot parameter).
    const honeypot =
      form.querySelector<HTMLInputElement>('input[name="hp_ref"]')?.value ??
      "";

    const controller = new AbortController();
    const timer = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    );

    try {
      // A form-encoded POST is a "simple" CORS request (no preflight), and
      // Apps Script answers with Access-Control-Allow-Origin: *, so we can
      // read its JSON and only show success once the row is saved.
      const res = await fetch(endpoint, {
        method: "POST",
        body: new URLSearchParams({
          email,
          page: location.pathname,
          website: honeypot,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        ok?: boolean;
        already?: boolean;
        error?: string;
      };
      if (!data.ok) {
        if (data.error === "invalid_email") {
          setStatus(status, "Enter a valid email address.", "error");
          input.focus();
          return;
        }
        throw new Error(data.error ?? "rejected");
      }

      form.reset();
      // The always-present status region announces the result to screen
      // readers; when the visible success panel shows, keep it sr-only so
      // the message isn't shown twice.
      const kind: SuccessKind = data.already ? "already" : "new";
      const text = SUCCESS_TEXT[kind];
      setStatus(status, `${text.title}. ${text.body}`, "success");
      if (showSuccess(form, true, kind)) status.classList.add("sr-only");
      markSubscribed(kind);
    } catch {
      setStatus(status, "Could not subscribe right now. Try again later.", "error");
    } finally {
      window.clearTimeout(timer);
      button.disabled = false;
      button.textContent = originalLabel ?? "Subscribe";
    }
  });
};

let listening = false;

export const initNewsletterForms = () => {
  const forms = document.querySelectorAll<HTMLFormElement>(
    "[data-newsletter-form]",
  );
  forms.forEach(bindForm);

  // This browser already subscribed: show that instead of the email box.
  if (isSubscribed()) {
    forms.forEach((form) => showSuccess(form, false, "returning"));
  }

  // A signup from one form (e.g. the popup) updates the others on the page.
  if (!listening) {
    listening = true;
    document.addEventListener(SUBSCRIBED_EVENT, (event) => {
      const kind = (event as CustomEvent<SuccessKind>).detail ?? "new";
      document
        .querySelectorAll<HTMLFormElement>("[data-newsletter-form]")
        .forEach((form) => showSuccess(form, false, kind));
    });
  }
};
