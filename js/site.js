(() => {
  const form = document.getElementById("signup");
  const status = form.querySelector(".status");
  const button = form.querySelector("button");

  // Tell screen readers about a bad field at the same moment it is outlined.
  const mark = (input) => input.setAttribute("aria-invalid", String(input.matches(":user-invalid")));
  form.addEventListener("focusout", (e) => e.target.matches("input") && mark(e.target));
  form.addEventListener("input", (e) => e.target.hasAttribute("aria-invalid") && mark(e.target));
  form.addEventListener("invalid", (e) => e.target.setAttribute("aria-invalid", "true"), true);
  form.addEventListener("reset", () => form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid")));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = "Signing you up…";
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (res.status === 503) {
        status.textContent = "Signups aren't open yet, so your details weren't saved. Please check back soon.";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      form.reset();
      status.textContent = data.already
        ? "You're already on the list."
        : data.emailed
          ? "You're on the list. Check your email."
          : "You're on the list. We'll let you know when we drop.";
    } catch {
      status.textContent = "That didn't go through. Check your details and try again.";
    } finally {
      button.disabled = false;
    }
  });
})();
