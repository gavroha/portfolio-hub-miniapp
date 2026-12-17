(function () {
  "use strict";

  var CFG = window.PORTFOLIO_CONFIG;
  var TG = window.TGBridge;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var ICON_CHEV = '<svg class="chev" width="7" height="12" viewBox="0 0 7 12" fill="none" aria-hidden="true"><path d="M1 1l5 5-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_BACK = '<svg width="9" height="15" viewBox="0 0 9 15" fill="none" aria-hidden="true"><path d="M7.5 1.5L1.5 7.5l6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_OUT = '<svg class="chev" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M2.5 7.5l5-5M3.5 2.5h4v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var state = {
    tab: "works",
    audience: "business",
    shelf: "business",
    activeCaseId: null,
    returnTab: "works",
    calcReturn: null,
    currency: "USD",
    scrollByTab: {},
    lastPanelKey: "",
    calcChipsReady: false,
    chipRefs: {
      type: {},
      mod: {},
      mat: {}
    },
    displayedTotal: null,
    totalAnimId: null,
    lightbox: {
      open: false,
      items: [],
      idx: 0,
      lastFocus: null
    },
    calc: {
      type: "site-bot",
      mods: {},
      mat: "ready",
      note: ""
    }
  };

  function resolveCaseId(raw) {
    if (!raw) return null;
    var norm = String(raw).trim().toLowerCase();
    var canonical = CFG.caseAliases[norm] || norm.replace(/-/g, "_");
    var found = CFG.cases.filter(function (c) { return c.case_id === canonical; })[0];
    return found ? found.case_id : null;
  }

  function parseInitialParams() {
    var aud = TG.getQueryParam("audience").trim().toLowerCase();
    if (aud === "psy" || aud === "business") {
      state.audience = aud;
    }

    var tab = TG.getQueryParam("tab").trim().toLowerCase();
    if (tab === "business" || tab === "video" || tab === "special") {
      state.tab = "works";
      state.shelf = tab;
    } else if (tab === "services" || tab === "calc") {
      state.tab = "calc";
    } else if (tab === "about" || tab === "works") {
      state.tab = tab;
    }

    var caseParam = TG.getQueryParam("case");
    if (caseParam) {
      var resolved = resolveCaseId(caseParam);
      if (resolved) {
        var found = findCase(resolved);
        state.tab = "works";
        state.shelf = found.shelf;
        state.activeCaseId = resolved;
        state.returnTab = "works";
      }
    }
  }

  function findCase(caseId) {
    return CFG.cases.filter(function (c) { return c.case_id === caseId; })[0] || null;
  }

  function formatNumber(n) {
    return Number(n).toLocaleString("ru-RU");
  }

  function roundTo(n, step) {
    return Math.round(n / step) * step;
  }

  function plural(n, forms) {
    var a = n % 100;
    var b = n % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b === 1) return forms[0];
    if (b > 1 && b < 5) return forms[1];
    return forms[2];
  }

  function syncCurrencyUI() {
    var totalCurLabel = $("#totalCurLabel");
    if (totalCurLabel) totalCurLabel.textContent = "USD";
  }

  function syncHeroAndAudience() {
    var titleEl = $("#tab-works-heading");
    if (titleEl && CFG.heroTitle) titleEl.textContent = CFG.heroTitle;
  }

  function syncShelvesUI() {
    CFG.shelves.forEach(function (sh) {
      var cnt = CFG.cases.filter(function (c) { return c.shelf === sh.id; }).length;
      var cntEl = $('[data-shelf-cnt="' + sh.id + '"]');
      if (cntEl) cntEl.textContent = String(cnt);
    });
    $$("[data-shelf]").forEach(function (btn) {
      btn.setAttribute("aria-selected", String(btn.getAttribute("data-shelf") === state.shelf));
    });
  }

  function buildSchematicSvg(caseId) {
    if (caseId === "psyshop") {
      return (
        '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
          '<rect x="6" y="8" width="28" height="24" rx="4" stroke="currentColor" stroke-width="1.3" opacity="0.45"/>' +
          '<path d="M6 14H34" stroke="currentColor" stroke-width="1.2" opacity="0.35"/>' +
          '<path d="M12 21H22" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
          '<path d="M12 25.5H18" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>' +
          '<circle cx="27" cy="23.5" r="3" fill="var(--signal)"/>' +
        '</svg>'
      );
    }
    if (caseId === "ai_video") {
      return (
        '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
          '<rect x="12" y="6" width="16" height="28" rx="3.5" stroke="currentColor" stroke-width="1.4"/>' +
          '<path d="M18 16.5L24.5 20L18 23.5V16.5Z" fill="var(--signal)"/>' +
          '<path d="M16 29H24" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity="0.5"/>' +
        '</svg>'
      );
    }
    if (caseId === "aptechka") {
      return (
        '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
          '<circle cx="20" cy="20" r="14" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.5 2.5" opacity="0.5"/>' +
          '<path d="M20 6A14 14 0 1 1 8.2 27.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
          '<circle cx="20" cy="6" r="2.2" fill="var(--signal)"/>' +
          '<text x="20" y="22.5" text-anchor="middle" fill="currentColor" font-family="-apple-system, system-ui, sans-serif" font-size="8.5" font-weight="500">04:00</text>' +
        '</svg>'
      );
    }
    if (caseId === "moy_vklad") {
      return (
        '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
          '<path d="M6 31H34" stroke="currentColor" stroke-width="1.1" opacity="0.3"/>' +
          '<path d="M6 27L13 24L20 25L27 16L33 11" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="33" cy="11" r="2.6" fill="var(--signal)"/>' +
          '<path d="M6 27L13 24L20 25L27 16L33 11V31H6V27Z" fill="currentColor" opacity="0.08"/>' +
        '</svg>'
      );
    }
    if (caseId === "cvetok") {
      return (
        '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
          '<path d="M20 33V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
          '<path d="M20 26C20 22.5 23.5 20.5 27 21C26.5 24.5 23.5 26.5 20 26Z" stroke="currentColor" stroke-width="1.3"/>' +
          '<circle cx="20" cy="13" r="4.5" stroke="currentColor" stroke-width="1.4"/>' +
          '<circle cx="20" cy="13" r="1.8" fill="var(--signal)"/>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="7" y="7" width="26" height="26" rx="4" stroke="currentColor" stroke-width="1.3" opacity="0.4"/>' +
        '<path d="M14 26L20 14L27 22" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="20" cy="14" r="2.2" fill="var(--signal)"/>' +
        '<circle cx="14" cy="26" r="2" fill="currentColor"/>' +
        '<circle cx="27" cy="22" r="2" fill="currentColor"/>' +
      '</svg>'
    );
  }

  function buildShotHtml(shot, caseId, idx, isPriority) {
    var cls = shot.wide ? "shot shot-wide" : "shot";
    var loadAttrs = isPriority
      ? ' loading="eager" fetchpriority="high" decoding="async"'
      : ' loading="lazy" decoding="async"';
    var inner = '<img src="' + escapeHtml(shot.src) + '" alt="' + escapeHtml(shot.alt || shot.caption) + '"' + loadAttrs + ' data-fallback-label="' + escapeHtml(shot.caption) + '">';
    var zoomAttrs = caseId !== undefined
      ? ' data-zoom-case="' + escapeHtml(caseId) + '" data-zoom-idx="' + idx + '" role="button" tabindex="0" aria-label="Увеличить: ' + escapeHtml(shot.caption) + '"'
      : '';
    return (
      '<figure class="' + cls + '">' +
        '<div class="shot-frame"' + zoomAttrs + '>' + inner + '</div>' +
        '<figcaption>' + escapeHtml(shot.caption) + '</figcaption>' +
      '</figure>'
    );
  }

  function buildVideoHtml(video) {
    if (!video) return "";
    var cls = video.vertical ? "video-slot video-vertical" : "video-slot";
    var posterAttr = video.poster ? ' poster="' + escapeHtml(video.poster) + '"' : "";
    var inner =
      '<div class="video-frame">' +
        '<video playsinline preload="metadata"' + posterAttr + ' data-video-src="' + escapeHtml(video.src) + '"></video>' +
        '<button type="button" class="video-play" data-play-video aria-label="Воспроизвести видео-демо">' +
          '<span>Смотреть · ' + escapeHtml(video.duration || "демо") + '</span>' +
        '</button>' +
      '</div>';
    return (
      '<figure class="' + cls + '">' +
        inner +
        '<figcaption>' + escapeHtml(video.caption) + '</figcaption>' +
      '</figure>'
    );
  }

  function getReadyMediaCounts(media) {
    if (!media) return { shots: [], videos: [], total: 0 };
    var readyShots = (media.shots || []).filter(function (s) { return s && s.ready && s.src; });
    var readyVideos = [];
    if (Array.isArray(media.videos) && media.videos.length) {
      readyVideos = media.videos.filter(function (v) { return v && v.ready && v.src; });
    } else if (media.video && media.video.ready && media.video.src) {
      readyVideos = [media.video];
    }
    return { shots: readyShots, videos: readyVideos, total: readyShots.length + readyVideos.length };
  }

  function buildReadyMediaHtml(media, caseId, prioritizeFirst) {
    var res = getReadyMediaCounts(media);
    if (!res.total) return "";
    var itemsHtml =
      res.shots.map(function (s, idx) { return buildShotHtml(s, caseId, idx, prioritizeFirst && idx === 0); }).join("") +
      res.videos.map(buildVideoHtml).join("");
    var dotsHtml = "";
    if (res.total > 1) {
      var dots = [];
      for (var i = 0; i < res.total; i++) {
        dots.push('<span class="gallery-dot' + (i === 0 ? " is-active" : "") + '"></span>');
      }
      dotsHtml = '<div class="gallery-dots" aria-hidden="true">' + dots.join("") + '</div>';
    }
    return (
      '<div class="gallery-wrap">' +
        '<div class="gallery" aria-label="Скриншоты и видео">' + itemsHtml + '</div>' +
        dotsHtml +
      '</div>'
    );
  }

  function bindMediaEnhancements(container) {
    $$("img[data-fallback-label]", container).forEach(function (img) {
      img.addEventListener("error", function () {
        var fig = img.closest("figure");
        if (!fig) return;
        var gallery = fig.parentNode;
        var wrap = gallery ? gallery.closest(".gallery-wrap") : null;
        fig.remove();
        if (gallery && !gallery.children.length && wrap) wrap.remove();
      });
    });

    $$("[data-play-video]", container).forEach(function (playBtn) {
      playBtn.addEventListener("click", function () {
        var frame = playBtn.parentNode;
        var video = $("video", frame);
        if (!video) return;
        $$("video", container).forEach(function (other) {
          if (other !== video && !other.paused) {
            other.pause();
          }
        });
        if (!video.src) {
          video.src = video.getAttribute("data-video-src") || "";
        }
        if (!video.dataset.endedBound) {
          video.dataset.endedBound = "1";
          video.addEventListener("ended", function () {
            video.controls = false;
            playBtn.hidden = false;
          });
        }
        video.controls = true;
        playBtn.hidden = true;
        video.play().catch(function () {});
        TG.haptic("light");
      });
    });

    $$(".gallery-wrap", container).forEach(function (wrap) {
      var track = $(".gallery", wrap);
      var dots = $$(".gallery-dot", wrap);
      if (!track || dots.length < 2) return;
      var lastIdx = 0;
      track.addEventListener("scroll", function () {
        var maxScroll = track.scrollWidth - track.clientWidth;
        var idx = 0;
        if (maxScroll > 4) {
          var ratio = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));
          idx = Math.round(ratio * (dots.length - 1));
        }
        if (idx !== lastIdx) { lastIdx = idx; TG.haptic("select"); }
        dots.forEach(function (dot, i) {
          dot.classList.toggle("is-active", i === idx);
        });
      }, { passive: true });
    });
  }

  function formatCaseMeta(c) {
    if (c.cardMeta) return c.cardMeta;
    var t = CFG.calculator.types.filter(function (it) { return it.id === c.calcType; })[0];
    if (!t || !t.usd) return c.category || "";
    var lo = roundTo(t.usd[0] * getPriceMultiplier(), 5);
    return "от " + formatNumber(lo) + " $ · " + t.days[0] + "–" + t.days[1] + " дн.";
  }

  function buildFeaturedCaseHtml(c, prioritizeFirst) {
    var mediaHtml = buildReadyMediaHtml(c.media, c.case_id, prioritizeFirst);
    var tagCls = c.live ? "tag tag-live" : "tag";
    var badgeText = c.shortStatus || c.statusLabel;
    var liveLinkHtml = c.liveUrl
      ? '<button type="button" class="case-link" data-live-url="' + escapeHtml(c.liveUrl) + '">Демо' + ICON_OUT + '</button>'
      : '';

    return (
      '<article class="case-featured case-card-interactive" data-case-card="' + escapeHtml(c.case_id) + '" data-open-case="' + escapeHtml(c.case_id) + '">' +
        mediaHtml +
        '<div class="feat-body">' +
          '<div class="feat-meta-row">' +
            '<span>' + escapeHtml(c.category) + '</span>' +
            '<span class="' + tagCls + '">' + escapeHtml(badgeText) + '</span>' +
          '</div>' +
          '<h2 class="feat-title">' + escapeHtml(c.title) + '</h2>' +
          '<p class="feat-sub">' + escapeHtml(c.subtitle) + '</p>' +
          '<div class="feat-foot">' +
            '<span class="case-meta">' + escapeHtml(formatCaseMeta(c)) + '</span>' +
            '<div class="case-foot-right">' +
              liveLinkHtml +
              '<span class="case-open-hint">Открыть' + ICON_CHEV + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function buildIndexRowHtml(c) {
    var badgeText = c.shortStatus || c.statusLabel;
    return (
      '<div class="case-index-row" role="button" tabindex="0" data-case-card="' + escapeHtml(c.case_id) + '" data-open-case="' + escapeHtml(c.case_id) + '">' +
        '<div class="idx-thumb">' + buildSchematicSvg(c.case_id) + '</div>' +
        '<div class="idx-main">' +
          '<div class="idx-kicker">' +
            '<span>' + escapeHtml(c.category) + '</span>' +
            '<span>·</span>' +
            '<span class="idx-status">' + escapeHtml(badgeText) + '</span>' +
          '</div>' +
          '<h2 class="idx-title">' + escapeHtml(c.title) + '</h2>' +
          '<p class="idx-sub">' + escapeHtml(c.subtitle) + '</p>' +
          '<div class="idx-meta">' + escapeHtml(formatCaseMeta(c)) + '</div>' +
        '</div>' +
        '<span class="idx-arrow" aria-hidden="true">' + ICON_CHEV + '</span>' +
      '</div>'
    );
  }

  function renderCases() {
    var listEl = $("#caseList");
    if (!listEl) return;

    var items = CFG.cases.filter(function (c) { return c.shelf === state.shelf; });
    if (state.audience === "psy" && state.shelf === "business") {
      items = items.slice().sort(function (a, b) {
        if (a.case_id === "psyshop") return -1;
        if (b.case_id === "psyshop") return 1;
        return 0;
      });
    }

    var indexRowsHtml = items.map(buildIndexRowHtml);
    listEl.innerHTML = indexRowsHtml.length
      ? '<div class="case-index-list">' + indexRowsHtml.join("") + '</div>'
      : "";
    bindMediaEnhancements(listEl);
  }

  function renderCaseDetail() {
    var el = $("#panel-case");
    if (!el) return;
    if (!state.activeCaseId) {
      el.innerHTML = "";
      return;
    }

    var c = findCase(state.activeCaseId);
    if (!c) {
      state.activeCaseId = null;
      return;
    }

    var mediaHtml = buildReadyMediaHtml(c.media, c.case_id, true);
    var visualBlock = mediaHtml
      ? mediaHtml
      : '<div class="detail-schematic">' +
          '<div class="detail-schematic-box">' + buildSchematicSvg(c.case_id) + '</div>' +
          '<div class="detail-schematic-cap">Схема интерфейса · живые экраны покажу в боте по запросу</div>' +
        '</div>';

    var detailsHtml = (c.details || []).map(function (d) { return "<li>" + escapeHtml(d) + "</li>"; }).join("");
    var tagCls = c.live ? "tag tag-live" : "tag";
    var badgeText = c.shortStatus || c.statusLabel;

    var liveBtnHtml = c.liveUrl
      ? '<button type="button" class="btn btn-ghost" data-live-url="' + escapeHtml(c.liveUrl) + '">Открыть живое демо ↗</button>'
      : '';

    var noteBlock = c.personalNote
      ? '<p class="author-note">' + escapeHtml(c.personalNote) + '</p>'
      : '';

    el.innerHTML =
      '<div class="detail-wrap">' +
        '<div class="back-bar">' +
          '<button type="button" class="back-btn" id="detailBackBtn">' + ICON_BACK + 'Работы</button>' +
        '</div>' +
        '<article class="case-card">' +
          '<div class="case-head">' +
            '<span>' + escapeHtml(c.category) + '</span>' +
            '<span class="' + tagCls + '">' + escapeHtml(badgeText) + '</span>' +
          '</div>' +
          '<div class="case-body">' +
            '<h2 class="case-title">' + escapeHtml(c.title) + '</h2>' +
            '<p class="case-sub">' + escapeHtml(c.subtitle) + '</p>' +
            visualBlock +
            noteBlock +
            '<div class="ba">' +
              '<div class="ba-row before"><span class="ba-label">Задача</span><p>' + escapeHtml(c.before) + '</p></div>' +
              '<div class="ba-row after"><span class="ba-label">Итог</span><p>' + escapeHtml(c.after) + '</p></div>' +
            '</div>' +
            (detailsHtml ? '<div class="detail-list"><div class="detail-list-title">Что внутри</div><ul>' + detailsHtml + '</ul></div>' : '') +
            '<div class="case-actions' + (liveBtnHtml ? '' : ' single') + '">' +
              liveBtnHtml +
              '<button type="button" class="btn btn-ghost" data-calc-from-case="' + escapeHtml(c.calcType || "site-bot") + '">Посчитать в калькуляторе</button>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</div>';

    bindMediaEnhancements(el);

    var backBtn = $("#detailBackBtn", el);
    if (backBtn) {
      backBtn.addEventListener("click", closeCaseDetail);
    }
  }

  /* ---------- Калькулятор (монтируется 1 раз, обновляется точечно) ---------- */
  function currentCalcType() {
    var types = CFG.calculator.types;
    return types.filter(function (t) { return t.id === state.calc.type; })[0] || types[0];
  }

  function createChip(item, group) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.setAttribute("data-" + group, item.id);
    btn.setAttribute("aria-pressed", "false");

    var labelSpan = document.createElement("span");
    labelSpan.className = "chip-label";
    labelSpan.textContent = item.label;
    btn.appendChild(labelSpan);

    var noteSpan = document.createElement("span");
    noteSpan.className = "chip-note";
    noteSpan.textContent = item.note || "";
    noteSpan.hidden = !item.note;
    btn.appendChild(noteSpan);

    return btn;
  }

  function initCalculatorChips() {
    if (state.calcChipsReady) return;
    var tc = $("#typeChips");
    var mc = $("#modChips");
    var xc = $("#matChips");
    if (!tc || !mc || !xc) return;

    tc.innerHTML = "";
    CFG.calculator.types.forEach(function (it) {
      var btn = createChip(it, "type");
      state.chipRefs.type[it.id] = btn;
      tc.appendChild(btn);
    });

    mc.innerHTML = "";
    CFG.calculator.modules.forEach(function (it) {
      var btn = createChip(it, "mod");
      state.chipRefs.mod[it.id] = btn;
      mc.appendChild(btn);
    });

    xc.innerHTML = "";
    CFG.calculator.materials.forEach(function (it) {
      var btn = createChip(it, "mat");
      state.chipRefs.mat[it.id] = btn;
      xc.appendChild(btn);
    });

    state.calcChipsReady = true;
  }

  function getPriceMultiplier() {
    var m = Number(CFG.priceMultiplier);
    return isFinite(m) && m > 0 ? m : 1;
  }

  function computeEstimate() {
    var t = currentCalcType();
    var lo = t.usd[0];
    var hi = t.usd[1];
    var d0 = t.days[0];
    var d1 = t.days[1];
    var parts = [t.what];
    var modLabels = [];

    CFG.calculator.modules.forEach(function (m) {
      if (!state.calc.mods[m.id]) return;
      modLabels.push(m.label);
      if (m.mult) return;
      lo += m.usd[0];
      hi += m.usd[1];
      d0 += m.days[0];
      d1 += m.days[1];
      parts.push(m.what);
    });

    var mat = CFG.calculator.materials.filter(function (m) { return m.id === state.calc.mat; })[0] || CFG.calculator.materials[0];
    if (mat.usd) {
      lo += mat.usd[0];
      hi += mat.usd[1];
      d0 += mat.days[0];
      d1 += mat.days[1];
      parts.push(mat.what);
    }

    if (state.calc.mods.urgent) {
      lo *= 1.3;
      hi *= 1.3;
      d0 = Math.max(1, Math.round(d0 * 0.6));
      d1 = Math.max(d0, Math.round(d1 * 0.6));
      parts.push("срочный запуск");
    }

    var globalMult = getPriceMultiplier();
    lo *= globalMult;
    hi *= globalMult;

    lo = roundTo(lo, 5);
    hi = roundTo(hi, 5);

    return {
      typeId: t.id,
      projectType: t.label,
      currency: "USD",
      moduleIds: Object.keys(state.calc.mods).filter(function (id) { return !!state.calc.mods[id]; }),
      modules: modLabels,
      matId: mat.id,
      materials: mat.label,
      priceMin: lo,
      priceMax: hi,
      daysMin: d0,
      daysMax: d1,
      parts: parts,
      note: (state.calc.note || "").trim()
    };
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function createOdoDigit(initialDigit) {
    var wrap = document.createElement("span");
    wrap.className = "odo-digit";
    var reel = document.createElement("span");
    reel.className = "odo-reel";
    for (var d = 0; d <= 9; d++) {
      var cell = document.createElement("span");
      cell.textContent = String(d);
      reel.appendChild(cell);
    }
    reel.style.transform = "translate3d(0, " + (-initialDigit * 10) + "%, 0)";
    wrap.appendChild(reel);
    wrap.dataset.digit = String(initialDigit);
    return wrap;
  }

  function updateOdoNumber(container, formattedStr, shouldAnimate) {
    var chars = String(formattedStr).split("");
    var oldDigits = Array.prototype.slice.call(container.querySelectorAll(".odo-digit"));
    var oldFromRight = oldDigits.slice().reverse();

    var digitTotal = 0;
    for (var i = 0; i < chars.length; i++) {
      if (chars[i] >= "0" && chars[i] <= "9") digitTotal++;
    }

    var frag = document.createDocumentFragment();
    var pendingUpdates = [];
    var seenDigits = 0;

    for (var j = 0; j < chars.length; j++) {
      var ch = chars[j];
      if (ch >= "0" && ch <= "9") {
        var targetDigit = Number(ch);
        var posFromRight = digitTotal - 1 - seenDigits;
        seenDigits++;

        var node = oldFromRight[posFromRight];
        if (!node) {
          node = createOdoDigit(shouldAnimate ? 0 : targetDigit);
        }
        frag.appendChild(node);
        pendingUpdates.push({
          node: node,
          targetDigit: targetDigit,
          posFromRight: posFromRight
        });
      } else {
        var chSpan = document.createElement("span");
        chSpan.className = "odo-char";
        chSpan.textContent = ch;
        frag.appendChild(chSpan);
      }
    }

    container.innerHTML = "";
    container.appendChild(frag);

    if (!shouldAnimate) {
      pendingUpdates.forEach(function (u) {
        var reel = u.node.firstChild;
        reel.style.transition = "none";
        reel.style.transitionDelay = "0ms";
        reel.style.transform = "translate3d(0, " + (-u.targetDigit * 10) + "%, 0)";
        u.node.dataset.digit = String(u.targetDigit);
      });
      void container.offsetWidth;
      pendingUpdates.forEach(function (u) {
        u.node.firstChild.style.transition = "";
      });
      return;
    }

    void container.offsetWidth;

    pendingUpdates.forEach(function (u) {
      var reel = u.node.firstChild;
      reel.style.transition = "";
      reel.style.transitionDelay = (u.posFromRight * 26) + "ms";
      reel.style.transform = "translate3d(0, " + (-u.targetDigit * 10) + "%, 0)";
      u.node.dataset.digit = String(u.targetDigit);
    });
  }

  function animateTotalSum(targetLo, targetHi, sign) {
    var el = $("#totalSum");
    if (!el) return;

    if (state.totalAnimId) {
      cancelAnimationFrame(state.totalAnimId);
      state.totalAnimId = null;
    }

    el.setAttribute("aria-label", formatNumber(targetLo) + "–" + formatNumber(targetHi) + " " + sign);

    var loWrap = el.querySelector('[data-odo="lo"]');
    var hiWrap = el.querySelector('[data-odo="hi"]');
    var signEl = el.querySelector("small");
    if (!loWrap || !hiWrap || !signEl) {
      el.innerHTML =
        '<span class="odo-num" data-odo="lo" aria-hidden="true"></span>' +
        '<span class="odo-sep" aria-hidden="true">–</span>' +
        '<span class="odo-num" data-odo="hi" aria-hidden="true"></span>' +
        '<small aria-hidden="true"></small>';
      loWrap = el.querySelector('[data-odo="lo"]');
      hiWrap = el.querySelector('[data-odo="hi"]');
      signEl = el.querySelector("small");
    }
    signEl.textContent = sign;

    var prev = state.displayedTotal;
    var shouldAnimate = !!(prev && prev.sign === sign && !prefersReducedMotion() && (prev.lo !== targetLo || prev.hi !== targetHi));

    updateOdoNumber(loWrap, formatNumber(targetLo), shouldAnimate);
    updateOdoNumber(hiWrap, formatNumber(targetHi), shouldAnimate);

    state.displayedTotal = { lo: targetLo, hi: targetHi, sign: sign };
  }

  function syncCalcNoteVisibility() {
    var canSend = TG.canUseSendData();
    var noteGroup = $("#calcNoteGroup");
    var noteHint = $("#calcNoteHint");
    if (noteGroup) noteGroup.hidden = !canSend;
    if (noteHint) noteHint.hidden = canSend;
  }

  function renderCalculator() {
    initCalculatorChips();
    var t = currentCalcType();

    CFG.calculator.types.forEach(function (it) {
      var btn = state.chipRefs.type[it.id];
      if (btn) btn.setAttribute("aria-pressed", String(it.id === state.calc.type));
    });

    CFG.calculator.modules.forEach(function (it) {
      var included = t.includes && t.includes.indexOf(it.id) > -1;
      var blocked = t.blocks && t.blocks.indexOf(it.id) > -1;
      if (included || blocked) delete state.calc.mods[it.id];
      var btn = state.chipRefs.mod[it.id];
      if (!btn) return;
      btn.setAttribute("aria-pressed", String(!!state.calc.mods[it.id]));
      btn.disabled = !!(included || blocked);
      var noteEl = $(".chip-note", btn);
      var noteText = included ? "входит" : (it.note || "");
      if (noteEl) {
        noteEl.textContent = noteText;
        noteEl.hidden = !noteText;
      }
    });

    CFG.calculator.materials.forEach(function (it) {
      var btn = state.chipRefs.mat[it.id];
      if (btn) btn.setAttribute("aria-pressed", String(it.id === state.calc.mat));
    });

    syncCalcNoteVisibility();

    var est = computeEstimate();
    var sign = "$";
    animateTotalSum(est.priceMin, est.priceMax, sign);
    $("#totalDays").textContent = (est.daysMin === est.daysMax ? est.daysMin : est.daysMin + "–" + est.daysMax) + " " + plural(est.daysMax, ["рабочий день", "рабочих дня", "рабочих дней"]);
    var summary = est.parts.join(", ");
    $("#totalList").innerHTML = "<b>Состав:</b> " + escapeHtml(summary.charAt(0).toUpperCase() + summary.slice(1)) + ".";
    renderExtraServices();
    syncCurrencyUI();
    if (state.tab === "calc" && !state.activeCaseId) {
      syncChromeButtons();
    }
    updateCatContext();
  }

  function formatServicePrice(srv) {
    var range = srv.usd;
    if (Array.isArray(range)) {
      var mult = getPriceMultiplier();
      var lo = roundTo(range[0] * mult, 5);
      var hi = roundTo(range[1] * mult, 5);
      return (srv.pricePrefix || "") + formatNumber(lo) + "–" + formatNumber(hi) + " $" + (srv.priceSuffix || "");
    }
    return String(range || "");
  }

  function renderExtraServices() {
    var listEl = $("#extraServicesList");
    if (!listEl) return;

    var extras = CFG.services.filter(function (srv) { return !srv.fromCalcType; });
    listEl.innerHTML = extras.map(function (srv) {
      var priceText = formatServicePrice(srv);
      var actionHtml = srv.id === "entry"
        ? '<button type="button" class="service-row-action" data-srv-order><span>Обсудить задачу в боте</span>' + ICON_CHEV + '</button>'
        : '<button type="button" class="service-row-action" data-srv-order><span>Обсудить поддержку в боте</span>' + ICON_CHEV + '</button>';

      return (
        '<article class="service-row">' +
          '<div class="service-row-top">' +
            '<h4 class="service-row-title">' + escapeHtml(srv.title) + '</h4>' +
            '<strong class="service-row-price">' + escapeHtml(priceText) + '</strong>' +
          '</div>' +
          '<div class="service-row-meta">' +
            '<span>' + escapeHtml(srv.days) + '</span>' +
            '<span>·</span>' +
            '<span>' + escapeHtml(srv.badge) + '</span>' +
          '</div>' +
          '<p class="service-row-desc">' + escapeHtml(srv.desc) + '</p>' +
          actionHtml +
        '</article>'
      );
    }).join("");
  }

  /* ---------- Подход ---------- */
  function renderAbout() {
    var meEl = $("#aboutMeBox");
    var me = CFG.aboutMe;
    if (meEl) {
      if (!me || (!me.text && !me.status)) {
        meEl.hidden = true;
        meEl.innerHTML = "";
      } else {
        meEl.hidden = false;
        var photoHtml = me.photo
          ? '<img class="about-me-photo" src="' + escapeHtml(me.photo) + '" alt="Алексей" loading="lazy" decoding="async">'
          : '';
        meEl.innerHTML =
          '<div class="about-me-head">' +
            photoHtml +
            '<div class="about-me-meta">' +
              (me.status ? '<div class="about-me-status"><span class="alive-dot" aria-hidden="true"></span><span>' + escapeHtml(me.status) + '</span></div>' : '') +
            '</div>' +
          '</div>' +
          (me.text ? '<p class="about-me-text">' + escapeHtml(me.text) + '</p>' : '');
      }
    }

    var stepsEl = $("#approachSteps");
    if (stepsEl) {
      stepsEl.innerHTML = CFG.approach.steps.map(function (s) {
        return (
          '<li class="step-item">' +
            '<span class="step-num">' + escapeHtml(s.num) + '</span>' +
            '<div>' +
              '<div class="step-title">' + escapeHtml(s.title) + '</div>' +
              '<p class="step-text">' + escapeHtml(s.text) + '</p>' +
            '</div>' +
          '</li>'
        );
      }).join("");
    }

    var auditFields = $("#auditFields");
    var auditBtn = $("#auditSubmitBtn");
    var canSend = TG.canUseSendData();
    if (auditFields) auditFields.hidden = !canSend;
    if (auditBtn) {
      auditBtn.textContent = canSend ? "Отправить на разбор" : "Пройти мини-разбор в боте";
    }

    var faqEl = $("#faqList");
    if (faqEl) {
      faqEl.innerHTML = CFG.approach.faq.map(function (item) {
        return (
          '<details class="faq-item">' +
            '<summary>' + escapeHtml(item.q) + '</summary>' +
            '<p>' + escapeHtml(item.a) + '</p>' +
          '</details>'
        );
      }).join("");
    }
  }

  /* ---------- Действия отправки в бота ---------- */
  function submitCase(caseId) {
    var c = findCase(caseId);
    if (!c) return;
    var payload = { type: "case", case_id: c.case_id };
    var summary = "Хочу похожий проект: " + c.title + " (" + c.case_id + ")";
    TG.sendPayload(payload, "case_" + c.case_id, summary);
  }

  function showStatusToast() {
    var s = CFG.aboutMe && CFG.aboutMe.status;
    if (s) TG.showToast(s);
  }

  function buildCalcStartParam(est) {
    var typeCodes = {
      "site-bot": "sb",
      bot: "bt",
      miniapp: "ma",
      landing: "ld",
      "ai-video": "av"
    };
    var modLetters = {
      crm: "c",
      urgent: "u"
    };
    var tc = typeCodes[est.typeId] || "sb";
    var cur = "U";
    var mods = (est.moduleIds || [])
      .map(function (id) { return modLetters[id] || ""; })
      .join("") || "0";
    var mat = est.matId === "help" ? "h" : "r";
    return "calc_" + tc + "_" + cur + "_" + est.priceMin + "-" + est.priceMax + "_" + est.daysMin + "-" + est.daysMax + "_" + mods + "_" + mat;
  }

  function submitCalculator() {
    var est = computeEstimate();
    var payload = {
      type: "calculator",
      project_type: est.projectType,
      currency: est.currency,
      modules: est.modules,
      materials: est.materials,
      price_min: est.priceMin,
      price_max: est.priceMax,
      days_min: est.daysMin,
      days_max: est.daysMax,
      note: est.note
    };
    var sign = "$";
    var lines = [
      "Расчёт проекта:",
      "Задача: " + est.projectType,
      "Модули: " + (est.modules.length ? est.modules.join(", ") : "без доп. модулей"),
      "Материалы: " + est.materials,
      "Ориентир: " + formatNumber(est.priceMin) + "–" + formatNumber(est.priceMax) + " " + sign + " (" + est.daysMin + "–" + est.daysMax + " дн.)"
    ];
    if (est.note) lines.push("Детали: " + est.note);
    TG.sendPayload(payload, buildCalcStartParam(est), lines.join("\n"));
    showStatusToast();
  }

  function submitAudit() {
    if (!TG.canUseSendData()) {
      var auditLink = TG.buildDeepLink("audit");
      if (auditLink) {
        TG.haptic("light");
        TG.openTelegramLink(auditLink);
      } else {
        TG.haptic("light");
        TG.showToast("Ссылка на бота ещё не указана в js/config.js (botUsername).");
      }
      return;
    }

    var linkInput = $("#auditLink");
    var goalInput = $("#auditGoal");
    var link = (linkInput && linkInput.value ? linkInput.value : "").trim();
    var goal = (goalInput && goalInput.value ? goalInput.value : "").trim();

    if (link.length < 3) {
      TG.haptic("warning");
      TG.showToast("Укажите ссылку на сайт, бот или @username (от 3 символов).");
      if (linkInput) linkInput.focus();
      return;
    }

    var payload = {
      type: "audit",
      link: link,
      goal: goal
    };
    var summary = "Запрос на мини-разбор:\nСсылка: " + link + (goal ? "\nФокус: " + goal : "");
    TG.sendPayload(payload, "audit", summary);
  }

  function openOrderDeepLink() {
    var link = TG.buildDeepLink("order");
    if (link) {
      TG.haptic("light");
      showStatusToast();
      TG.openTelegramLink(link);
      return;
    }
    TG.haptic("light");
    TG.showToast("Ссылка на бота ещё не указана в js/config.js (botUsername).");
  }

  /* ---------- Лайтбокс скриншотов ---------- */
  function renderLightbox() {
    var box = $("#lightbox");
    if (!box) return;
    if (!state.lightbox.open || !state.lightbox.items.length) {
      box.classList.remove("is-open");
      box.setAttribute("aria-hidden", "true");
      if ("inert" in box) box.inert = true;
      document.body.classList.remove("lb-open");
      return;
    }
    var item = state.lightbox.items[state.lightbox.idx];
    var total = state.lightbox.items.length;
    var img = $("#lightboxImg");
    if (img) {
      img.style.transition = "";
      img.style.transform = "";
      img.src = item.src;
      img.alt = item.alt || item.caption || "";
    }
    box.style.backgroundColor = "";
    var counter = $("#lightboxCounter");
    if (counter) counter.textContent = (state.lightbox.idx + 1) + " / " + total;
    var cap = $("#lightboxCap");
    if (cap) cap.textContent = item.caption || "";
    var prev = $("#lightboxPrev");
    var next = $("#lightboxNext");
    if (prev) prev.hidden = total < 2;
    if (next) next.hidden = total < 2;
    box.setAttribute("aria-hidden", "false");
    if ("inert" in box) box.inert = false;
    box.classList.add("is-open");
    document.body.classList.add("lb-open");
  }

  function openLightbox(caseId, idx) {
    var c = findCase(caseId);
    if (!c || !c.media || !c.media.shots) return;
    var readyShots = c.media.shots.filter(function (s) { return s && s.ready && s.src; });
    if (!readyShots.length) return;
    var safeIdx = Math.max(0, Math.min(Number(idx) || 0, readyShots.length - 1));
    state.lightbox.lastFocus = document.activeElement;
    state.lightbox.open = true;
    state.lightbox.items = readyShots;
    state.lightbox.idx = safeIdx;
    renderLightbox();
    var closeBtn = $("#lightboxClose");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
    TG.haptic("soft");
    TG.setBackButton({ visible: true, onClick: closeLightbox });
  }

  function stepLightbox(delta) {
    if (!state.lightbox.open || state.lightbox.items.length < 2) return;
    var n = state.lightbox.items.length;
    state.lightbox.idx = (state.lightbox.idx + delta + n) % n;
    renderLightbox();
    TG.haptic("select");
  }

  function closeLightbox() {
    if (!state.lightbox.open) return;
    var returnFocus = state.lightbox.lastFocus;
    state.lightbox.open = false;
    state.lightbox.items = [];
    state.lightbox.lastFocus = null;
    renderLightbox();
    syncChromeButtons();
    if (returnFocus && typeof returnFocus.focus === "function" && document.contains(returnFocus)) {
      returnFocus.focus({ preventScroll: true });
    }
    TG.haptic("light");
  }

  /* ---------- Переключение экранов и память скролла ---------- */
  function saveCurrentScroll() {
    if (!state.activeCaseId) {
      state.scrollByTab[state.tab] = window.scrollY || 0;
    }
  }

  function restoreTabScroll(tabId) {
    var y = state.scrollByTab[tabId] || 0;
    requestAnimationFrame(function () {
      window.scrollTo({ top: y, behavior: "auto" });
    });
  }

  function openCaseDetail(caseId) {
    saveCurrentScroll();
    state.activeCaseId = caseId;
    state.returnTab = state.tab;
    renderView();
    window.scrollTo({ top: 0, behavior: "auto" });
    TG.haptic("light");
  }

  function closeCaseDetail() {
    var targetTab = state.returnTab || "works";
    state.activeCaseId = null;
    state.tab = targetTab;
    renderView();
    restoreTabScroll(targetTab);
    TG.haptic("light");
  }

  function switchTab(tabId, opts) {
    saveCurrentScroll();
    state.activeCaseId = null;
    state.tab = tabId;
    if (!opts || !opts.keepCalcReturn) {
      state.calcReturn = null;
    }
    renderView();
    if (opts && opts.scrollToAudit) {
      requestAnimationFrame(function () {
        var box = $("#auditBox");
        if (box) box.scrollIntoView({ behavior: "auto", block: "start" });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function returnFromCalc() {
    var target = state.calcReturn;
    state.calcReturn = null;
    if (target && target.caseId) {
      state.activeCaseId = target.caseId;
      state.tab = "works";
      renderView();
      window.scrollTo({ top: 0, behavior: "auto" });
    } else if (target && target.tab) {
      state.tab = target.tab;
      renderView();
      restoreTabScroll(target.tab);
    } else {
      renderView();
    }
    TG.haptic("light");
  }

  function syncChromeButtons() {
    if (state.activeCaseId) {
      var activeCase = findCase(state.activeCaseId);
      TG.setBackButton({ visible: true, onClick: closeCaseDetail });
      TG.setMainButton({
        text: "Хочу похожий проект",
        visible: true,
        onClick: function () {
          if (activeCase) submitCase(activeCase.case_id);
        }
      });
      return;
    }

    var calcBackBar = $("#calcBackBar");
    if (state.tab === "calc" && state.calcReturn) {
      if (calcBackBar) calcBackBar.hidden = TG.inTG();
      TG.setBackButton({
        visible: true,
        onClick: returnFromCalc
      });
    } else {
      if (calcBackBar) calcBackBar.hidden = true;
      TG.setBackButton({ visible: false, onClick: null });
    }

    if (state.tab === "calc") {
      var est = computeEstimate();
      TG.setMainButton({
        text: "Отправить расчёт · " + formatNumber(est.priceMin) + "–" + formatNumber(est.priceMax) + " $",
        visible: true,
        onClick: submitCalculator
      });
    } else if (state.tab === "about") {
      TG.setMainButton({
        text: "Оформить заказ в боте",
        visible: true,
        onClick: openOrderDeepLink
      });
    } else {
      TG.setMainButton({ visible: false, onClick: null });
    }
  }

  function syncTabIndicator() {
    var tabsEl = $("#mainTabs");
    var ind = $("#tabIndicator");
    if (!tabsEl || !ind) return;
    tabsEl.classList.add("has-indicator");
    var activeBtn = $('[data-tab][aria-selected="true"]', tabsEl);
    if (!activeBtn || state.activeCaseId) {
      ind.style.opacity = "0";
      return;
    }
    var idx = $$("[data-tab]", tabsEl).indexOf(activeBtn);
    ind.style.transform = "translateX(" + (idx * 100) + "%)";
    ind.style.opacity = "1";
  }

  function triggerPanelEnter(panelEl, cls) {
    if (!panelEl || prefersReducedMotion()) return;
    panelEl.classList.remove("panel-enter-tab", "panel-enter-detail");
    void panelEl.offsetWidth;
    panelEl.classList.add(cls);
  }

  function renderView() {
    $$("[data-tab]").forEach(function (btn) {
      var isSel = !state.activeCaseId && btn.getAttribute("data-tab") === state.tab;
      btn.setAttribute("aria-selected", String(isSel));
    });

    var pWorks = $("#panel-works");
    var pCase = $("#panel-case");
    var pCalc = $("#panel-calc");
    var pAbout = $("#panel-about");

    pWorks.hidden = !!state.activeCaseId || state.tab !== "works";
    pCase.hidden = !state.activeCaseId;
    pCalc.hidden = !!state.activeCaseId || state.tab !== "calc";
    pAbout.hidden = !!state.activeCaseId || state.tab !== "about";

    var panelKey = state.activeCaseId ? "case:" + state.activeCaseId : "tab:" + state.tab;
    if (state.lastPanelKey && state.lastPanelKey !== panelKey) {
      if (state.activeCaseId) {
        triggerPanelEnter(pCase, "panel-enter-detail");
      } else {
        var activePanel = state.tab === "calc" ? pCalc : (state.tab === "about" ? pAbout : pWorks);
        triggerPanelEnter(activePanel, "panel-enter-tab");
      }
    }
    state.lastPanelKey = panelKey;

    syncCurrencyUI();
    syncHeroAndAudience();
    syncShelvesUI();
    syncTabIndicator();

    if (state.activeCaseId) {
      renderCaseDetail();
    } else if (state.tab === "works") {
      renderCases();
    } else if (state.tab === "calc") {
      renderCalculator();
    }

    syncChromeButtons();
    updateCatContext();
  }

  /* ---------- События ---------- */
  function bindEvents() {
    $$("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        TG.haptic("select");
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    $$("[data-shelf]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.shelf = btn.getAttribute("data-shelf");
        TG.haptic("select");
        syncShelvesUI();
        renderCases();
        updateCatContext();
      });
    });

    document.addEventListener("click", function (e) {
      var zoomEl = e.target.closest("[data-zoom-case]");
      if (zoomEl) {
        openLightbox(zoomEl.getAttribute("data-zoom-case"), zoomEl.getAttribute("data-zoom-idx"));
        return;
      }

      var goCalc = e.target.closest("[data-go-calc]");
      if (goCalc) {
        TG.haptic("light");
        switchTab("calc");
        return;
      }

      var writeOwner = e.target.closest("[data-write-owner]");
      if (writeOwner) {
        TG.haptic("light");
        showStatusToast();
        if (CFG.ownerUsername) TG.openTelegramLink("https://t.me/" + String(CFG.ownerUsername).replace(/^@+/, ""));
        else openOrderDeepLink();
        return;
      }

      var liveBtn = e.target.closest("[data-live-url]");
      if (liveBtn) {
        TG.openExternal(liveBtn.getAttribute("data-live-url"));
        return;
      }

      if (e.target.closest("video, [data-play-video]")) {
        return;
      }

      var wantBtn = e.target.closest("[data-want-case]");
      if (wantBtn) {
        submitCase(wantBtn.getAttribute("data-want-case"));
        return;
      }

      var openBtn = e.target.closest("[data-open-case]");
      if (openBtn) {
        openCaseDetail(openBtn.getAttribute("data-open-case"));
        return;
      }

      var calcFromCase = e.target.closest("[data-calc-from-case]");
      if (calcFromCase) {
        state.calc.type = calcFromCase.getAttribute("data-calc-from-case");
        state.calcReturn = { caseId: state.activeCaseId };
        TG.haptic("light");
        switchTab("calc", { keepCalcReturn: true });
        return;
      }

      var srvAudit = e.target.closest("[data-srv-audit]");
      if (srvAudit) {
        TG.haptic("light");
        switchTab("about", { scrollToAudit: true });
        return;
      }

      var srvOrder = e.target.closest("[data-srv-order]");
      if (srvOrder) {
        openOrderDeepLink();
      }
    });

    $("#typeChips").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-type]");
      if (!btn) return;
      state.calc.type = btn.getAttribute("data-type");
      TG.haptic("select");
      renderCalculator();
    });

    $("#modChips").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-mod]");
      if (!btn || btn.disabled) return;
      var id = btn.getAttribute("data-mod");
      if (state.calc.mods[id]) delete state.calc.mods[id];
      else state.calc.mods[id] = true;
      TG.haptic("select");
      renderCalculator();
    });

    $("#matChips").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-mat]");
      if (!btn) return;
      state.calc.mat = btn.getAttribute("data-mat");
      TG.haptic("select");
      renderCalculator();
    });

    var calcNote = $("#calcNote");
    if (calcNote) {
      calcNote.addEventListener("input", function (e) {
        state.calc.note = e.target.value;
      });
    }

    var calcToAuditBtn = $("#calcToAuditBtn");
    if (calcToAuditBtn) {
      calcToAuditBtn.addEventListener("click", function () {
        TG.haptic("light");
        switchTab("about", { scrollToAudit: true });
      });
    }

    var calcBackBtn = $("#calcBackBtn");
    if (calcBackBtn) calcBackBtn.addEventListener("click", returnFromCalc);
    $("#auditSubmitBtn").addEventListener("click", submitAudit);
    $("#aboutOrderBtn").addEventListener("click", openOrderDeepLink);
    $("#shareBtn").addEventListener("click", TG.shareCard);

    var lbBox = $("#lightbox");
    var lbClose = $("#lightboxClose");
    var lbPrev = $("#lightboxPrev");
    var lbNext = $("#lightboxNext");
    var lbStage = $("#lightboxStage");
    var lbImg = $("#lightboxImg");
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener("click", function () { stepLightbox(1); });
    if (lbStage) {
      lbStage.addEventListener("click", function (e) {
        if (e.target === lbStage) closeLightbox();
      });

      var gesture = null;
      lbStage.addEventListener("touchstart", function (e) {
        if (!state.lightbox.open || !e.changedTouches || !e.changedTouches[0]) return;
        var t = e.changedTouches[0];
        gesture = {
          x0: t.clientX,
          y0: t.clientY,
          dx: 0,
          dy: 0,
          axis: null,
          t0: Date.now()
        };
      }, { passive: true });

      lbStage.addEventListener("touchmove", function (e) {
        if (!gesture || !e.changedTouches || !e.changedTouches[0]) return;
        var t = e.changedTouches[0];
        gesture.dx = t.clientX - gesture.x0;
        gesture.dy = t.clientY - gesture.y0;
        if (!gesture.axis) {
          if (Math.abs(gesture.dx) > 10 || Math.abs(gesture.dy) > 10) {
            gesture.axis = Math.abs(gesture.dy) > Math.abs(gesture.dx) ? "y" : "x";
          }
        }
        if (gesture.axis === "y" && lbImg && lbBox) {
          var dragY = Math.max(0, gesture.dy);
          lbImg.style.transition = "none";
          lbImg.style.transform = "translateY(" + dragY + "px) scale(" + Math.max(0.9, 1 - dragY / 1200) + ")";
          lbBox.style.backgroundColor = "rgba(10, 10, 10, " + Math.max(0.35, 0.94 - dragY / 420) + ")";
        }
      }, { passive: true });

      lbStage.addEventListener("touchend", function () {
        if (!gesture) return;
        var g = gesture;
        gesture = null;

        if (g.axis === "y") {
          var dt = Math.max(1, Date.now() - g.t0);
          var vel = g.dy / dt;
          if (g.dy > 70 || (g.dy > 25 && vel > 0.35)) {
            closeLightbox();
            return;
          }
          if (lbImg) {
            lbImg.style.transition = "";
            lbImg.style.transform = "";
          }
          if (lbBox) lbBox.style.backgroundColor = "";
          return;
        }

        if (Math.abs(g.dx) > 40) {
          stepLightbox(g.dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.lightbox.open) {
        closeLightbox();
        return;
      }
      if (e.key === "ArrowLeft" && state.lightbox.open) {
        stepLightbox(-1);
        return;
      }
      if (e.key === "ArrowRight" && state.lightbox.open) {
        stepLightbox(1);
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && e.target) {
        if (e.target.hasAttribute("data-zoom-case")) {
          e.preventDefault();
          openLightbox(e.target.getAttribute("data-zoom-case"), e.target.getAttribute("data-zoom-idx"));
        } else if (e.target.hasAttribute("data-open-case") && e.target.classList.contains("case-index-row")) {
          e.preventDefault();
          openCaseDetail(e.target.getAttribute("data-open-case"));
        }
      }
    });

    var catBtn = $("#catBtn");
    if (catBtn) {
      catBtn.addEventListener("click", petCat);
    }
    document.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest("#catBtn")) return;
      wakeCat();
    }, { passive: true });
    window.addEventListener("scroll", onCatScroll, { passive: true });
    document.addEventListener("visibilitychange", onCatVisibilityChange);
  }

  /* ---------- Кот-компаньон ---------- */
  var catState = {
    sleepTimer: null,
    purrTimer: null,
    blinkTimer: null,
    twitchTimer: null,
    bubbleTimer: null,
    scrollTimer: null,
    purrIdx: 0,
    petCount: 0,
    purring: false,
    asleep: false,
    wasUrgent: false,
    scrollDy: 0
  };

  var PURR_LINES = [
    "Мур · готов к проекту",
    "Ещё погладь — код станет чище",
    "Спокойный режим · без спешки"
  ];

  function applyCatGaze(gx, gy) {
    var l = $("#catPupilL");
    var r = $("#catPupilR");
    var tf = "translate(" + gx + "px, " + gy + "px)";
    if (l) l.style.transform = tf;
    if (r) r.style.transform = tf;
  }

  function showCatBubble(text, ms) {
    var caption = $("#catCaption");
    if (!caption) return;
    caption.textContent = text;
    caption.classList.add("is-visible");
    clearTimeout(catState.bubbleTimer);
    catState.bubbleTimer = setTimeout(function () {
      caption.classList.remove("is-visible");
    }, ms || 2200);
  }

  function updateCatContext() {
    var wrap = $("#catCompanion");
    var btn = $("#catBtn");
    if (!wrap || !btn) return;

    wrap.hidden = !!state.activeCaseId;

    var urgentOn = !!(state.tab === "calc" && state.calc.mods.urgent);
    btn.classList.toggle("is-shocked", urgentOn);

    var gx = 0;
    var gy = 0.2 + catState.scrollDy;
    if (urgentOn) {
      gx = 0;
      gy = 0;
    } else if (state.tab === "works") {
      gx = state.shelf === "special" ? 1.1 : (state.shelf === "video" ? 0 : -1.1);
    } else if (state.tab === "calc") {
      gx = -0.6;
      gy = 0.3 + catState.scrollDy;
    } else {
      gx = -1.1;
    }
    gy = Math.min(1.0, Math.max(-0.5, gy));
    applyCatGaze(gx, gy);

    if (urgentOn && !catState.wasUrgent) {
      showCatBubble("Ого, срочный запуск!", 2400);
    }
    catState.wasUrgent = urgentOn;
  }

  function onCatScroll() {
    var btn = $("#catBtn");
    if (!btn || state.activeCaseId) return;
    var nextDy = Math.min(0.8, (window.scrollY || 0) / 300);
    if (Math.abs(nextDy - catState.scrollDy) >= 0.1) {
      catState.scrollDy = nextDy;
      updateCatContext();
    }
    btn.classList.add("is-scrolling");
    clearTimeout(catState.scrollTimer);
    catState.scrollTimer = setTimeout(function () {
      btn.classList.remove("is-scrolling");
    }, 260);
  }

  function wakeCat() {
    var btn = $("#catBtn");
    if (!btn) return;
    var wasAsleep = catState.asleep;
    catState.asleep = false;
    btn.classList.remove("is-asleep");
    clearTimeout(catState.sleepTimer);
    if (wasAsleep) updateCatContext();
    if (document.hidden) return;
    catState.sleepTimer = setTimeout(function () {
      catState.asleep = true;
      btn.classList.add("is-asleep");
    }, 12000);
  }

  function petCat() {
    var btn = $("#catBtn");
    if (!btn) return;
    wakeCat();
    catState.petCount += 1;
    catState.purring = true;
    btn.classList.add("is-purring");
    if (catState.petCount % 5 === 0) {
      TG.haptic("soft");
      setTimeout(function () { TG.haptic("soft"); }, 110);
      showCatBubble("Ладно, вы точно наш человек", 2500);
    } else {
      TG.haptic("soft");
      showCatBubble(PURR_LINES[catState.purrIdx % PURR_LINES.length], 2000);
      catState.purrIdx += 1;
    }
    clearTimeout(catState.purrTimer);
    catState.purrTimer = setTimeout(function () {
      catState.purring = false;
      btn.classList.remove("is-purring");
      updateCatContext();
    }, 1700);
  }

  function scheduleCatBlink() {
    clearTimeout(catState.blinkTimer);
    if (document.hidden) return;
    catState.blinkTimer = setTimeout(function () {
      var btn = $("#catBtn");
      if (btn && !catState.asleep && !catState.purring && !document.hidden && !prefersReducedMotion()) {
        btn.classList.add("is-blinking");
        setTimeout(function () { btn.classList.remove("is-blinking"); }, 140);
      }
      scheduleCatBlink();
    }, 4200 + Math.random() * 2400);
  }

  function scheduleCatTwitch() {
    clearTimeout(catState.twitchTimer);
    if (document.hidden) return;
    catState.twitchTimer = setTimeout(function () {
      var btn = $("#catBtn");
      if (btn && !catState.asleep && !catState.purring && !document.hidden && !prefersReducedMotion()) {
        var cls = Math.random() < 0.5 ? "is-twitch-l" : "is-twitch-r";
        btn.classList.add(cls);
        setTimeout(function () { btn.classList.remove(cls); }, 280);
      }
      scheduleCatTwitch();
    }, 7500 + Math.random() * 4000);
  }

  function onCatVisibilityChange() {
    if (document.hidden) {
      clearTimeout(catState.sleepTimer);
      clearTimeout(catState.blinkTimer);
      clearTimeout(catState.twitchTimer);
    } else {
      wakeCat();
      scheduleCatBlink();
      scheduleCatTwitch();
    }
  }

  function boot() {
    TG.init();
    parseInitialParams();
    renderAbout();
    renderLightbox();
    bindEvents();
    renderView();
    wakeCat();
    scheduleCatBlink();
    scheduleCatTwitch();
    window.addEventListener("resize", syncTabIndicator);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncTabIndicator).catch(function () {});
    }
  }

  boot();
})();
