// DIY হরমোন - progressive enhancement only. Site is fully usable without this file.
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var live = document.createElement("div");
  live.className = "visually-hidden"; live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);
  /** Speaks a message to screen readers through the polite live region. */
  function announce(msg) { live.textContent = msg; }

  // ----- Esc closes the open mobile menu -----
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openMenu = document.querySelector("details.mobile-menu[open]");
    if (openMenu) { openMenu.removeAttribute("open"); openMenu.querySelector("summary").focus(); }
  });

  // ----- Age gate: 18+ consent, remembered in localStorage -----
  var gate = document.getElementById("age-gate");
  var acceptBtn = document.getElementById("age-accept");

  /** Shows the gate modally, or inline where <dialog> is unsupported. */
  function openGate() {
    if (gate.showModal) gate.showModal(); else gate.setAttribute("open", "");
    acceptBtn.focus();
  }

  if (gate && acceptBtn && root.classList.contains("age-pending")) {
    acceptBtn.addEventListener("click", function () {
      store("ageConsent", "1");
      root.classList.remove("age-pending");
      if (gate.close) gate.close(); else gate.removeAttribute("open");
      // start screen readers at the content, not at the top of the document
      var main = document.getElementById("main");
      if (main) main.focus();
    });
    // Esc / Android Back must not dismiss the gate without consent
    gate.addEventListener("cancel", function (e) { e.preventDefault(); });
    // browsers may force-close after repeated cancels; reopen while consent is missing
    gate.addEventListener("close", function () {
      if (root.classList.contains("age-pending")) openGate();
    });
    openGate();
  }

  // ----- Theme toggle: auto -> dark -> light -----
  var themeBtn = document.getElementById("theme-toggle");
  var labels = { auto: "থিম: স্বয়ংক্রিয়", dark: "থিম: অন্ধকার", light: "থিম: আলো" };
  function applyTheme(t) {
    root.dataset.theme = t;
    if (themeBtn) {
      // same text for tooltip and name, so screen readers don't read it twice
      var label = labels[t] + " (পরিবর্তন করতে চাপুন)";
      themeBtn.setAttribute("aria-label", label);
      themeBtn.title = label;
    }
  }
  if (themeBtn) {
    applyTheme(root.dataset.theme || "auto");
    themeBtn.addEventListener("click", function () {
      var order = ["auto", "dark", "light"];
      var next = order[(order.indexOf(root.dataset.theme) + 1) % order.length];
      applyTheme(next); store("theme", next); announce(labels[next]);
    });
  }

  // ----- Save as PDF: browser print dialog ("Save as PDF" destination) -----
  var printBtn = document.getElementById("print-page");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

  // ----- Sidebar: collapsible sections, only the current one open -----
  document.querySelectorAll(".nav-section").forEach(function (li, i) {
    var list = li.querySelector(":scope > ol");
    var link = li.querySelector(":scope > a");
    if (!list || !link) return;
    var open = li.classList.contains("is-current");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav-toggle";
    list.id = list.id || "nav-sub-" + i;
    btn.setAttribute("aria-controls", list.id);
    // the section link just before already reads its title
    btn.setAttribute("aria-label", "অধ্যায়গুলো");
    /** Opens or closes one section's page list. */
    function setOpen(state) { btn.setAttribute("aria-expanded", String(state)); list.hidden = !state; }
    btn.addEventListener("click", function () { setOpen(list.hidden); });
    setOpen(open);
    li.insertBefore(btn, list);
  });

  // ----- Sidebar: hide/show on desktop, remembered in localStorage -----
  var sidebarBtn = document.getElementById("sidebar-toggle");

  /** Applies the hidden/shown sidebar state to the page and the button. */
  function applySidebar(hidden) {
    root.classList.toggle("sidebar-hidden", hidden);
    var label = sidebarBtn.getAttribute(hidden ? "data-label-show" : "data-label-hide");
    sidebarBtn.setAttribute("aria-expanded", String(!hidden));
    sidebarBtn.setAttribute("aria-label", label);
    sidebarBtn.title = label;
  }
  if (sidebarBtn) {
    applySidebar(root.classList.contains("sidebar-hidden"));
    sidebarBtn.addEventListener("click", function () {
      var hidden = !root.classList.contains("sidebar-hidden");
      applySidebar(hidden);
      store("sidebar", hidden ? "hidden" : "shown");
    });
  }

  // ----- On-this-page: mark the section currently in view -----
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  var tocTargets = tocLinks.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });

  /** Sets aria-current on the TOC link of the last heading scrolled past. */
  function markCurrentSection() {
    var current = 0;
    tocTargets.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 120) current = i; });
    tocLinks.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  }
  if (tocLinks.length) {
    var tocTicking = false;
    window.addEventListener("scroll", function () {
      if (tocTicking) return;
      tocTicking = true;
      window.requestAnimationFrame(function () { markCurrentSection(); tocTicking = false; });
    }, { passive: true });
    markCurrentSection();
  }

  // ----- Font size -----
  var scale = parseFloat(getComputedStyle(root).getPropertyValue("--font-scale")) || 1;
  document.querySelectorAll("[data-font]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var step = parseInt(btn.getAttribute("data-font"), 10) * 0.1;
      scale = Math.min(1.6, Math.max(0.8, Math.round((scale + step) * 10) / 10));
      root.style.setProperty("--font-scale", scale);
      store("fontScale", scale);
      announce("লেখার আকার " + Math.round(scale * 100) + "%");
    });
  });
})();
