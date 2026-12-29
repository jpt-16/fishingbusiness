(() => {
  const shop = window.SHOP;
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const slug = (name) => name.toLowerCase().replace(/ /g, "-");

  /* catalog */
  const lifestyle = {
    "Midnight Tarpon": "shorts-tarpon-boat",
    "Palm Shade": "shorts-palm-boardwalk",
    "Trailer Lights": "shorts-trailer-ramp",
    "Flats Map": "shorts-flats-dock",
  };
  const collections = {
    "Inshore": ["Midnight Tarpon", "Silver Snook", "Dock Lights", "Mangrove Run", "Sunset Strike", "First Cast"],
    "Off the Dock": ["Clean Cast", "Wake Lines", "Palm Shade", "Dock Knot", "Rain Check", "Run to the Inlet"],
    "Weekend Drop": ["Channel Marker", "Tidal Camo", "Trailer Lights", "Pre-Dawn", "Snook Stripe", "Color Change"],
    "South Florida": ["Copper Tail", "Beach Run", "Silver Flash", "Permit Flats", "Peacock Canal", "Offshore Stripes"],
    "Open Water": ["Bait Ball", "Flats Map", "Bluewater", "Reef Run", "Glass Water", "Silver King"],
  };
  const full = (n) => `assets/img/${n}.webp`;
  const shorts = Object.entries(collections).flatMap(([collection, names]) =>
    names.map((name) => ({
      id: slug(name), name, collection, kind: "shorts",
      label: `${name} swim shorts`,
      detail: `Hooked swim shorts, ${collection}`,
      photos: [lifestyle[name] && full(lifestyle[name]), `assets/img/shorts/${slug(name)}.webp`].filter(Boolean),
      card: `assets/img/shorts/${slug(name)}.webp`,
    })));
  const shirts = [
    {
      id: "rod-flag-reel-dlz", name: "Rod flag hoodie, Reel DLZ", kind: "shirt",
      label: "Rod flag hooded long sleeve (Reel DLZ)",
      detail: "White hooded long sleeve with the rod and fish flag on the back",
      photos: ["reeldlz-casting", "reeldlz-hanger", "reeldlz-deck", "shirt-front-logo"].map(full),
      card: "assets/img/reeldlz-casting-600.webp",
    },
    {
      id: "rod-flag-fish-usa", name: "Rod flag hoodie, Fish USA", kind: "shirt",
      label: "Rod flag hooded long sleeve (Fish USA)",
      detail: "White hooded long sleeve with the rod and fish flag on the back",
      photos: ["fishusa-pier", "fishusa-fighting", "fishusa-helm", "fishusa-sand", "shirt-front-logo"].map(full),
      card: "assets/img/fishusa-pier-600.webp",
    },
  ];
  const products = [...shirts, ...shorts];

  /* drop list signup */
  let count = 0;
  function signupForm() {
    const id = `signup-${++count}`;
    const form = el("form", { className: "signup" });
    form.innerHTML = `
      <label for="${id}">Email</label>
      <div class="signup-row">
        <input id="${id}" name="email" type="email" autocomplete="email" required>
        <button class="button lime">Notify me</button>
      </div>
      <input class="trap" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="status" role="status"></p>`;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const status = $(".status", form);
      const button = $("button", form);
      if (!shop.signupEmail) {
        status.textContent = "Signups aren't open yet, so your email wasn't saved. Please check back soon.";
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
        status.textContent = "You're on the list. We'll email you when it drops.";
      } catch {
        status.textContent = "That didn't go through. Check your connection and try again.";
      } finally {
        button.disabled = false;
      }
    });
    return form;
  }
  document.querySelectorAll("[data-signup]").forEach((slot) => slot.append(signupForm()));

  /* product preview */
  const dialog = el("dialog", { id: "product" });
  dialog.setAttribute("aria-labelledby", "product-title");
  document.body.append(dialog);

  function openProduct(p) {
    const main = el("img", { className: "main", src: p.photos[0], alt: p.label });
    const thumbs = el("div", { className: "thumbs" });
    if (p.photos.length > 1) {
      p.photos.forEach((src, i) => {
        const b = el("button", { type: "button" }, el("img", { src, alt: "" }));
        b.setAttribute("aria-label", `Photo ${i + 1}`);
        b.setAttribute("aria-pressed", String(i === 0));
        b.addEventListener("click", () => {
          main.src = src;
          [...thumbs.children].forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
        });
        thumbs.append(b);
      });
    }
    const info = el("div", { className: "product-info" });
    info.innerHTML = `
      <button type="button" class="close">Close</button>
      <h2 id="product-title"></h2><p class="detail"></p>
      <p><strong>Coming soon. Get an email when it drops.</strong></p>`;
    $("h2", info).textContent = p.name;
    $(".detail", info).textContent = p.detail;
    $(".close", info).addEventListener("click", () => dialog.close());
    info.append(signupForm());
    dialog.replaceChildren(el("div", { className: "product-body" }, el("div", {}, main, thumbs), info));
    dialog.showModal();
  }

  const card = (p) => {
    const b = el("button", { type: "button", className: "card" },
      el("img", { src: p.card, alt: "", loading: "lazy" }),
      el("strong", { textContent: p.name }));
    b.addEventListener("click", () => openProduct(p));
    return el("li", {}, b);
  };

  /* page sections */
  const shirtList = $("#shirt-list");
  if (shirtList) shirtList.append(...shirts.map(card));

  const featured = $("#featured-list");
  if (featured) {
    const picks = ["midnight-tarpon", "flats-map", "peacock-canal", "copper-tail"];
    featured.append(...picks.map((id) => card(products.find((p) => p.id === id))));
  }

  const shortsList = $("#shorts-list");
  if (shortsList) {
    const filters = $("#filters");
    const show = (collection) => {
      shortsList.replaceChildren(...shorts.filter((p) => collection === "All" || p.collection === collection).map(card));
      [...filters.children].forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === collection)));
    };
    ["All", ...Object.keys(collections)].forEach((name) => {
      const b = el("button", { type: "button", textContent: name });
      b.addEventListener("click", () => show(name));
      filters.append(b);
    });
    show("All");
  }

  const contact = $("footer .contact");
  if (shop.phone) contact.append(el("p", {}, el("a", { href: `tel:${shop.phone.replace(/[^\d+]/g, "")}`, textContent: shop.phone })));
  if (shop.instagram) contact.append(el("p", {}, el("a", { href: `https://instagram.com/${encodeURIComponent(shop.instagram)}`, textContent: `@${shop.instagram} on Instagram` })));
})();
