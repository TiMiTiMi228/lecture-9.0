(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  /* Toast */
  const toastEl = $("#toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }
  /* Основная навигация и прогресс-бар */
  const menuBtn = $("#menuBtn");
  const navLinks = $("#navLinks");
  const progressLine = $("#progressLine");
  const closeMainMenu = () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Открыть меню");
  };
  menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  });
  $$(".nav-links a").forEach(a => a.addEventListener("click", closeMainMenu));
  const sections = $$("main section[id]");
  const navMap = {};
  $$(".nav-links a").forEach(a => navMap[a.getAttribute("href").slice(1)] = a);
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progressLine.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    let current = "";
    sections.forEach(s => { if (y >= s.offsetTop - 140) current = s.id; });
    Object.keys(navMap).forEach(id => navMap[id].classList.toggle("active", id === current));
  }, { passive: true });
  /* Копирование кода */
  $$("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = $(btn.getAttribute("data-copy"));
      if (!target) return;
      navigator.clipboard?.writeText(target.textContent)
        .then(() => showToast("Скопировано"))
        .catch(() => showToast("Не удалось скопировать"));
    });
  });
  /* Демо 1: Бургер-меню */
  const demoBurgerBtn = $("#demoBurgerBtn");
  const demoSiteNav = $("#demoSiteNav");
  demoBurgerBtn.addEventListener("click", () => {
    const isOpen = demoSiteNav.classList.toggle("is-open");
    demoBurgerBtn.setAttribute("aria-expanded", String(isOpen));
    demoBurgerBtn.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  });
  $$("#demoSiteNav a").forEach(link => {
    link.addEventListener("click", () => {
      demoSiteNav.classList.remove("is-open");
      demoBurgerBtn.setAttribute("aria-expanded", "false");
      demoBurgerBtn.setAttribute("aria-label", "Открыть меню");
    });
  });
  /* Демо 2: Модальные окна */
  let activeModal = null;
  let lastFocused = null;
  function openModal(modal) {
    if (!modal) return;
    lastFocused = document.activeElement;
    activeModal = modal;
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
    const closeBtn = $(".modal__close", modal);
    if (closeBtn) closeBtn.focus();
  }
  function closeModal() {
    if (!activeModal) return;
    activeModal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    activeModal = null;
    if (lastFocused) lastFocused.focus();
  }
  $$("[data-open-modal]").forEach(btn => {
    btn.addEventListener("click", () => openModal($(btn.getAttribute("data-open-modal"))));
  });
  $$("[data-close-modal]").forEach(el => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (activeModal) closeModal();
      closeMainMenu();
    }
  });
  /* Демо 3: Слайдер */
  const track = $("#sliderTrack");
  const slides = $$(".slider__slide", track);
  const dotsBox = $("#sliderDots");
  let slideIdx = 0;
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slider__dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Перейти к слайду ${i + 1}`);
    dot.addEventListener("click", () => goSlide(i));
    dotsBox.appendChild(dot);
  });
  const dots = $$(".slider__dot", dotsBox);
  function goSlide(i) {
    slideIdx = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${slideIdx * 100}%)`;
    dots.forEach((d, idx) => d.classList.toggle("active", idx === slideIdx));
  }
  $("#sliderPrev").addEventListener("click", () => goSlide(slideIdx - 1));
  $("#sliderNext").addEventListener("click", () => goSlide(slideIdx + 1));
  /* Демо 4: Табы */
  const tabBtns = $$('[role="tab"]');
  const tabPanels = $$('[role="tabpanel"]');
  function activateTab(tab) {
    tabBtns.forEach(b => {
      const sel = b === tab;
      b.setAttribute("aria-selected", String(sel));
      b.tabIndex = sel ? 0 : -1;
    });
    tabPanels.forEach(p => {
      p.hidden = p.id !== tab.getAttribute("aria-controls");
    });
  }
  tabBtns.forEach((btn, i) => {
    btn.addEventListener("click", () => activateTab(btn));
    btn.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { e.preventDefault(); const n = tabBtns[(i + 1) % tabBtns.length]; n.focus(); activateTab(n); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); const p = tabBtns[(i - 1 + tabBtns.length) % tabBtns.length]; p.focus(); activateTab(p); }
    });
  });
  /* Чек-лист */
  const items = [
    "У кнопки бургер-меню есть aria-expanded, aria-controls и aria-label",
    "При клике по ссылке внутри мобильного меню оно закрывается",
    "Модальное окно имеет role=dialog, aria-modal=true и aria-labelledby",
    "Модалка закрывается по Escape и клику по фону",
    "Фокус переносится в модальное окно и возвращается после закрытия",
    "Прокрутка фона блокируется, пока модалка открыта",
    "У кнопок и точек слайдера есть понятные aria-label",
    "Вкладки используют role=tablist, role=tab, role=tabpanel и aria-selected",
    "Все компоненты пройдены с клавиатуры (Tab, Enter, Escape, стрелки)"
  ];
  const box = $("#checklistBox"), bar = $("#checklistBar"), doneEl = $("#checklistDone"), totalEl = $("#checklistTotal"), pctEl = $("#checklistPct");
  const key = "ui-components-checklist-v1";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch {} };
  function update() {
    const done = Object.values(saved).filter(Boolean).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    bar.style.width = pct + "%";
    doneEl.textContent = done;
    totalEl.textContent = items.length;
    pctEl.textContent = pct + "%";
  }
  items.forEach((text, i) => {
    const id = "chk-" + i;
    const wrap = document.createElement("div");
    wrap.className = "check" + (saved[id] ? " done" : "");
    wrap.innerHTML = `<input type="checkbox" id="${id}" ${saved[id] ? "checked" : ""}><label for="${id}">${text}</label>`;
    wrap.querySelector("input").addEventListener("change", e => {
      saved[id] = e.target.checked;
      wrap.classList.toggle("done", e.target.checked);
      save(); update();
    });
    box.appendChild(wrap);
  });
  $("#checklistReset").addEventListener("click", () => {
    saved = {}; save();
    $$(".check", box).forEach(el => { el.classList.remove("done"); el.querySelector("input").checked = false; });
    update(); showToast("Прогресс сброшен");
  });
  update();
})();
