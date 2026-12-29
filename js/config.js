// The settings the owner fills in. Nothing else needs editing to turn ordering on.
window.SHOP = {
  // Orders and gear requests are emailed here through formsubmit.co.
  // The first submission sends a one-time activation link to this address.
  orderEmail: "",
  phone: "",      // for example "(305) 555-0100"
  instagram: "",  // handle without the @

  // Numbers in dollars. null shows "Price on request".
  prices: { shirt: null, shorts: null },

  sizes: ["S", "M", "L", "XL", "XXL"],

  // Gear he has in stock. Add items like:
  // { name: "Brand and model", price: 49, photo: "assets/img/gear/reel.jpg", note: "Size 3000" }
  gear: [],
};
