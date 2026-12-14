// Shared newsletter signup for every [data-newsletter-form] on the page
// (home calendar block, first-visit popup). Each form posts the email to the
// Google Sheet web app in data-endpoint (scripts/newsletter-sheet.gs), then
// swaps itself for the [data-newsletter-success] panel in the same
// [data-newsletter] wrapper.
//
// The sheet script replies the same way whether or not an email is already
// on the list (so nobody can use it to check who is subscribed), and it never
// stores an email twice. "Already subscribed" is therefore only known per
// browser, through localStorage.

// Same rule as isValidEmail() in scripts/newsletter-sheet.gs: plain
// addresses only, so the client never shows success for an email the sheet
// would reject.
const EMAIL_PATTERN = /^[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const REQUEST_TIMEOUT_MS = 15000;

export const SUBSCRIBED_KEY = "bitshala-newsletter-subscribed";
export const SUBSCRIBED_EVENT = "bitshala:newsletter-subscribed";

type SuccessKind = "new" | "returning";
type SubscribedDetail = { source: HTMLFormElement };

const SUCCESS_TEXT: Record<SuccessKind, { title: string; body: string }> = {
  new: {
    title: "You're subscribed!",
    body: "Thanks for joining. Bitshala Monthly will land in your inbox.",
  },
  returning: {
    title: "You're subscribed",
    body: "This browser already signed up. Bitshala Monthly lands in your inbox.",
  },
};

let activeRequests = 0;

// True while any newsletter form is waiting on the sheet script.
export const isSubmitting = () => activeRequests > 0;

export const isSubscribed = () => {
  try {
    return localStorage.getItem(SUBSCRIBED_KEY) === "1";
  } catch {
    return false;
  }
};

const markSubscribed = (source: HTMLFormElement) => {
  try {
    localStorage.setItem(SUBSCRIBED_KEY, "1");
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  document.dispatchEvent(
    new CustomEvent<SubscribedDetail>(SUBSCRIBED_EVENT, {
      detail: { source },
    }),
  );
};

type Tone = "success" | "error" | "info";

const setStatus = (status: HTMLElement, message: string, tone: Tone) => {
  status.textContent = message;
  status.dataset.tone = message ? tone : "";
};

const partsOf = (form: HTMLFormElement) => {
  const wrapper = form.closest<HTMLElement>("[data-newsletter]");
  return {
    status: wrapper?.querySelector<HTMLElement>("[data-newsletter-status]"),
    success: wrapper?.querySelector<HTMLElement>("[data-newsletter-success]"),
    input: form.querySelector<HTMLInputElement>('input[name="email"]'),
  };
};

// Swap a form for its success panel. Returns false if it has none. The
// panel is labelled by its own title and body, so focusing it is the one
// screen-reader announcement (the status region is cleared and hidden).
const showSuccess = (
  form: HTMLFormElement,
  focus: boolean,
  kind: SuccessKind,
) => {
  const { status, success } = partsOf(form);
  if (!success) return false;
  const text = SUCCESS_TEXT[kind];
  const title = success.querySelector("[data-newsletter-success-title]");
  const body = success.querySelector("[data-newsletter-success-body]");
  if (title) title.textContent = text.title;
  if (body) body.textContent = text.body;
  if (status) {
    setStatus(status, "", "info");
    status.classList.add("hidden");
  }
  form.classList.replace("flex", "hidden");
  success.classList.replace("hidden", "flex");
  if (focus) success.focus({ preventScroll: true });
  return true;
};

// Back from the success panel to the form, e.g. to sign up another email.
const showForm = (form: HTMLFormElement) => {
  const { status, success, input } = partsOf(form);
  success?.classList.replace("flex", "hidden");
  form.classList.replace("hidden", "flex");
  status?.classList.remove("hidden");
  input?.focus();
};

const bindForm = (form: HTMLFormElement) => {
  if (form.dataset.bound === "1") return;
  form.dataset.bound = "1";

  const { status, success, input } = partsOf(form);
  const button = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  );
  if (!status || !input || !button) return;

  success
    ?.querySelector("[data-newsletter-reset]")
    ?.addEventListener("click", () => showForm(form));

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
    activeRequests += 1;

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
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!data.ok) {
        if (data.error === "invalid_email") {
          setStatus(status, "Enter a valid email address.", "error");
          input.focus();
          return;
        }
        throw new Error(data.error ?? "rejected");
      }

      form.reset();
      if (!showSuccess(form, true, "new")) {
        const text = SUCCESS_TEXT.new;
        setStatus(status, `${text.title} ${text.body}`, "success");
      }
      markSubscribed(form);
    } catch {
      // Another form may have succeeded meanwhile and hidden this one.
      if (!form.classList.contains("hidden")) {
        setStatus(
          status,
          "Could not subscribe right now. Try again later.",
          "error",
        );
      }
    } finally {
      activeRequests -= 1;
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

  // A signup from one form (e.g. the popup) updates the others on the page,
  // quietly: focus and the announcement stay with the form that was used.
  if (!listening) {
    listening = true;
    document.addEventListener(SUBSCRIBED_EVENT, (event) => {
      const { source } = (event as CustomEvent<SubscribedDetail>).detail;
      document
        .querySelectorAll<HTMLFormElement>("[data-newsletter-form]")
        .forEach((form) => {
          if (form !== source) showSuccess(form, false, "new");
        });
    });
  }
};
