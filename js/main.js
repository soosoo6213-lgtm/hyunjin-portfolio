(() => {
  const data = window.RECOLOR_DATA;
  if (!data) return;

  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const siteNav = document.getElementById("siteNav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const railDots = Array.from(document.querySelectorAll(".rail-dot"));
  const sections = Array.from(document.querySelectorAll("main .section"));

  function updateHeaderState() {
    header?.classList.toggle("scrolled", window.scrollY > 36);
  }
  navToggle?.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
      railDots.forEach((d) => d.classList.toggle("active", d.getAttribute("href") === `#${id}`));
    });
  }, { rootMargin: "-42% 0px -48% 0px", threshold: 0 });
  sections.forEach((sec) => spyObserver.observe(sec));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

  function observeReveals(root = document) {
    root.querySelectorAll(".reveal:not(.in-view)").forEach((el) => {
      el.classList.add("in-view");
      revealObserver.observe(el);
    });
  }
  observeReveals();

  const wcLayers = Array.from(document.querySelectorAll("[data-wc]"));
  function applyScrollWatercolors() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    wcLayers.forEach((el) => {
      const speed = parseFloat(el.dataset.speed || "0.1");
      const sStart = parseFloat(el.dataset.scaleStart || "0.9");
      const sEnd = parseFloat(el.dataset.scaleEnd || "1.35");
      const rStart = parseFloat(el.dataset.rotStart || "0");
      const rEnd = parseFloat(el.dataset.rotEnd || "8");
      el.style.transform = `translate3d(0, ${((p - 0.5) * 900 * speed).toFixed(1)}px, 0) scale(${(sStart + (sEnd - sStart) * p).toFixed(3)}) rotate(${(rStart + (rEnd - rStart) * p).toFixed(2)}deg)`;
    });
  }
  window.addEventListener("scroll", () => { updateHeaderState(); applyScrollWatercolors(); }, { passive: true });
  updateHeaderState();
  applyScrollWatercolors();
  const furnitureGrid = document.getElementById("furnitureGrid");
  const furnitureFilters = document.getElementById("furnitureFilters");
  let currentFurnList = [...data.furniture];
  let currentFurnIdx = 0;

  function renderFurniture(filter = "all") {
    currentFurnList = filter === "all" ? [...data.furniture] : data.furniture.filter((item) => item.category === filter);
    furnitureGrid.innerHTML = currentFurnList.map((item, idx) => `
      <button type="button" class="furn-card reveal in-view" data-furn-idx="${idx}" aria-label="${item.name} 상세 보기">
        <div class="furn-thumb"><img src="${item.image}" alt="${item.name}" loading="lazy" /></div>
        <div class="furn-meta"><span class="furn-num">${item.num}</span><span class="furn-zone">${item.zone}</span></div>
        <h3 class="furn-name">${item.name}</h3>
        <p class="furn-desc">${item.desc}</p>
      </button>`).join("");
  }
  furnitureFilters?.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    furnitureFilters.querySelectorAll(".filter-btn").forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
    renderFurniture(btn.dataset.filter);
  });

  const furnModal = document.getElementById("furnitureModal");
  function openFurnitureModal(idx) {
    currentFurnIdx = (idx + currentFurnList.length) % currentFurnList.length;
    const item = currentFurnList[currentFurnIdx];
    document.getElementById("furnModalImg").src = item.image;
    document.getElementById("furnModalNum").textContent = item.num;
    document.getElementById("furnModalZone").textContent = item.zone;
    document.getElementById("furnModalTitle").textContent = item.name;
    document.getElementById("furnModalDesc").textContent = item.desc;
    openModal(furnModal);
  }
  furnitureGrid?.addEventListener("click", (e) => {
    const card = e.target.closest(".furn-card");
    if (card) openFurnitureModal(Number(card.dataset.furnIdx));
  });
  document.getElementById("furnPrevBtn")?.addEventListener("click", () => openFurnitureModal(currentFurnIdx - 1));
  document.getElementById("furnNextBtn")?.addEventListener("click", () => openFurnitureModal(currentFurnIdx + 1));
  renderFurniture("all");

  function bindSliders(root = document) {
    root.querySelectorAll("[data-ba-slider]").forEach((slider) => {
      if (slider.dataset.bound === "true") return;
      slider.dataset.bound = "true";
      const range = slider.querySelector(".ba-range");
      if (!range) return;
      const update = () => slider.style.setProperty("--split", `${range.value}%`);
      range.addEventListener("input", update);
      range.addEventListener("change", update);
      update();
    });
  }
  bindSliders();

  const planModeBtns = document.querySelectorAll("[data-plan-mode]");
  const planSideView = document.getElementById("planSideView");
  const planOverlayView = document.getElementById("planOverlayView");
  planModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.planMode;
      planModeBtns.forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
      planSideView?.classList.toggle("hidden", mode !== "side");
      planOverlayView?.classList.toggle("hidden", mode !== "overlay");
      if (mode === "overlay") bindSliders(planOverlayView);
    });
  });

  const planModal = document.getElementById("planModal");
  const planModalImg = document.getElementById("planModalImg");
  let pZoom = 1, pX = 0, pY = 0;
  function applyPlanTransform() {
    if (planModalImg) planModalImg.style.transform = `translate(${pX}px, ${pY}px) scale(${pZoom})`;
    const zEl = document.getElementById("zoomLevel");
    if (zEl) zEl.textContent = `${Math.round(pZoom * 100)}%`;
  }
  function setPlanType(type) {
    const isBefore = type === "before";
    if (planModalImg) planModalImg.src = isBefore ? "assets/images/plans/plan-before.png" : "assets/images/plans/plan-after.png";
    document.getElementById("planModalTitle").textContent = isBefore ? "기존 평면도 (개선 전)" : "수정 후 평면도 (개선 후)";
    document.getElementById("planModalBeforeBtn")?.classList.toggle("active", isBefore);
    document.getElementById("planModalAfterBtn")?.classList.toggle("active", !isBefore);
    pZoom = 1; pX = 0; pY = 0; applyPlanTransform();
  }
  document.querySelectorAll("[data-zoom-plan]").forEach((btn) => btn.addEventListener("click", () => { setPlanType(btn.dataset.zoomPlan); openModal(planModal); }));
  document.getElementById("planModalBeforeBtn")?.addEventListener("click", () => setPlanType("before"));
  document.getElementById("planModalAfterBtn")?.addEventListener("click", () => setPlanType("after"));
  document.getElementById("zoomInBtn")?.addEventListener("click", () => { pZoom = Math.min(3.5, +(pZoom + 0.35).toFixed(2)); applyPlanTransform(); });
  document.getElementById("zoomOutBtn")?.addEventListener("click", () => { pZoom = Math.max(1, +(pZoom - 0.35).toFixed(2)); if (pZoom === 1) { pX = 0; pY = 0; } applyPlanTransform(); });
  document.getElementById("zoomResetBtn")?.addEventListener("click", () => { pZoom = 1; pX = 0; pY = 0; applyPlanTransform(); });
  const spacesContainer = document.getElementById("spacesContainer");
  const spaceFilters = document.getElementById("spaceFilters");

  function renderSpaces(filter = "all") {
    const groups = filter === "all" ? data.spaces : data.spaces.filter((s) => s.id === filter);
    spacesContainer.innerHTML = groups.map((space) => `
      <div class="space-group reveal in-view" id="space-${space.id}">
        <div class="space-group-head">
          <div><p class="space-en">${space.en}</p><h3 class="space-name">${space.name}</h3></div>
          <p class="space-summary">${space.summary}</p>
        </div>
        <div class="pairs-grid">
          ${space.pairs.map((pair) => pair.mode === "slider" ? `
            <article class="pair-card">
              <div class="pair-head"><h4 class="pair-title">${pair.title}</h4><span class="pair-badge">좌우 슬라이더</span></div>
              <div class="ba-slider" data-ba-slider>
                <div class="ba-img ba-img--before"><img src="${pair.before}" alt="${pair.beforeAlt}" loading="lazy" /></div>
                <div class="ba-img ba-img--after"><img src="${pair.after}" alt="${pair.afterAlt}" loading="lazy" /></div>
                <span class="ba-badge ba-badge--before">BEFORE</span>
                <span class="ba-badge ba-badge--after">AFTER</span>
                <div class="ba-divider" aria-hidden="true"><span class="ba-handle">‹ ›</span></div>
                <input type="range" class="ba-range" min="0" max="100" value="50" aria-label="${space.name} ${pair.title} 비교 슬라이더" />
              </div>
              <p class="pair-caption">${pair.caption}</p>
            </article>` : `
            <article class="pair-card pair-card--side">
              <div class="pair-head"><h4 class="pair-title">${pair.title}</h4><span class="pair-badge pair-badge--side">나란히 비교</span></div>
              <div class="side-by-side">
                <figure class="side-photo" data-photo-src="${pair.before}" data-photo-caption="${space.name} · ${pair.title} (BEFORE)">
                  <span class="ba-badge ba-badge--before">BEFORE</span><img src="${pair.before}" alt="${pair.beforeAlt}" loading="lazy" />
                </figure>
                <figure class="side-photo" data-photo-src="${pair.after}" data-photo-caption="${space.name} · ${pair.title} (AFTER)">
                  <span class="ba-badge ba-badge--after">AFTER</span><img src="${pair.after}" alt="${pair.afterAlt}" loading="lazy" />
                </figure>
              </div>
              <p class="pair-caption">${pair.caption}</p>
            </article>`).join("")}
        </div>
      </div>`).join("");
    bindSliders(spacesContainer);
  }

  spaceFilters?.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    spaceFilters.querySelectorAll(".filter-btn").forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
    renderSpaces(btn.dataset.space);
  });

  const photoModal = document.getElementById("photoModal");
  spacesContainer?.addEventListener("click", (e) => {
    const fig = e.target.closest(".side-photo");
    if (!fig) return;
    document.getElementById("photoModalImg").src = fig.dataset.photoSrc;
    document.getElementById("photoModalTitle").textContent = fig.dataset.photoCaption;
    openModal(photoModal);
  });
  renderSpaces("all");

  function openModal(modal) { if (modal) { modal.hidden = false; document.body.classList.add("modal-open"); } }
  function closeModal(modal) { if (modal) { modal.hidden = true; if (!document.querySelector(".modal:not([hidden])")) document.body.classList.remove("modal-open"); } }
  document.querySelectorAll(".modal").forEach((m) => m.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", () => closeModal(m))));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".modal:not([hidden])").forEach(closeModal); });

  const journeyGrid = document.getElementById("journeyGrid");
  const journeyMedia = (Array.isArray(data.journeyMedia) ? data.journeyMedia : []).filter((item) => !item.withheld && item.src && item.type === "photo");
  let journeyPage = 0;
  function renderJourney() {
    if (!journeyGrid) return;
    const pageCount = Math.max(1, Math.ceil(journeyMedia.length / 10));
    journeyPage = Math.max(0, Math.min(journeyPage, pageCount - 1));
    journeyGrid.innerHTML = journeyMedia.slice(journeyPage * 10, journeyPage * 10 + 10).map((item, idx) => `
      <button type="button" class="journey-tile" data-j-idx="${journeyPage * 10 + idx}" title="${item.alt || ""}">
        <img src="${item.src}" alt="${item.alt || ""}" loading="lazy" />
      </button>`).join("");
    const pager = document.getElementById("journeyPager");
    if (pager) {
      pager.hidden = pageCount <= 1;
      document.getElementById("journeyPageInfo").textContent = `${journeyPage + 1} / ${pageCount}`;
    }
  }
  document.getElementById("journeyPrevBtn")?.addEventListener("click", () => { journeyPage -= 1; renderJourney(); });
  document.getElementById("journeyNextBtn")?.addEventListener("click", () => { journeyPage += 1; renderJourney(); });
  journeyGrid?.addEventListener("click", (e) => {
    const tile = e.target.closest(".journey-tile");
    if (!tile) return;
    const item = journeyMedia[Number(tile.dataset.jIdx)];
    if (!item) return;
    document.getElementById("photoModalImg").src = item.src;
    document.getElementById("photoModalTitle").textContent = item.alt || "OUR JOURNEY";
    openModal(photoModal);
  });
  renderJourney();
  const bcard = document.getElementById("bcard");
  bcard?.addEventListener("click", () => bcard.classList.toggle("is-flipped"));
  bcard?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bcard.classList.toggle("is-flipped"); }
  });
})();
