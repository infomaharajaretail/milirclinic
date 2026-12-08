/* ==========================================================================
   MILIR SKIN & DENTAL CARE — main.js  (plain JavaScript, no build step)
   Works together with Bootstrap 5.2.3's JS bundle (offcanvas, accordion, modal).
   Each feature is a small function at the bottom: delete one and the rest still work.
   ========================================================================== */

/* ---------- SETTINGS: change the clinic's WhatsApp number here ---------- */
const CLINIC = {
  name: "MILIR Skin & Dental Care",
  whatsapp: "919361530160"          // country code + number, no "+" or spaces
};

/* ---------- tiny helpers ---------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const svgIcon = (inner, size = 16, extra = "") =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inner}</svg>`;
const ICON_CHECK = '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>';
const ICON_SHIELD = '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/>';
const ICON_CALENDAR = '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>';
const ICON_WHATSAPP = '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>';

/* ==========================================================================
   1. NAVBAR — shadow on scroll, hide floating buttons while the menu is open,
      smooth-scroll after tapping a link in the mobile menu
   ========================================================================== */
function initNavbar() {
  const nav = $("#mainNav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const menu = $("#offcanvasNavbar");
  if (!menu) return;
  menu.addEventListener("show.bs.offcanvas",   () => document.body.classList.add("menu-open"));
  menu.addEventListener("hidden.bs.offcanvas", () => document.body.classList.remove("menu-open"));

  // Links that point to a section on the SAME page: close the menu, then scroll.
  $$("a[href^='#']", menu).forEach(link => {
    link.addEventListener("click", e => {
      const target = document.getElementById(link.getAttribute("href").slice(1));
      if (!target || !window.bootstrap || !menu.classList.contains("show")) return;
      e.preventDefault();
      menu.addEventListener("hidden.bs.offcanvas", () => {
        target.scrollIntoView({ behavior: "smooth" });
        history.replaceState(null, "", link.getAttribute("href"));
      }, { once: true });
      bootstrap.Offcanvas.getOrCreateInstance(menu).hide();
    });
  });
}

/* ==========================================================================
   2. SCROLL REVEAL — any element with class="reveal" fades in when scrolled into view.
      Optional stagger: style="--reveal-delay:.15s"
   ========================================================================== */
function initReveal() {
  const items = $$(".reveal");
  if (!items.length) return;
  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    items.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
    });
  }, { rootMargin: "0px 0px -60px 0px", threshold: 0.05 });
  items.forEach(el => io.observe(el));
}

/* Current year in the footer / legal pages:  <span data-year></span> */
function initYear() {
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));
}

/* ==========================================================================
   3. BEFORE / AFTER INTERACTIVE SLIDER
      Markup: <div class="ba-slider" data-ba-slider> ... </div>  (see index.html)
      Drag with mouse/finger, or focus it and use ← → Home End.
   ========================================================================== */
function initSlider(el) {
  if (!el || el.dataset.baReady) return;
  el.dataset.baReady = "1";
  let pos = 50, dragging = false;

  const set = (p) => {
    pos = Math.min(Math.max(p, 0), 100);
    el.style.setProperty("--ba-pos", pos + "%");
    el.setAttribute("aria-valuenow", Math.round(pos));
  };
  const fromPointer = (clientX) => {
    const r = el.getBoundingClientRect();
    set(((clientX - r.left) / r.width) * 100);
  };

  el.addEventListener("pointerdown", e => {
    dragging = true;
    el.classList.add("is-dragging");
    el.setPointerCapture && el.setPointerCapture(e.pointerId);
    fromPointer(e.clientX);
  });
  el.addEventListener("pointermove", e => { if (dragging) fromPointer(e.clientX); });
  const stop = e => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("is-dragging");
    el.releasePointerCapture && el.releasePointerCapture(e.pointerId);
  };
  el.addEventListener("pointerup", stop);
  el.addEventListener("pointercancel", stop);

  el.addEventListener("keydown", e => {
    const keys = { ArrowLeft: () => set(pos - 5), ArrowRight: () => set(pos + 5), Home: () => set(0), End: () => set(100) };
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
  });
  set(50);
}
function initSliders(root = document) { $$("[data-ba-slider]", root).forEach(initSlider); }

