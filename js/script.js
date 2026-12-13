(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const header = $(".site-header");
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  const backToTop = $("#backToTop");

  const setMenu = (open) => {
    menuToggle?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    mobileNav?.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };

  menuToggle?.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  $$("#mobileNav a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") { setMenu(false); setBagOpen(false); }
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      event.preventDefault();
      $("#destinationSearch")?.focus();
    }
  });

  let scrollTicking = false;
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      header?.classList.toggle("is-scrolled", y > 12);
      backToTop?.classList.toggle("is-visible", y > 500);
      scrollTicking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const cards = $$(".destination-card");
  const chips = $$(".filter-chip");
  const search = $("#destinationSearch");
  const emptyState = $("#emptyState");
  let activeFilter = "all";

  const applyFilters = () => {
    const term = (search?.value || "").trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const categoryMatches = activeFilter === "all" || card.dataset.category === activeFilter;
      const searchText = [card.dataset.search, card.textContent].join(" ").toLowerCase();
      const searchMatches = !term || searchText.includes(term);
      const show = categoryMatches && searchMatches;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (emptyState) emptyState.hidden = visible !== 0;
  };

  chips.forEach(chip => chip.addEventListener("click", () => {
    activeFilter = chip.dataset.filter || "all";
    chips.forEach(item => {
      const selected = item === chip;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    applyFilters();
  }));
  search?.addEventListener("input", applyFilters);

  // Reveal content as it enters the viewport; keep it visible for reduced-motion users.
  const revealTargets = $$(".destination-card, .section-heading, .experience-copy, .about-content, .visit-copy");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = (index % 4) * 70 + "ms";
      revealObserver.observe(element);
    });
  }

  const sections = $$("main section[id]");
  const navLinks = $$(".desktop-nav .nav-link");
  if ("IntersectionObserver" in window && navLinks.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("active", active);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => navObserver.observe(section));
  }

  $("#year").textContent = new Date().getFullYear();


  // Product catalogue and local-only shopping bag demo.
  const productData = {
    biscuits: { name: "Assorted biscuits", price: 2500 },
    chocolate: { name: "Chocolate treats", price: 1200 },
    juice: { name: "Fruit juice", price: 1800 },
    cocacola: { name: "Coca-Cola", price: 1000 },
    fanta: { name: "Fanta Orange", price: 1000 },
    sprite: { name: "Sprite", price: 1000 },
    pepsi: { name: "Pepsi", price: 1000 },
    maltina: { name: "Maltina", price: 1200 },
    maltaguinness: { name: "Malta Guinness", price: 1200 },
    fivealive: { name: "Five Alive", price: 1800 },
    chivita: { name: "Chivita", price: 2000 },
    hollandia: { name: "Hollandia Yoghurt", price: 2000 },
    eva: { name: "Eva Bottled Water", price: 500 },
    schweppes: { name: "Schweppes", price: 1500 },
    redwine: { name: "Red wine (18+)", price: 12000 },
    whitewine: { name: "White wine (18+)", price: 13000 },
    sparklingwine: { name: "Sparkling wine (18+)", price: 18000 },
    wine: { name: "Wine selection (18+)", price: 12000 },
    bicycle: { name: "Everyday bicycle", price: 185000 },
    christmas: { name: "Christmas decorations", price: 8500 },
    kitchen: { name: "Kitchen essentials", price: 6000 },
    hamper: { name: "Gift hamper", price: 15000 }
  };
  const bag = new Map();
  const productCards = $(".product-card");
  const productSearch = $("#productSearch");
  const productEmpty = $("#productEmpty");
  const catalogFilters = $(".catalog-filter");
  let catalogFilter = "all";
  const formatNaira = amount => "₦" + amount.toLocaleString("en-NG");
  const bagDrawer = $("#bagDrawer");
  const bagScrim = $("#bagScrim");
  const renderBag = () => {
    const count = [...bag.values()].reduce((sum, item) => sum + item.quantity, 0);
    $("#bagCount").textContent = String(count);
    const items = $("#bagItems");
    items.replaceChildren();
    let total = 0;
    if (!count) {
      const empty = document.createElement("p");
      empty.textContent = "Your bag is empty. Add something from the catalogue.";
      items.append(empty);
    }
    bag.forEach((item, key) => {
      total += item.price * item.quantity;
      const row = document.createElement("div");
      row.className = "bag-item";
      const name = document.createElement("strong");
      name.textContent = item.name;
      const price = document.createElement("span");
      price.textContent = formatNaira(item.price * item.quantity);
      const controls = document.createElement("div");
      controls.className = "bag-quantity";
      const minus = document.createElement("button");
      minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label", "Remove one " + item.name);
      minus.addEventListener("click", () => { item.quantity -= 1; if (item.quantity <= 0) bag.delete(key); renderBag(); });
      const qty = document.createElement("span"); qty.textContent = String(item.quantity);
      const plus = document.createElement("button");
      plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label", "Add one " + item.name);
      plus.addEventListener("click", () => { item.quantity += 1; renderBag(); });
      controls.append(minus, qty, plus);
      row.append(name, price, controls);
      items.append(row);
    });
    $("#bagTotal").textContent = formatNaira(total);
  };
  const setBagOpen = open => {
    bagDrawer?.classList.toggle("is-open", open);
    bagDrawer?.setAttribute("aria-hidden", String(!open));
    bagScrim?.classList.toggle("is-visible", open);
    document.body.classList.toggle("bag-open", open);
  };
  $("#openBag")?.addEventListener("click", () => setBagOpen(true));
  $("#closeBag")?.addEventListener("click", () => setBagOpen(false));
  bagScrim?.addEventListener("click", () => setBagOpen(false));
  $(".add-to-bag").forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.product;
    const product = productData[key];
    if (!product) return;
    const current = bag.get(key) || { ...product, quantity: 0 };
    current.quantity += 1;
    bag.set(key, current);
    renderBag();
    button.textContent = "Added ✓";
    window.setTimeout(() => { button.textContent = "Add to bag +"; }, 1100);
  }));
  const filterProducts = () => {
    const term = (productSearch?.value || "").trim().toLowerCase();
    let visible = 0;
    productCards.forEach(card => {
      const categoryMatch = catalogFilter === "all" || card.dataset.productCategory === catalogFilter;
      const searchMatch = !term || card.dataset.productName.toLowerCase().includes(term) || card.textContent.toLowerCase().includes(term);
      const show = categoryMatch && searchMatch;
      card.hidden = !show;
      if (show) visible++;
    });
    if (productEmpty) productEmpty.hidden = visible !== 0;
  };
  catalogFilters.forEach(button => button.addEventListener("click", () => {
    catalogFilter = button.dataset.catalogFilter || "all";
    catalogFilters.forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    filterProducts();
  }));
  productSearch?.addEventListener("input", filterProducts);

  // AKT Rewards QR campaign and customer feedback registration.
  const rewardsModal = $("#rewardsModal");
  const successModal = $("#memberSuccessModal");
  const rewardsForm = $("#rewardsForm");
  const rewardsStatus = $("#rewardsFormStatus");
  const qrSourceNote = $("#qrSourceNote");
  const qrParams = new URLSearchParams(window.location.search);
  const arrivedByQr = qrParams.get("source") === "akt-qr";
  let lastFocusedElement = null;

  const openDialog = (dialog) => {
    if (!dialog) return;
    lastFocusedElement = document.activeElement;
    dialog.classList.add("is-open");
    dialog.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => dialog.querySelector("input,button,select")?.focus(), 80);
  };
  const closeDialog = (dialog) => {
    if (!dialog) return;
    dialog.classList.remove("is-open");
    dialog.setAttribute("aria-hidden", "true");
    if (!rewardsModal?.classList.contains("is-open") && !successModal?.classList.contains("is-open")) {
      document.body.style.overflow = "";
      lastFocusedElement?.focus?.();
    }
  };
  $("#[data-open-rewards]").forEach(button => button.addEventListener("click", () => openDialog(rewardsModal)));
  $("#[data-close-rewards]").forEach(button => button.addEventListener("click", () => closeDialog(rewardsModal)));
  $("#[data-close-success]").forEach(button => button.addEventListener("click", () => closeDialog(successModal)));
  if (arrivedByQr) {
    qrSourceNote.hidden = false;
    window.setTimeout(() => openDialog(rewardsModal), 500);
  }

  rewardsForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!rewardsForm.reportValidity()) return;
    const data = new FormData(rewardsForm);
    const member = {
      reference: "AKT-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      fullName: String(data.get("fullName") || "").trim(),
      email: String(data.get("email") || "").trim().toLowerCase(),
      phone: String(data.get("phone") || "").trim(),
      purchaseTotal: Number(data.get("purchaseTotal")),
      itemCount: Number(data.get("itemCount")),
      receiptRef: String(data.get("receiptRef") || "").trim(),
      staffRating: Number(data.get("staffRating")),
      satisfaction: String(data.get("satisfaction") || ""),
      feedback: String(data.get("feedback") || "").trim(),
      campaign: arrivedByQr ? (qrParams.get("campaign") || "welcome") : "website",
      source: arrivedByQr ? "qr" : "website",
      consent: data.get("consent") === "on",
      createdAt: new Date().toISOString(),
      welcomeReward: { amountNaira: 5, status: "pending_verification" },
      nextPurchaseReward: { amountNaira: 10, status: "pending_purchase_verification" }
    };
    // Front-end preview only: do not persist personal data in localStorage or pretend
    // that a central membership registration has been completed.
    $("#memberReference").textContent = member.reference;
    $("#memberSuccessMessage").textContent = "Thanks, " + member.fullName.split(" ")[0] + ". This is a preview only. Your details have not been sent to AKT MART or stored. A secure member service must be connected before real sign-ups and rewards can go live.";
    rewardsForm.reset();
    closeDialog(rewardsModal);
    openDialog(successModal);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeDialog(rewardsModal);
      closeDialog(successModal);
    }
  });

})();