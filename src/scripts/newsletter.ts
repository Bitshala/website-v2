// Shared newsletter signup for every [data-newsletter-form] on the page
// (home calendar block, first-visit popup). Each form posts the email to the
// Google Sheet web app in data-endpoint (scripts/newsletter-sheet.gs), then
// swaps itself for the [data-newsletter-success] panel in the same
// [data-newsletter] wrapper.

export const SUBSCRIBED_KEY = "bitshala-newsletter-subscribed";
export const SUBSCRIBED_EVENT = "bitshala:newsletter-subscribed";

export const isSubscribed = () => {
  try {
    return localStorage.getItem(SUBSCRIBED_KEY) === "1";
  } catch {
    return false;
  }
};

const markSubscribed = () => {
  try {
    localStorage.setItem(SUBSCRIBED_KEY, "1");
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  document.dispatchEvent(new CustomEvent(SUBSCRIBED_EVENT));
};

type Tone = "success" | "error" | "info";

const setStatus = (status: HTMLElement, message: string, tone: Tone) => {
  status.textContent = message;
  status.dataset.tone = message ? tone : "";
};

// Swap a form for its success panel. Returns false if it has none.
const showSuccess = (form: HTMLFormElement, focus: boolean) => {
  const success = form
    .closest<HTMLElement>("[data-newsletter]")
    ?.querySelector<HTMLElement>("[data-newsletter-success]");
  if (!success) return false;
  form.classList.add("hidden");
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

    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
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

    try {
      // Apps Script web apps send no CORS headers, so the response is
      // opaque: a resolved fetch means the request reached Google, which is
      // all the browser lets us see.
      await fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        body: new URLSearchParams({ email, page: location.pathname }),
      });

      form.reset();
      setStatus(status, "", "info");
      if (!showSuccess(form, true)) {
        setStatus(status, "You're subscribed! Thanks for joining.", "success");
      }
      markSubscribed();
    } catch {
      setStatus(status, "Could not subscribe right now. Try again later.", "error");
    } finally {
      button.disabled = false;
      button.textContent = originalLabel ?? "Subscribe";
    }
  });
};

let listening = false;

export const initNewsletterForms = () => {
  document
    .querySelectorAll<HTMLFormElement>("[data-newsletter-form]")
    .forEach(bindForm);

  // A signup from one form (e.g. the popup) updates the others on the page.
  if (!listening) {
    listening = true;
    document.addEventListener(SUBSCRIBED_EVENT, () => {
      document
        .querySelectorAll<HTMLFormElement>("[data-newsletter-form]")
        .forEach((form) => showSuccess(form, false));
    });
  }
};
