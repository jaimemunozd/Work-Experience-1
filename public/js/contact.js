const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");

let formToken = null;

let tokenReceivedAt = 0;

async function getFormToken() {
  formToken = null;

  try {
    const response = await fetch("/contact/token");

    if (!response.ok) {
      throw new Error("Unable to generate token.");
    }

    const data = await response.json();
    formToken = data.token;

    tokenReceivedAt = Date.now();
  } catch (error) {
    console.error(error);
  }
}

getFormToken();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!formToken || Date.now() - tokenReceivedAt >= 29 * 60 * 1000) {
    await getFormToken();

    statusEl.textContent = "Please wait a moment and try again.";
    return;
  }

  if (Date.now() - tokenReceivedAt < 3000) {
    statusEl.textContent = "Please wait a moment and try again.";
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.textContent = "";
  statusEl.className = "form-status";

  const data = Object.fromEntries(new FormData(form));
  data.token = formToken;

  try {
    const response = await fetch("/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.error || "Something went wrong.");
    }

    form.reset();
    statusEl.textContent = "Thanks, we'll be in touch within one business day.";
    statusEl.classList.add("form-status--success");
  } catch (error) {
    statusEl.textContent =
      error.message ||
      "Something went wrong. Please email hello@calicomedia.co instead.";
    statusEl.classList.add("form-status--error");
  } finally {
    await getFormToken();
    button.disabled = false;
  }
});
