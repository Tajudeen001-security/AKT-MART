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
    if (event.key === "Escape") setMenu(false);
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
  $("[data-open-rewards]").forEach(button => button.addEventListener("click", () => openDialog(rewardsModal)));
  $("[data-close-rewards]").forEach(button => button.addEventListener("click", () => closeDialog(rewardsModal)));
  $("[data-close-success]").forEach(button => button.addEventListener("click", () => closeDialog(successModal)));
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