/* "Interactive Slider ⇄ Side-by-Side" toggle on the featured cards */
function initFeaturedToggle() {
  $$("[data-ft-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const wrap = btn.closest(".ft-card__media-wrap");
      const split = $(".ft-card__split-image", wrap);
      const slider = $("[data-ba-slider]", wrap);
      const showSlider = slider.hidden;           // currently hidden → show it
      slider.hidden = !showSlider;
      split.hidden = showSlider;
      btn.querySelector("[data-label]").textContent = showSlider ? "Side-by-Side" : "Interactive Slider";
      btn.setAttribute("aria-label", showSlider ? "Switch to side-by-side view" : "Switch to interactive slider");
      btn.querySelector(".icon-slider").hidden = showSlider;
      btn.querySelector(".icon-eye").hidden = !showSlider;
    });
  });
}

/* If a remote (Unsplash) photo can't load, swap in a local image:  <img data-fallback="..."> */
function initImageFallbacks() {
  $$("img[data-fallback]").forEach(img => {
    const useFallback = () => {
      if (img.dataset.failed) return;
      img.dataset.failed = "1";
      img.src = img.dataset.fallback;
    };
    img.addEventListener("error", useFallback);
    // The image may have already failed before this script ran
    if (img.complete && img.naturalWidth === 0) useFallback();
  });
}

/* ==========================================================================
   4. GOOGLE REVIEWS CAROUSEL — auto-scrolling, pauses on hover/touch/focus,
      arrow buttons, "Read more" for long reviews. Add a review = add a
      <article class="gr-card"> in index.html; nothing to change here.
   ========================================================================== */
