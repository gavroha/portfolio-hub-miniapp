(function () {
  "use strict";

  var CFG = window.PORTFOLIO_CONFIG;
  var TG = window.TGBridge;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadSavedCurrency() {
    try {
      var val = localStorage.getItem("portfolio-currency");
      if (val === "BYN" || val === "RUB") return val;
    } catch (e) {}
    return "BYN";
  }

  function saveCurrency(cur) {
    try {
      localStorage.setItem("portfolio-currency", cur);
    } catch (e) {}
  }

  var state = {
    tab: "works",
    audience: "business",
    shelf: "business",
    activeCaseId: null,
    returnTab: "works",
    calcReturn: null,
    currency: loadSavedCurrency(),
    lightbox: {
      open: false,
      items: [],
      idx: 0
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

    var cur = (TG.getQueryParam("currency") || TG.getQueryParam("cur")).trim().toUpperCase();
    if (cur === "BYN" || cur === "RUB") {
      state.currency = cur;
      saveCurrency(cur);
    }

    var tab = TG.getQueryParam("tab").trim().toLowerCase();
    if (tab === "business" || tab === "video" || tab === "special") {
      state.tab = "works";
      state.shelf = tab;
    } else if (tab === "calc" || tab === "services" || tab === "about" || tab === "works") {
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
    $$("[data-cur]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-cur") === state.currency));
    });
    var totalCurLabel = $("#totalCurLabel");
    if (totalCurLabel) totalCurLabel.textContent = state.currency;
  }

  function syncHeroAndAudience() {
    var titleEl = $("#tab-works-heading");
    if (titleEl && CFG.heroTitle) titleEl.textContent = CFG.heroTitle;

    var audCfg = CFG.audiences[state.audience] || CFG.audiences.business;
    var lead = $("#heroLead");
    if (lead) lead.textContent = audCfg.lead;

    $$("[data-aud]").forEach(function (btn) {
      btn.setAttribute("aria-selected", String(btn.getAttribute("data-aud") === state.audience));
    });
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

  function buildShotHtml(shot, caseId, idx) {
    var cls = shot.wide ? "shot shot-wide" : "shot";
    var inner;
    if (shot.ready && shot.src) {
      inner = '<img src="' + escapeHtml(shot.src) + '" alt="' + escapeHtml(shot.alt || shot.caption) + '" loading="lazy" decoding="async" data-fallback-label="' + escapeHtml(shot.caption) + '">';
    } else {
      inner =
        '<div class="media-placeholder">' +
          '<span class="media-placeholder-code">SCREEN</span>' +
          '<span class="media-placeholder-text">' + escapeHtml(shot.caption) + '</span>' +
        '</div>';
    }
    var zoomAttrs = shot.ready && shot.src && caseId !== undefined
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
    var inner;
    if (video.ready && video.src) {
      var posterAttr = video.poster ? ' poster="' + escapeHtml(video.poster) + '"' : "";
      inner =
        '<div class="video-frame">' +
          '<video playsinline preload="metadata"' + posterAttr + ' data-video-src="' + escapeHtml(video.src) + '"></video>' +
          '<button type="button" class="video-play" data-play-video aria-label="Воспроизвести видео-демо">' +
            '<span>Смотреть · ' + escapeHtml(video.duration || "демо") + '</span>' +
          '</button>' +
        '</div>';
    } else {
      inner =
        '<div class="video-frame">' +
          '<div class="media-placeholder">' +
            '<span class="media-placeholder-code">MP4 · ' + escapeHtml(video.duration || "демо") + '</span>' +
            '<span class="media-placeholder-text">' + escapeHtml(video.caption) + '</span>' +
          '</div>' +
        '</div>';
    }
    return (
      '<figure class="' + cls + '">' +
        inner +
        '<figcaption>' + escapeHtml(video.caption) + '</figcaption>' +
      '</figure>'
    );
  }

  function buildVideosHtml(media) {
    if (!media) return "";
    if (Array.isArray(media.videos) && media.videos.length) {
      return media.videos.map(buildVideoHtml).join("");
    }
    return media.video ? buildVideoHtml(media.video) : "";
  }

  function buildReadyMediaHtml(media, caseId) {
    if (!media) return "";
    var readyShots = (media.shots || []).filter(function (s) { return s && s.ready && s.src; });
    var readyVideos = [];
    if (Array.isArray(media.videos) && media.videos.length) {
      readyVideos = media.videos.filter(function (v) { return v && v.ready && v.src; });
    } else if (media.video && media.video.ready && media.video.src) {
      readyVideos = [media.video];
    }
    return (
      readyShots.map(function (s, idx) { return buildShotHtml(s, caseId, idx); }).join("") +
      readyVideos.map(buildVideoHtml).join("")
    );
  }

  function bindMediaEnhancements(container) {
    $$("img[data-fallback-label]", container).forEach(function (img) {
      img.addEventListener("error", function () {
        var fig = img.closest("figure");
        if (!fig) return;
        var gallery = fig.parentNode;
        fig.remove();
        if (gallery && !gallery.children.length) gallery.remove();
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
        video.controls = true;
        playBtn.hidden = true;
        video.play().catch(function () {});
        TG.haptic("light");
      });
    });
  }

  function formatCaseMeta(c) {
    if (c.cardMeta) return c.cardMeta;
    var t = CFG.calculator.types.filter(function (it) { return it.id === c.calcType; })[0];
    if (!t) return c.category || "";
    var key = state.currency === "BYN" ? "byn" : "rub";
    var sign = state.currency === "BYN" ? "BYN" : "₽";
    var step = state.currency === "BYN" ? 10 : 500;
    var lo = roundTo(t[key][0] * getPriceMultiplier(), step);
    return "от " + formatNumber(lo) + " " + sign + " · " + t.days[0] + "–" + t.days[1] + " дн.";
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

    var html = items.map(function (c) {
      var mediaHtml = buildReadyMediaHtml(c.media, c.case_id);
      var tagCls = c.live ? "tag tag-live" : "tag";
      var badgeText = c.shortStatus || c.statusLabel;

      var galleryBlock = mediaHtml
        ? '<div class="gallery" aria-label="Скриншоты и видео">' + mediaHtml + '</div>'
        : '';

      var noteBlock = !mediaHtml && c.personalNote
        ? '<p class="case-note">' + escapeHtml(c.personalNote) + '</p>'
        : '';

      var liveLinkHtml = c.liveUrl
        ? '<button type="button" class="case-link" data-live-url="' + escapeHtml(c.liveUrl) + '">Демо ↗</button>'
        : '';

      return (
        '<article class="case-card case-card-interactive" data-case-card="' + escapeHtml(c.case_id) + '" data-open-case="' + escapeHtml(c.case_id) + '">' +
          '<div class="case-head">' +
            '<span class="case-idx">№ ' + escapeHtml(c.num) + '</span>' +
            '<span>' + escapeHtml(c.category) + '</span>' +
            '<span class="' + tagCls + '">' + escapeHtml(badgeText) + '</span>' +
          '</div>' +
          '<div class="case-body">' +
            '<h2 class="case-title">' + escapeHtml(c.title) + '</h2>' +
            '<p class="case-sub">' + escapeHtml(c.subtitle) + '</p>' +
            galleryBlock +
            noteBlock +
            '<div class="case-foot">' +
              '<span class="case-meta">' + escapeHtml(formatCaseMeta(c)) + '</span>' +
              '<div class="case-foot-right">' +
                liveLinkHtml +
                '<span class="case-open-hint">Открыть →</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    listEl.innerHTML = html;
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

    var mediaHtml = buildReadyMediaHtml(c.media, c.case_id);
    var detailsHtml = (c.details || []).map(function (d) { return "<li>" + escapeHtml(d) + "</li>"; }).join("");
    var tagCls = c.live ? "tag tag-live" : "tag";
    var badgeText = c.shortStatus || c.statusLabel;

    var liveBtnHtml = c.liveUrl
      ? '<button type="button" class="btn btn-ghost" data-live-url="' + escapeHtml(c.liveUrl) + '">Открыть живое демо ↗</button>'
      : '';

    var galleryBlock = mediaHtml
      ? '<div class="gallery" aria-label="Скриншоты и видео">' + mediaHtml + '</div>'
      : '';

    var noteBlock = c.personalNote
      ? '<p class="author-note">' + escapeHtml(c.personalNote) + '</p>'
      : '';

    el.innerHTML =
      '<div class="detail-wrap">' +
        '<div class="back-bar">' +
          '<button type="button" class="back-btn" id="detailBackBtn">← К списку работ</button>' +
          '<span class="sec-kicker">Кейс № ' + escapeHtml(c.num) + '</span>' +
        '</div>' +
        '<article class="case-card">' +
          '<div class="case-head">' +
            '<span class="case-idx">№ ' + escapeHtml(c.num) + '</span>' +
            '<span>' + escapeHtml(c.category) + '</span>' +
            '<span class="' + tagCls + '">' + escapeHtml(badgeText) + '</span>' +
          '</div>' +
          '<div class="case-body">' +
            '<h2 class="case-title">' + escapeHtml(c.title) + '</h2>' +
            '<p class="case-sub">' + escapeHtml(c.subtitle) + '</p>' +
            galleryBlock +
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

  /* ---------- Калькулятор ---------- */
  function currentCalcType() {
    var types = CFG.calculator.types;
    return types.filter(function (t) { return t.id === state.calc.type; })[0] || types[0];
  }

  function createChip(item, group, pressed, disabled, noteOverride) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.setAttribute("data-" + group, item.id);
    btn.setAttribute("aria-pressed", String(!!pressed));
    if (disabled) btn.disabled = true;
    btn.textContent = item.label;
    var note = noteOverride || item.note;
    if (note) {
      var span = document.createElement("span");
      span.className = "chip-note";
      span.textContent = note;
      btn.appendChild(span);
    }
    return btn;
  }

  function getPriceMultiplier() {
    var m = Number(CFG.priceMultiplier);
    return isFinite(m) && m > 0 ? m : 1;
  }

  function computeEstimate() {
    var t = currentCalcType();
    var key = state.currency === "BYN" ? "byn" : "rub";
    var lo = t[key][0];
    var hi = t[key][1];
    var d0 = t.days[0];
    var d1 = t.days[1];
    var parts = [t.what];
    var modLabels = [];

    CFG.calculator.modules.forEach(function (m) {
      if (!state.calc.mods[m.id]) return;
      modLabels.push(m.label);
      if (m.mult) return;
      lo += m[key][0];
      hi += m[key][1];
      d0 += m.days[0];
      d1 += m.days[1];
      parts.push(m.what);
    });

    var mat = CFG.calculator.materials.filter(function (m) { return m.id === state.calc.mat; })[0] || CFG.calculator.materials[0];
    if (mat.byn) {
      lo += mat[key][0];
      hi += mat[key][1];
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

    var step = state.currency === "BYN" ? 10 : 500;
    lo = roundTo(lo, step);
    hi = roundTo(hi, step);

    return {
      typeId: t.id,
      projectType: t.label,
      currency: state.currency,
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

  function renderCalculator() {
    var t = currentCalcType();

    var tc = $("#typeChips");
    tc.innerHTML = "";
    CFG.calculator.types.forEach(function (it) {
      tc.appendChild(createChip(it, "type", it.id === state.calc.type, false));
    });

    var mc = $("#modChips");
    mc.innerHTML = "";
    CFG.calculator.modules.forEach(function (it) {
      var included = t.includes && t.includes.indexOf(it.id) > -1;
      var blocked = t.blocks && t.blocks.indexOf(it.id) > -1;
      if (included || blocked) delete state.calc.mods[it.id];
      mc.appendChild(createChip(it, "mod", !!state.calc.mods[it.id], included || blocked, included ? "входит" : null));
    });

    var xc = $("#matChips");
    xc.innerHTML = "";
    CFG.calculator.materials.forEach(function (it) {
      xc.appendChild(createChip(it, "mat", it.id === state.calc.mat, false));
    });

    var est = computeEstimate();
    var sign = est.currency === "BYN" ? "BYN" : "₽";
    $("#totalSum").innerHTML = formatNumber(est.priceMin) + "–" + formatNumber(est.priceMax) + "<small>" + sign + "</small>";
    $("#totalDays").textContent = (est.daysMin === est.daysMax ? est.daysMin : est.daysMin + "–" + est.daysMax) + " " + plural(est.daysMax, ["рабочий день", "рабочих дня", "рабочих дней"]);
    var summary = est.parts.join(", ");
    $("#totalList").innerHTML = "<b>Состав:</b> " + escapeHtml(summary.charAt(0).toUpperCase() + summary.slice(1)) + ".";
    syncCurrencyUI();
    if (state.tab === "calc" && !state.activeCaseId) {
      syncChromeButtons();
    }
  }

  function formatServicePrice(srv, currency) {
    var curKey = currency === "BYN" ? "byn" : "rub";
    var sign = currency === "BYN" ? "BYN" : "₽";
    var range = null;

    if (srv.fromCalcType) {
      var match = CFG.calculator.types.filter(function (t) { return t.id === srv.fromCalcType; })[0];
      if (match && Array.isArray(match[curKey])) {
        range = match[curKey];
      }
    }
    if (!range) {
      range = srv[curKey];
    }
    if (Array.isArray(range)) {
      var mult = getPriceMultiplier();
      var step = currency === "BYN" ? 10 : 500;
      var lo = roundTo(range[0] * mult, step);
      var hi = roundTo(range[1] * mult, step);
      return (srv.pricePrefix || "") + formatNumber(lo) + "–" + formatNumber(hi) + " " + sign + (srv.priceSuffix || "");
    }
    return String(range || "");
  }

  function renderPricingBanners() {
    var banner = CFG.pricingBanner;
    var targets = [$("#calcPricingBanner"), $("#servicesPricingBanner")];
    targets.forEach(function (el) {
      if (!el) return;
      if (!banner || !banner.enabled || !banner.text) {
        el.hidden = true;
        el.innerHTML = "";
        return;
      }
      el.hidden = false;
      el.innerHTML =
        (banner.badge ? '<span class="pricing-banner-badge">' + escapeHtml(banner.badge) + '</span>' : '') +
        '<p class="pricing-banner-text">' + escapeHtml(banner.text) + '</p>';
    });
  }

  /* ---------- Услуги ---------- */
  function renderServices() {
    var listEl = $("#serviceList");
    if (!listEl) return;

    listEl.innerHTML = CFG.services.map(function (srv) {
      var highlight = srv.audienceMatch && srv.audienceMatch === state.audience;
      var metaLabel = highlight ? "Для вашей ниши" : srv.badge;
      var priceText = formatServicePrice(srv, state.currency);
      var actionHtml = srv.calcType
        ? '<button type="button" class="service-row-action" data-srv-calc="' + escapeHtml(srv.calcType) + '">Посчитать в калькуляторе →</button>'
        : '<button type="button" class="service-row-action" data-srv-order>Обсудить в боте →</button>';

      return (
        '<article class="service-row' + (highlight ? ' is-highlighted' : '') + '">' +
          '<div class="service-row-top">' +
            '<h3 class="service-row-title">' + escapeHtml(srv.title) + '</h3>' +
            '<strong class="service-row-price">' + escapeHtml(priceText) + '</strong>' +
          '</div>' +
          '<div class="service-row-meta">' +
            '<span>' + escapeHtml(srv.days) + '</span>' +
            '<span>·</span>' +
            '<span' + (highlight ? ' class="is-match"' : '') + '>' + escapeHtml(metaLabel) + '</span>' +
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

    var boundEl = $("#boundariesList");
    if (boundEl) {
      boundEl.innerHTML = CFG.approach.notWorkingWith.map(function (b) {
        return "<li>" + escapeHtml(b) + "</li>";
      }).join("");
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

  function buildCalcStartParam(est) {
    var typeCodes = {
      "site-bot": "sb",
      "ai-bot": "ab",
      miniapp: "ma",
      landing: "ld",
      "ai-video": "av"
    };
    var modLetters = {
      ai: "a",
      crm: "c",
      pay: "p",
      urgent: "u"
    };
    var tc = typeCodes[est.typeId] || "sb";
    var cur = est.currency === "RUB" ? "R" : "B";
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
    var sign = est.currency === "BYN" ? "BYN" : "₽";
    var lines = [
      "Расчёт проекта:",
      "Задача: " + est.projectType,
      "Модули: " + (est.modules.length ? est.modules.join(", ") : "без доп. модулей"),
      "Материалы: " + est.materials,
      "Ориентир: " + formatNumber(est.priceMin) + "–" + formatNumber(est.priceMax) + " " + sign + " (" + est.daysMin + "–" + est.daysMax + " дн.)"
    ];
    if (est.note) lines.push("Детали: " + est.note);
    TG.sendPayload(payload, buildCalcStartParam(est), lines.join("\n"));
  }

  function submitAudit() {
    var linkInput = $("#auditLink");
    var goalInput = $("#auditGoal");
    var link = (linkInput && linkInput.value ? linkInput.value : "").trim();
    var goal = (goalInput && goalInput.value ? goalInput.value : "").trim();

    if (link.length < 3) {
      TG.haptic("light");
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
      box.hidden = true;
      return;
    }
    var item = state.lightbox.items[state.lightbox.idx];
    var total = state.lightbox.items.length;
    var img = $("#lightboxImg");
    if (img) {
      img.src = item.src;
      img.alt = item.alt || item.caption || "";
    }
    var counter = $("#lightboxCounter");
    if (counter) counter.textContent = (state.lightbox.idx + 1) + " / " + total;
    var cap = $("#lightboxCap");
    if (cap) cap.textContent = item.caption || "";
    var prev = $("#lightboxPrev");
    var next = $("#lightboxNext");
    if (prev) prev.hidden = total < 2;
    if (next) next.hidden = total < 2;
    box.hidden = false;
  }

  function openLightbox(caseId, idx) {
    var c = findCase(caseId);
    if (!c || !c.media || !c.media.shots) return;
    var readyShots = c.media.shots.filter(function (s) { return s && s.ready && s.src; });
    if (!readyShots.length) return;
    var safeIdx = Math.max(0, Math.min(Number(idx) || 0, readyShots.length - 1));
    state.lightbox.open = true;
    state.lightbox.items = readyShots;
    state.lightbox.idx = safeIdx;
    renderLightbox();
    TG.setBackButton({ visible: true, onClick: closeLightbox });
    TG.haptic("light");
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
    state.lightbox.open = false;
    state.lightbox.items = [];
    renderLightbox();
    syncChromeButtons();
    TG.haptic("light");
  }

  /* ---------- Переключение экранов ---------- */
  function openCaseDetail(caseId) {
    state.activeCaseId = caseId;
    state.returnTab = state.tab;
    renderView();
    window.scrollTo({ top: 0, behavior: "auto" });
    TG.haptic("light");
  }

  function closeCaseDetail() {
    state.activeCaseId = null;
    state.tab = state.returnTab || "works";
    renderView();
    TG.haptic("light");
  }

  function switchTab(tabId, opts) {
    state.activeCaseId = null;
    state.tab = tabId;
    if (!opts || !opts.keepCalcReturn) {
      state.calcReturn = null;
    }
    renderView();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function returnFromCalc() {
    var target = state.calcReturn;
    state.calcReturn = null;
    if (target && target.caseId) {
      state.activeCaseId = target.caseId;
      state.tab = "works";
    } else if (target && target.tab) {
      state.tab = target.tab;
    }
    renderView();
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
      var sign = est.currency === "BYN" ? "BYN" : "₽";
      TG.setMainButton({
        text: "Отправить расчёт · " + formatNumber(est.priceMin) + "–" + formatNumber(est.priceMax) + " " + sign,
        visible: true,
        onClick: submitCalculator
      });
    } else if (state.tab === "works" || state.tab === "services") {
      TG.setMainButton({
        text: "Рассчитать свой проект",
        visible: true,
        onClick: function () {
          TG.haptic("light");
          switchTab("calc");
        }
      });
    } else if (state.tab === "about") {
      TG.setMainButton({
        text: "Оформить заказ в боте",
        visible: true,
        onClick: openOrderDeepLink
      });
    }
  }

  function renderView() {
    $$("[data-tab]").forEach(function (btn) {
      var isSel = !state.activeCaseId && btn.getAttribute("data-tab") === state.tab;
      btn.setAttribute("aria-selected", String(isSel));
    });

    $("#panel-works").hidden = !!state.activeCaseId || state.tab !== "works";
    $("#panel-case").hidden = !state.activeCaseId;
    $("#panel-calc").hidden = !!state.activeCaseId || state.tab !== "calc";
    $("#panel-services").hidden = !!state.activeCaseId || state.tab !== "services";
    $("#panel-about").hidden = !!state.activeCaseId || state.tab !== "about";

    syncCurrencyUI();
    syncHeroAndAudience();
    syncShelvesUI();

    if (state.activeCaseId) {
      renderCaseDetail();
    } else if (state.tab === "works") {
      renderCases();
    } else if (state.tab === "calc") {
      renderCalculator();
    } else if (state.tab === "services") {
      renderServices();
    }

    syncChromeButtons();
  }

  /* ---------- События ---------- */
  function bindEvents() {
    $$("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        TG.haptic("select");
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    $$("[data-cur]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.currency = btn.getAttribute("data-cur");
        saveCurrency(state.currency);
        TG.haptic("select");
        syncCurrencyUI();
        if (state.tab === "works" && !state.activeCaseId) renderCases();
        if (state.tab === "calc") renderCalculator();
        if (state.tab === "services") renderServices();
      });
    });

    $$("[data-shelf]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.shelf = btn.getAttribute("data-shelf");
        TG.haptic("select");
        syncShelvesUI();
        renderCases();
      });
    });

    document.addEventListener("click", function (e) {
      var zoomEl = e.target.closest("[data-zoom-case]");
      if (zoomEl) {
        openLightbox(zoomEl.getAttribute("data-zoom-case"), zoomEl.getAttribute("data-zoom-idx"));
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

      var srvCalc = e.target.closest("[data-srv-calc]");
      if (srvCalc) {
        state.calc.type = srvCalc.getAttribute("data-srv-calc");
        state.calcReturn = { tab: "services" };
        TG.haptic("light");
        switchTab("calc", { keepCalcReturn: true });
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

    $("#calcNote").addEventListener("input", function (e) {
      state.calc.note = e.target.value;
    });

    var calcBackBtn = $("#calcBackBtn");
    if (calcBackBtn) calcBackBtn.addEventListener("click", returnFromCalc);
    $("#auditSubmitBtn").addEventListener("click", submitAudit);
    $("#aboutOrderBtn").addEventListener("click", openOrderDeepLink);
    $("#aboutShareBtn").addEventListener("click", TG.shareCard);
    $("#shareBtn").addEventListener("click", TG.shareCard);

    var lbClose = $("#lightboxClose");
    var lbPrev = $("#lightboxPrev");
    var lbNext = $("#lightboxNext");
    var lbStage = $("#lightboxStage");
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener("click", function () { stepLightbox(1); });
    if (lbStage) {
      lbStage.addEventListener("click", function (e) {
        if (e.target === lbStage) closeLightbox();
      });
      var touchX = null;
      lbStage.addEventListener("touchstart", function (e) {
        if (e.changedTouches && e.changedTouches[0]) touchX = e.changedTouches[0].clientX;
      }, { passive: true });
      lbStage.addEventListener("touchend", function (e) {
        if (touchX === null || !e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 40) stepLightbox(dx < 0 ? 1 : -1);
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
      if ((e.key === "Enter" || e.key === " ") && e.target && e.target.hasAttribute("data-zoom-case")) {
        e.preventDefault();
        openLightbox(e.target.getAttribute("data-zoom-case"), e.target.getAttribute("data-zoom-idx"));
      }
    });
  }

  function boot() {
    TG.init();
    parseInitialParams();
    renderPricingBanners();
    renderAbout();
    bindEvents();
    renderView();
  }

  boot();
})();
