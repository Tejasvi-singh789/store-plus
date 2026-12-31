(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const els = {
    form: $("product-form"),
    image: $("product-image"),
    colorName: $("color-name"),
    colors: $("color-options"),
    sizes: $("size-options"),
    status: $("stock-status"),
    summary: $("stock-summary"),
    addButton: $("add-button"),
    feedback: $("feedback"),
    cartCount: $("cart-count"),
    drawer: $("drawer"),
    lines: $("cart-lines"),
    subtotal: $("subtotal"),
    shipping: $("shipping-note"),
    grid: $("grid"),
    search: $("search"),
    category: $("category"),
    sort: $("sort"),
    savedOnly: $("saved-only"),
    savedCount: $("saved-count"),
    results: $("results"),
    track: $("related-track"),
    prev: $("prev-button"),
    next: $("next-button")
  };

  // Single source of truth for the UI
  const state = {
    color: PRODUCT.colors[0].id,
    size: null,
    cart: {},     // e.g. { "dress|indigo|M": 2 }
    wishlist: []  // product ids
  };

  const FREE_SHIPPING = 5000;
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  });

  /* ---------- Cart model ---------- */

  const makeKey = (id, variant, size) => [id, variant, size].join("|");

  // Returns product details for a cart key, or null if the key is not valid
  function lookup(key) {
    const [id, variant, size] = key.split("|");
    if (id === "dress") {
      const color = PRODUCT.colors.find((c) => c.id === variant);
      if (!color || !PRODUCT.sizes.includes(size)) return null;
      return {
        name: PRODUCT.name, price: PRODUCT.price, image: color.image,
        detail: color.name + ", size " + size, stock: PRODUCT.stock[variant][size]
      };
    }
    const item = CATALOG.find((p) => p.id === id);
    if (!item || !Object.prototype.hasOwnProperty.call(item.stock, size)) return null;
    return {
      name: item.name, price: item.price, image: item.image,
      detail: size === "One size" ? size : "Size " + size, stock: item.stock[size]
    };
  }

  const available = (key) => lookup(key).stock - (state.cart[key] || 0);

  // Storage can be blocked or contain old data, so read it defensively
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem("atelier-demo")) || {};
      Object.entries(saved.cart || {}).forEach(([key, qty]) => {
        const item = lookup(key);
        if (item && Number.isInteger(qty) && qty > 0 && item.stock > 0) {
          state.cart[key] = Math.min(qty, item.stock);
        }
      });
      if (Array.isArray(saved.wishlist)) {
        state.wishlist = saved.wishlist.filter((id) => CATALOG.some((p) => p.id === id));
      }
    } catch (error) { /* start with an empty cart */ }
  }

  function save() {
    try {
      localStorage.setItem("atelier-demo", JSON.stringify({ cart: state.cart, wishlist: state.wishlist }));
    } catch (error) { /* the page still works without storage */ }
  }

  function changeQuantity(key, amount) {
    if (amount > 0 && available(key) <= 0) return;
    const qty = (state.cart[key] || 0) + amount;
    if (qty > 0) state.cart[key] = qty;
    else delete state.cart[key];
    save();
    render();
    renderCart();
    renderGrid();
  }

  const getColor = () => PRODUCT.colors.find((c) => c.id === state.color);

  // Stock still available = catalogue stock minus what is already in the cart
  const remaining = (color, size) => available(makeKey("dress", color, size));

  /* ---------- Option controls (built once) ---------- */

  function createOption(group, value, labelContent, labelClass) {
    const wrapper = document.createElement("div");
    const input = document.createElement("input");
    const label = document.createElement("label");

    input.type = "radio";
    input.name = group;
    input.value = value;
    input.id = group + "-" + value;
    input.className = "options__input";
    label.htmlFor = input.id;
    label.className = labelClass;
    label.append(...labelContent);

    wrapper.append(input, label);
    return wrapper;
  }

  function createText(className, text) {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text;
    return span;
  }

  function buildOptions() {
    PRODUCT.colors.forEach((color) => {
      els.colors.append(createOption(
        "color", color.id,
        [createText("visually-hidden", color.name)],
        "swatch swatch--" + color.id
      ));
    });

    PRODUCT.sizes.forEach((size) => {
      els.sizes.append(createOption(
        "size", size,
        [createText("size__name", size), createText("size__note", "")],
        "size"
      ));
    });

    // Preload so colour changes are instant
    PRODUCT.colors.forEach((color) => { new Image().src = color.image; });
  }

  /* ---------- Rendering ---------- */

  function render() {
    const color = getColor();

    els.image.src = color.image;
    els.image.alt = "Wrap dress in " + color.name;
    els.colorName.textContent = color.name;
    $("color-" + color.id).checked = true;

    PRODUCT.sizes.forEach((size) => {
      const input = $("size-" + size);
      const label = input.nextElementSibling;
      const soldOut = remaining(color.id, size) <= 0;

      input.checked = size === state.size;
      label.classList.toggle("size--out", soldOut);
      label.querySelector(".size__note").textContent = soldOut ? "Out of stock" : "In stock";
    });

    renderStatus(color);
  }

  function renderStatus(color) {
    const inStock = PRODUCT.sizes.filter((s) => remaining(color.id, s) > 0);
    const outOfStock = PRODUCT.sizes.filter((s) => remaining(color.id, s) <= 0);

    els.summary.textContent =
      "In stock: " + (inStock.join(", ") || "none") +
      " · Out of stock: " + (outOfStock.join(", ") || "none");

    let message = "Choose a size to check availability.";
    let buttonText = "Select a size";
    let canAdd = false;

    if (state.size) {
      const left = remaining(color.id, state.size);
      canAdd = left > 0;
      buttonText = canAdd ? "Add to Cart" : "Out of stock";

      if (!canAdd) {
        message = state.size + " is out of stock in " + color.name + ". Try another size or colour.";
      } else {
        message = state.size + " is in stock in " + color.name +
          (left <= 2 ? " (only " + left + " left)." : ".");
      }
    }

    els.status.textContent = message;
    els.status.classList.toggle("stock--out", Boolean(state.size) && !canAdd);
    els.addButton.textContent = buttonText;
    els.addButton.disabled = !canAdd;
  }

  /* ---------- Events ---------- */

  els.form.addEventListener("change", (event) => {
    const { name, value } = event.target;
    if (name === "color") state.color = value;
    if (name === "size") state.size = value;
    els.feedback.textContent = "";
    render();
  });

  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.size || remaining(state.color, state.size) <= 0) return;

    els.feedback.textContent = "Added " + getColor().name + ", size " + state.size + " to your cart.";
    changeQuantity(makeKey("dress", state.color, state.size), 1);
  });

  /* ---------- Small DOM helper ---------- */

  function create(tag, props, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  /* ---------- Cart drawer ---------- */

  function renderCart() {
    let count = 0;
    let total = 0;
    els.lines.textContent = "";

    Object.entries(state.cart).forEach(([key, qty]) => {
      const item = lookup(key);
      count += qty;
      total += qty * item.price;

      const button = (text, label, action, amount) => {
        const node = create("button", { type: "button", className: "step", textContent: text });
        node.setAttribute("aria-label", label + " " + item.name + ", " + item.detail);
        node.dataset.key = key;
        node.dataset.action = action;
        node.dataset.amount = amount;
        return node;
      };
      const plus = button("+", "Add one", "plus", 1);
      plus.disabled = available(key) <= 0;

      els.lines.append(create("li", { className: "line" },
        create("img", { src: item.image, alt: "", width: 64, height: 80 }),
        create("div", {},
          create("strong", { textContent: item.name }),
          create("p", { textContent: item.detail + " · " + money.format(item.price) }),
          create("div", { className: "line__controls" },
            button("−", "Remove one", "minus", -1),
            create("span", { textContent: qty }),
            plus,
            button("Remove", "Remove", "remove", -qty)
          )
        )
      ));
    });

    if (!count) els.lines.append(create("li", { textContent: "Your cart is empty." }));
    els.cartCount.textContent = count;
    els.subtotal.textContent = money.format(total);
    els.shipping.textContent = total >= FREE_SHIPPING
      ? "You have free shipping."
      : "Add " + money.format(FREE_SHIPPING - total) + " more for free shipping.";
  }

  els.lines.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { key, action, amount } = button.dataset;
    changeQuantity(key, Number(amount));

    // The list was redrawn, so put keyboard focus back
    const same = [...els.lines.querySelectorAll("button")].find(
      (b) => b.dataset.key === key && b.dataset.action === action && !b.disabled
    );
    (same || $("close-cart")).focus();
  });

  $("cart-button").addEventListener("click", () => els.drawer.showModal());
  $("close-cart").addEventListener("click", () => els.drawer.close());
  els.drawer.addEventListener("click", (event) => {
    if (event.target === els.drawer) els.drawer.close(); // backdrop click
  });

  /* ---------- Product listing ---------- */

  const chosenSizes = {}; // remembers each card's dropdown

  function visibleProducts() {
    const query = els.search.value.trim().toLowerCase();
    const list = CATALOG.filter((p) =>
      p.name.toLowerCase().includes(query) &&
      (els.category.value === "all" || p.category === els.category.value) &&
      (!els.savedOnly.checked || state.wishlist.includes(p.id))
    );
    if (els.sort.value === "low") list.sort((a, b) => a.price - b.price);
    if (els.sort.value === "high") list.sort((a, b) => b.price - a.price);
    return list;
  }

  function renderGrid() {
    const list = visibleProducts();
    els.grid.textContent = "";

    list.forEach((item) => {
      const sizes = Object.keys(item.stock);
      const left = (s) => available(makeKey(item.id, "default", s));
      const size = chosenSizes[item.id] || sizes.find((s) => left(s) > 0) || sizes[0];

      const select = create("select", { id: "size-for-" + item.id },
        ...sizes.map((s) => create("option", {
          value: s,
          textContent: left(s) > 0 ? s : s + " (out of stock)"
        }))
      );
      select.value = size;
      select.setAttribute("aria-label", "Size for " + item.name);
      select.dataset.id = item.id;

      const saved = state.wishlist.includes(item.id);
      const heart = create("button", { type: "button", className: "heart", id: "save-" + item.id, textContent: saved ? "♥" : "♡" });
      heart.setAttribute("aria-label", "Wishlist " + item.name);
      heart.setAttribute("aria-pressed", saved);
      heart.dataset.save = item.id;

      const add = create("button", {
        type: "button", className: "button", id: "add-" + item.id,
        disabled: left(size) <= 0,
        textContent: left(size) > 0 ? "Add to Cart" : "Out of stock"
      });
      add.dataset.add = item.id;

      els.grid.append(create("li", { className: "item" },
        heart,
        create("img", { src: item.image, alt: item.name, width: 800, height: 1000, loading: "lazy" }),
        create("h3", { textContent: item.name }),
        create("p", { textContent: money.format(item.price) }),
        select,
        add
      ));
    });

    els.savedCount.textContent = state.wishlist.length;
    els.results.textContent = list.length
      ? list.length + (list.length === 1 ? " product" : " products")
      : "No products match. Try a different search or filter.";
  }

  els.grid.addEventListener("change", (event) => {
    const { id } = event.target.dataset;
    chosenSizes[id] = event.target.value;
    renderGrid();
    $("size-for-" + id).focus();
  });

  els.grid.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { add, save: saveId } = button.dataset;

    if (add) {
      changeQuantity(makeKey(add, "default", $("size-for-" + add).value), 1);
    } else {
      state.wishlist = state.wishlist.includes(saveId)
        ? state.wishlist.filter((id) => id !== saveId)
        : [...state.wishlist, saveId];
      save();
      renderGrid();
    }
    const target = $(button.id);
    if (target && !target.disabled) target.focus();
  });

  [els.search, els.category, els.sort, els.savedOnly].forEach((control) =>
    control.addEventListener("input", renderGrid)
  );

  /* ---------- Related products carousel ---------- */

  function buildRelated() {
    RELATED.forEach((item) => {
      const card = document.createElement("li");
      card.className = "card";

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.name;
      image.width = 800;
      image.height = 1000;
      image.loading = "lazy";

      const title = document.createElement("h3");
      title.textContent = item.name;

      const price = document.createElement("p");
      price.textContent = money.format(item.price);

      card.append(image, title, price);
      els.track.append(card);
    });
  }

  function updateArrows() {
    const maxScroll = els.track.scrollWidth - els.track.clientWidth;
    els.prev.disabled = els.track.scrollLeft <= 1;
    els.next.disabled = els.track.scrollLeft >= maxScroll - 1;
  }

  function scrollByCard(direction) {
    const card = els.track.querySelector(".card");
    const gap = parseFloat(getComputedStyle(els.track).columnGap) || 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    els.track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduceMotion ? "auto" : "smooth"
    });
  }

  els.prev.addEventListener("click", () => scrollByCard(-1));
  els.next.addEventListener("click", () => scrollByCard(1));
  els.track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);

  load();
  buildOptions();
  buildRelated();
  render();
  renderCart();
  renderGrid();
  updateArrows();
})();