function initReviews() {
  const viewport = $("#reviewCarousel");
  const track = $("#reviewTrack");
  if (!viewport || !track) return;

  // Shorten long reviews with a "Read more" toggle
  $$(".gr-card", track).forEach(card => {
    const textEl = $("[data-review-text]", card);
    const btn = $("[data-review-more]", card);
    if (!textEl || !btn) return;
    const full = textEl.textContent.trim();
    if (full.length <= 140) { btn.remove(); return; }
    const short = full.slice(0, 140).trim() + "…";
    let open = false;
    textEl.textContent = short;
    btn.hidden = false;
    btn.addEventListener("click", () => {
      open = !open;
      textEl.textContent = open ? full : short;
      btn.textContent = open ? "Show less ↑" : "Read more →";
      btn.setAttribute("aria-expanded", open);
    });
  });

  const originals = Array.from(track.children);
  const reduced = prefersReducedMotion();
  const prev = $("#reviewPrev"), next = $("#reviewNext"), note = $("#reviewMotionNote");

  if (reduced) {                         // No animation: simple scrollable row
    viewport.classList.add("is-static");
    if (note) note.hidden = false;
    prev && prev.addEventListener("click", () => viewport.scrollBy({ left: -360, behavior: "smooth" }));
    next && next.addEventListener("click", () => viewport.scrollBy({ left:  360, behavior: "smooth" }));
    return;
  }

  // Clone the cards so the loop never shows a gap
  const setWidth = () => originals[originals.length - 1].offsetLeft + originals[originals.length - 1].offsetWidth +
                         parseFloat(getComputedStyle(track).columnGap || 0) - originals[0].offsetLeft;
  let loop = setWidth();
  const copies = Math.ceil(viewport.clientWidth / loop) + 1;
  for (let i = 0; i < copies; i++) {
    originals.forEach(card => {
      const c = card.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      c.tabIndex = -1;
      $$("button, a", c).forEach(x => (x.tabIndex = -1));
      track.appendChild(c);
    });
  }
  window.addEventListener("resize", () => { loop = setWidth(); });

  let offset = 0, paused = false, last = performance.now(), tween = null, resumeTimer = null;
  const SPEED = 45; // pixels per second — lower = slower
  const pauseFor = (ms) => { paused = true; clearTimeout(resumeTimer); resumeTimer = setTimeout(() => (paused = false), ms); };
  const wrap = (v) => ((v % loop) + loop) % loop;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (tween) {
      const t = Math.min((now - tween.start) / tween.dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      offset = tween.from + (tween.to - tween.from) * eased;
      if (t >= 1) tween = null;
    } else if (!paused) {
      offset += SPEED * dt;
    }
    offset = wrap(offset);
    track.style.transform = `translateX(${-offset}px)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const kick = (delta) => { tween = { from: offset, to: offset + delta, dur: 450, start: performance.now() }; pauseFor(2000); };
  prev && prev.addEventListener("click", () => kick(-360));
  next && next.addEventListener("click", () => kick(360));

  viewport.addEventListener("mouseenter", () => { paused = true; });
  viewport.addEventListener("mouseleave", () => { paused = false; });
  viewport.addEventListener("focusin",    () => { paused = true; });
  viewport.addEventListener("focusout",   () => { paused = false; });
  viewport.addEventListener("touchstart", () => { paused = true; }, { passive: true });
  viewport.addEventListener("touchend",   () => pauseFor(1500), { passive: true });
}

/* ==========================================================================
   5. APPOINTMENT FORM — validates, then opens a pre-filled WhatsApp message
   ========================================================================== */
const validators = {
  name(v) {
    if (!v || !v.trim()) return "Full name is required.";
    if (v.trim().length < 2) return "Please enter your full name.";
  },
  phone(v) {
    if (!v || !v.trim()) return "Mobile number is required.";
    const n = v.trim().replace(/[\s\-()]/g, "").replace(/^(\+91|0091|91|0)/, "");
    if (!/^\d{10}$/.test(n)) return "Please enter a valid 10-digit Indian mobile number.";
    if (!/^[6-9]/.test(n)) return "Mobile number should start with 6, 7, 8 or 9.";
  },
  date(v) {
    if (!v) return "Please select a preferred date.";
    const d = new Date(v + "T00:00:00"), today = new Date();
    today.setHours(0, 0, 0, 0);
    if (d < today) return "Please select today or a future date.";
  },
  time(v)    { if (!v) return "Please select a preferred time."; },
  concern(v) { if (!v) return "Please select an area of concern."; },
  message(v) { if (v && v.length > 300) return `Please keep your message under 300 characters (currently ${v.length}).`; },
  consent(checked) { if (!checked) return "Please confirm you consent to being contacted about your enquiry."; }
};

function formatDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
}

function buildWhatsAppUrl(data) {
  const lines = [
    `Hello, I would like to enquire about an appointment at ${CLINIC.name}.`,
    "",
    `*Name:* ${data.name}`,
    `*Mobile:* ${data.phone}`,
    `*Preferred Date:* ${formatDate(data.date)}`,
    `*Preferred Time:* ${data.time}`,
    `*Area of Concern:* ${data.concern}`
  ];
  if (data.message && data.message.trim()) lines.push(`*Additional Notes:* ${data.message.trim()}`);
  lines.push("", "Please confirm my appointment at your earliest convenience. Thank you.");
  return `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function initEnquiryForm() {
  const form = $("#enquiry-form");
  if (!form) return;
  const success = $("#form-success");
  const dateInput = $("#date", form);
  const msg = $("#message", form);
  const counter = $("#message-count");

  // Earliest selectable date = today (local time)
  const t = new Date();
  dateInput.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;

  const fieldValue = (el) => (el.type === "checkbox" ? el.checked : el.value);
  function validateField(el) {
    const fn = validators[el.name];
    const error = fn ? fn(fieldValue(el)) : null;
    const box = $(`#${el.id}-error`);
    el.classList.toggle("is-invalid", !!error);
    el.setAttribute("aria-invalid", error ? "true" : "false");
    if (box) { box.textContent = error || ""; box.classList.toggle("d-block", !!error); }
    return !error;
  }

  const fields = $$("[data-validate]", form);
  fields.forEach(el => {
    el.addEventListener("blur", () => validateField(el));
    el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", () => {
      if (el.classList.contains("is-invalid")) validateField(el);
    });
  });
  msg.addEventListener("input", () => { counter.textContent = `${msg.value.length}/300`; });

  // Pre-select a treatment when "Enquire About Treatment" is clicked
  $$("[data-concern]").forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const select = $("#concern", form);
      select.value = link.dataset.concern;
      validateField(select);
      $("#appointment").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    if ($("#website", form).value) return;              // honeypot: bots fill this in
    const ok = fields.map(validateField).every(Boolean);
    if (!ok) { const bad = $(".is-invalid", form); bad && bad.focus(); return; }

    const data = Object.fromEntries(new FormData(form).entries());
    const url = buildWhatsAppUrl(data);
    const win = window.open(url, "_blank");
    if (win) win.opener = null;                          // safety: new tab can't control this one
    else window.location.href = url;                     // pop-up blocked → open in same tab

    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  $("#form-reset") && $("#form-reset").addEventListener("click", () => {
    form.reset();
    counter.textContent = "0/300";
    fields.forEach(el => { el.classList.remove("is-invalid"); const b = $(`#${el.id}-error`); b && b.classList.remove("d-block"); });
    success.hidden = true;
    form.hidden = false;
    $("#name", form).focus();
  });
}

