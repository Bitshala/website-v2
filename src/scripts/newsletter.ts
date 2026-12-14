// Shared newsletter signup for every [data-newsletter-form] on the page
// (footer, home calendar block, first-visit popup). Each form posts
// { email } as JSON to its data-endpoint and writes feedback into the
// [data-newsletter-status] element inside the same [data-newsletter] wrapper.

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
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      form.reset();
      setStatus(
        status,
        "Subscribed. Watch your inbox for the next issue.",
        "success",
      );
      markSubscribed();
    } catch {
      setStatus(status, "Could not subscribe right now. Try again later.", "error");
    } finally {
      button.disabled = false;
      button.textContent = originalLabel ?? "Subscribe";
    }
  });
};

export const initNewsletterForms = () => {
  document
    .querySelectorAll<HTMLFormElement>("[data-newsletter-form]")
    .forEach(bindForm);
};
