(() => {
  const shop = window.SHOP;
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const slug = (name) => name.toLowerCase().replace(/ /g, "-");
  const priceText = (n) => (typeof n === "number" ? "$" + n.toFixed(2) : "Price on request");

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

  /* order list, kept in this browser */
  const KEY = "reeldlz-order";
  let items = [];
  try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch { items = []; }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage blocked: list lasts for this page */ }
    renderOrder();
  };

  /* sending */
  async function send(subject, fields, status, button) {
    const text = [subject, ...Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join("\n");
    const box = status.nextElementSibling;
    box.replaceChildren();
    if (shop.orderEmail) {
      button.disabled = true;
      status.textContent = "Sending…";
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(shop.orderEmail)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: subject, ...fields }),
        });
        const data = await res.json();
        if (!res.ok || String(data.success) !== "true") throw new Error("not accepted");
        status.textContent = "Sent. We'll get back to you to confirm price and payment.";
        return true;
      } catch {
        status.textContent = "That didn't send. Copy the message below and text or email it to us.";
      } finally {
        button.disabled = false;
      }
    } else {
      status.textContent = "Online sending isn't switched on yet. Copy this message and send it to Reel DLZ.";
    }
    const copy = el("button", { type: "button", className: "button ghost", textContent: "Copy message" });
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = "Copied"; }
      catch { copy.textContent = "Select the text above to copy it"; }
    });
    box.append(el("div", { className: "output", textContent: text }), copy);
    if (shop.phone) {
      box.append(" ", el("a", { className: "button", href: `sms:${shop.phone.replace(/[^\d+]/g, "")}?&body=${encodeURIComponent(text)}`, textContent: "Text it to us" }));
    }
    return false;
  }

  /* order drawer */
  const order = el("dialog", { id: "order" });
  order.setAttribute("aria-labelledby", "order-title");
  order.innerHTML = `
    <div class="inner">
      <header><h2 id="order-title">Your order</h2><form method="dialog"><button class="close">Close</button></form></header>
      <ul></ul>
      <p class="empty">Nothing here yet. Pick a shirt or a pair of shorts and add your size.</p>
      <form class="checkout">
        <div class="field"><label for="o-name">Name</label><input id="o-name" name="Name" autocomplete="name" required></div>
        <div class="field"><label for="o-contact">Phone or email</label><input id="o-contact" name="Contact" required></div>
        <div class="field"><label for="o-note">Note (optional)</label><textarea id="o-note" name="Note"></textarea></div>
        <p>No payment is taken here. We confirm price and payment with you first.</p>
        <button class="button lime">Send order</button>
        <p class="status" role="status"></p><div></div>
      </form>
    </div>`;
  document.body.append(order);

  function renderOrder() {
    $(".bag span").textContent = items.reduce((n, i) => n + i.qty, 0);
    $("ul", order).replaceChildren(...items.map((item, index) => {
      const remove = el("button", { type: "button", className: "remove", textContent: "Remove" });
      remove.setAttribute("aria-label", `Remove ${item.label}, size ${item.size}`);
      remove.addEventListener("click", () => { items.splice(index, 1); save(); });
      return el("li", {},
        el("img", { src: item.img, alt: "" }),
        el("span", { textContent: `${item.label}, size ${item.size}, qty ${item.qty}` }),
        remove);
    }));
    $(".empty", order).hidden = items.length > 0;
    $(".checkout", order).hidden = items.length === 0 && !$(".status", order).textContent;
  }

  $(".checkout", order).addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    if (!items.length) return;
    const list = items.map((i) => `${i.qty} x ${i.label}, size ${i.size}`).join("; ");
    const sent = await send("New Reel DLZ order", { Items: list, ...Object.fromEntries(new FormData(form)) }, $(".status", form), $(".button.lime", form));
    if (sent) { items = []; form.reset(); save(); }
  });

  $(".bag").addEventListener("click", () => {
    $(".status", order).textContent = "";
    $(".status", order).nextElementSibling.replaceChildren();
    renderOrder();
    order.showModal();
  });

  /* product dialog */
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
      <h2 id="product-title"></h2><p class="detail"></p><p><strong class="price"></strong></p>
      <form>
        <div class="pair">
          <div class="field"><label for="p-size">Size</label><select id="p-size" name="size" required><option value="">Choose a size</option></select></div>
          <div class="field"><label for="p-qty">Quantity</label><input id="p-qty" name="qty" type="number" min="1" max="20" value="1" required></div>
        </div>
        <button class="button lime">Add to order</button>
        <p class="status" role="status"></p>
      </form>`;
    $("h2", info).textContent = p.name;
    $(".detail", info).textContent = p.detail;
    $(".price", info).textContent = priceText(shop.prices[p.kind]);
    $("select", info).append(...shop.sizes.map((s) => el("option", { textContent: s })));
    $(".close", info).addEventListener("click", () => dialog.close());
    $("form", info).addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.target);
      const size = data.get("size");
      const qty = Number(data.get("qty"));
      const found = items.find((i) => i.id === p.id && i.size === size);
      if (found) found.qty += qty;
      else items.push({ id: p.id, label: p.label, size, qty, img: p.card });
      save();
      $(".status", info).textContent = `Added. Open "Order" at the top to send it.`;
    });
    dialog.replaceChildren(el("div", { className: "product-body" }, el("div", {}, main, thumbs), info));
    dialog.showModal();
  }

  const card = (p) => {
    const b = el("button", { type: "button", className: "card" },
      el("img", { src: p.card, alt: "", loading: "lazy" }),
      el("strong", { textContent: p.name }),
      el("span", { textContent: priceText(shop.prices[p.kind]) }));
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

  const stock = $("#stock");
  if (stock && shop.gear.length) {
    stock.hidden = false;
    $("ul", stock).append(...shop.gear.map((g) => el("li", {},
      el("div", { className: "card" },
        ...(g.photo ? [el("img", { src: g.photo, alt: g.name, loading: "lazy" })] : []),
        el("strong", { textContent: g.name }),
        el("span", { textContent: [priceText(g.price), g.note].filter(Boolean).join(", ") })))));
  }

  const gearForm = $("#gear-form");
  if (gearForm) {
    gearForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const sent = await send("Reel DLZ gear request", Object.fromEntries(new FormData(gearForm)), $(".status", gearForm), $("button", gearForm));
      if (sent) gearForm.reset();
    });
  }

  const contact = $("footer .contact");
  if (shop.phone) contact.append(el("p", {}, el("a", { href: `tel:${shop.phone.replace(/[^\d+]/g, "")}`, textContent: shop.phone })));
  if (shop.instagram) contact.append(el("p", {}, el("a", { href: `https://instagram.com/${encodeURIComponent(shop.instagram)}`, textContent: `@${shop.instagram} on Instagram` })));

  renderOrder();
})();