/* ==========================================================================
   6. TRANSFORMATIONS PAGE — category filter, highlights carousel, story pop-up
   ========================================================================== */
function initTransformationFilters() {
  const buttons = $$("[data-filter]");
  const items = $$(".tf-gallery-item");
  if (!buttons.length) return;

  buttons.forEach(btn => {
    const key = btn.dataset.filter;
    const count = key === "all" ? items.length : items.filter(i => i.dataset.category === key).length;
    const badge = $(".tf-filter-btn__count", btn);
    if (badge) badge.textContent = count;
    btn.addEventListener("click", () => {
      buttons.forEach(b => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", b === btn); });
      items.forEach(item => { item.hidden = !(key === "all" || item.dataset.category === key); });
    });
  });
}

function initHighlightsCarousel() {
  const track = $("#highlightTrack");
  if (!track) return;
  const prev = $("#highlightPrev"), next = $("#highlightNext");
  const update = () => {
    prev.disabled = track.scrollLeft <= 10;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 10;
  };
  const step = (dir) => {
    const item = $(".tf-carousel__item", track);
    track.scrollBy({ left: ((item ? item.clientWidth : 320) + 24) * dir, behavior: "smooth" });
  };
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* Story pop-up (Bootstrap modal). The text lives in each card's <template>
   inside transformations.html — edit it there. */
function initStoryModal() {
  const modalEl = $("#storyModal");
  if (!modalEl) return;
  const els = {
    category: $("#storyModalCategory"), title: $("#storyModalTitle"),
    visual: $("#storyModalVisual"), details: $("#storyModalDetails"), whatsapp: $("#storyModalWhatsApp")
  };

  function openStory(id) {
    const card = $(`[data-story-id="${id}"]`);
    if (!card || !window.bootstrap) return;
    const d = card.dataset;

    els.category.textContent = d.categoryLabel;
    els.title.textContent = d.title;

    els.visual.innerHTML = "";
    if (d.matched === "true") {
      const slider = $("[data-ba-slider]", card).cloneNode(true);
      delete slider.dataset.baReady;
      slider.style.aspectRatio = "16/10";
      slider.style.height = "";
      els.visual.appendChild(slider);
      const hint = document.createElement("p");
      hint.className = "tf-modal__slider-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = "↔ Drag the divider or use Left/Right arrow keys to compare states";
      els.visual.appendChild(hint);
      initSlider(slider);
    } else {
      els.visual.innerHTML = `<div class="tf-modal__single-image-wrap"><img src="${d.image}" alt="${d.imageAlt || d.title}" data-fallback="assets/images/transformation-hero.jpg"></div>`;
      initImageFallbacks();
    }

    const tpl = $("template.story-details", card);
    els.details.innerHTML = "";
    els.details.appendChild(tpl.content.cloneNode(true));

    const text = `Hello ${CLINIC.name}, I was reading the "${d.title}" (${d.categoryLabel}) story on your website and would like to understand care options for my skin concern.`;
    els.whatsapp.href = `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(text)}`;

    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  document.addEventListener("click", e => {
    const trigger = e.target.closest("[data-open-story]");
    if (trigger) { e.preventDefault(); openStory(trigger.dataset.openStory); }
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const trigger = e.target.closest("[data-open-story][role='button']");
    if (trigger) { e.preventDefault(); openStory(trigger.dataset.openStory); }
  });
  // Close the pop-up when one of its links is clicked
  modalEl.addEventListener("click", e => {
    if (e.target.closest("[data-close-modal]")) bootstrap.Modal.getOrCreateInstance(modalEl).hide();
  });
}

/* ---------- start everything ---------- */
document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.remove("no-js");
  initNavbar();
  initReveal();
  initYear();
  initSliders();
  initFeaturedToggle();
  initImageFallbacks();
  initReviews();
  initEnquiryForm();
  initTransformationFilters();
  initHighlightsCarousel();
  initStoryModal();
});
