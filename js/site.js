(() => {
  const shop = window.SHOP;
  const form = document.getElementById("signup");
  const status = form.querySelector(".status");
  const button = form.querySelector("button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!shop.signupEmail) {
      status.textContent = "Signups aren't open yet, so your details weren't saved. Please check back soon.";
      return;
    }
    button.disabled = true;
    status.textContent = "Signing you up…";
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(shop.signupEmail)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: "New Reel DLZ drop signup", ...Object.fromEntries(new FormData(form)) }),
      });
      const data = await res.json();
      if (!res.ok || String(data.success) !== "true") throw new Error("not accepted");
      form.reset();
      status.textContent = "You're on the list. We'll let you know when we drop.";
    } catch {
      status.textContent = "That didn't go through. Check your connection and try again.";
    } finally {
      button.disabled = false;
    }
  });
})();
