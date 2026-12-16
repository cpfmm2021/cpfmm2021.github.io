// Sends the contact form without leaving the page.
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
const button = form.querySelector("button");

form.addEventListener("submit", async event => {
    event.preventDefault();
    const { sending, sent, failed } = form.dataset;
    const label = button.textContent;
    button.disabled = true;
    button.textContent = sending;
    status.textContent = "";
    try {
        const response = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)) });
        if (!response.ok || !(await response.json()).ok) throw new Error("not accepted");
        form.elements.message.value = "";
        status.textContent = sent;
    } catch {
        // What was written stays in the form.
        status.textContent = failed;
    } finally {
        button.disabled = false;
        button.textContent = label;
    }
});
