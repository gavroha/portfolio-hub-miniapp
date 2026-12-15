(function () {
  "use strict";

  var MAX_PAYLOAD_BYTES = 4096;
  var tg = window.Telegram && window.Telegram.WebApp;
  var inTG = !!(tg && tg.platform && tg.platform !== "unknown");
  var root = document.documentElement;

  var currentMainClick = null;
  var currentBackClick = null;
  var mainClickBound = false;
  var backClickBound = false;
  var toastTimer = null;

  function getQueryParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name) || "";
    } catch (e) {
      return "";
    }
  }

  function getBotUsername() {
    var override = getQueryParam("bot").trim().replace(/^@+/, "");
    if (override) return override;
    var cfg = window.PORTFOLIO_CONFIG || {};
    return (cfg.botUsername || "").trim().replace(/^@+/, "");
  }

  function showToast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 3200);
  }

  function haptic(kind) {
    if (!inTG || !tg.HapticFeedback) return;
    try {
      if (kind === "select") tg.HapticFeedback.selectionChanged();
      else if (kind === "success") tg.HapticFeedback.notificationOccurred("success");
      else tg.HapticFeedback.impactOccurred("light");
    } catch (e) {}
  }

  function isDarkHex(hex) {
    if (!hex || typeof hex !== "string") return null;
    var clean = hex.replace("#", "").trim();
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    var r = parseInt(clean.slice(0, 2), 16);
    var g = parseInt(clean.slice(2, 4), 16);
    var b = parseInt(clean.slice(4, 6), 16);
    var luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luma < 128;
  }

  function detectInitialTheme() {
    if (inTG) {
      if (tg.colorScheme === "dark" || tg.colorScheme === "light") {
        return tg.colorScheme;
      }
      if (tg.themeParams && tg.themeParams.bg_color) {
        var dark = isDarkHex(tg.themeParams.bg_color);
        if (dark !== null) return dark ? "dark" : "light";
      }
    }
    try {
      var saved = localStorage.getItem("portfolio-theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function cssVar(name) {
    return getComputedStyle(root).getPropertyValue(name).trim();
  }

  function applyTheme(theme, persist) {
    var normalized = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", normalized);

    var themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      var label = normalized === "dark" ? "Включить светлую тему" : "Включить тёмную тему";
      themeBtn.title = label;
      themeBtn.setAttribute("aria-label", label);
    }

    var bg = cssVar("--bg") || (normalized === "dark" ? "#0B0B0A" : "#F1F1EE");
    var accent = cssVar("--accent") || (normalized === "dark" ? "#F2F2EE" : "#0B0B0A");
    var accentInk = cssVar("--accent-ink") || (normalized === "dark" ? "#0B0B0A" : "#FFFFFF");

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", bg);

    if (inTG) {
      try {
        if (tg.setHeaderColor) tg.setHeaderColor(bg);
        if (tg.setBackgroundColor) tg.setBackgroundColor(bg);
        if (tg.setBottomBarColor) tg.setBottomBarColor(bg);
      } catch (e) {}
      try {
        if (tg.MainButton && tg.MainButton.setParams) {
          tg.MainButton.setParams({ color: accent, text_color: accentInk });
        }
      } catch (e) {}
    }

    if (persist && !inTG) {
      try {
        localStorage.setItem("portfolio-theme", normalized);
      } catch (e) {}
    }
  }

  function setMainButton(opts) {
    var text = (opts && opts.text) || "Отправить Алексею";
    var visible = opts && opts.visible !== undefined ? !!opts.visible : true;
    currentMainClick = (opts && opts.onClick) || null;

    var mbWrap = document.getElementById("mbWrap");
    var mbBtn = document.getElementById("mbBtn");
    if (mbBtn) mbBtn.textContent = text;
    if (mbWrap) mbWrap.hidden = !visible || inTG;

    if (inTG && tg.MainButton) {
      try {
        if (!mainClickBound) {
          tg.MainButton.onClick(function () {
            if (typeof currentMainClick === "function") currentMainClick();
          });
          mainClickBound = true;
        }
        tg.MainButton.setText(text);
        if (visible) tg.MainButton.show();
        else tg.MainButton.hide();
      } catch (e) {}
    }
  }

  function setBackButton(opts) {
    var visible = !!(opts && opts.visible);
    currentBackClick = (opts && opts.onClick) || null;

    if (inTG && tg.BackButton) {
      try {
        if (!backClickBound) {
          tg.BackButton.onClick(function () {
            if (typeof currentBackClick === "function") currentBackClick();
          });
          backClickBound = true;
        }
        if (visible) tg.BackButton.show();
        else tg.BackButton.hide();
      } catch (e) {}
    }
  }

  /**
   * Telegram.WebApp.sendData() работает только при запуске Mini App
   * из KeyboardButton (ReplyKeyboardMarkup). Когда Mini App открыт через
   * InlineKeyboardButton или прямую ссылку t.me/bot/app (появляется query_id / chat_type),
   * Telegram игнорирует sendData() — в этом случае используем deep-link в бота.
   */
  function canUseSendData() {
    if (!inTG || typeof tg.sendData !== "function") return false;
    var hasQueryId = !!(tg.initDataUnsafe && tg.initDataUnsafe.query_id);
    if (hasQueryId) return false;
    if (getQueryParam("mode") === "kb") return true;
    var hasChatType = !!(tg.initDataUnsafe && tg.initDataUnsafe.chat_type);
    return !hasChatType;
  }

  function buildDeepLink(startParam) {
    var bot = getBotUsername();
    if (!bot) return "";
    var cleanStart = String(startParam || "").trim();
    if (!cleanStart) return "https://t.me/" + bot;
    return "https://t.me/" + bot + "?start=" + encodeURIComponent(cleanStart);
  }

  function utf8ByteLength(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str).length;
    }
    return unescape(encodeURIComponent(str)).length;
  }

  function serializePayloadSafe(payload) {
    var copy = {};
    for (var k in payload) {
      if (Object.prototype.hasOwnProperty.call(payload, k)) {
        copy[k] = payload[k];
      }
    }
    var json = JSON.stringify(copy);
    if (utf8ByteLength(json) <= MAX_PAYLOAD_BYTES) return json;

    if (typeof copy.note === "string" && copy.note.length > 0) {
      copy.note = copy.note.slice(0, 120);
      json = JSON.stringify(copy);
    }
    if (utf8ByteLength(json) > MAX_PAYLOAD_BYTES && typeof copy.goal === "string") {
      copy.goal = copy.goal.slice(0, 120);
      json = JSON.stringify(copy);
    }
    if (utf8ByteLength(json) > MAX_PAYLOAD_BYTES) {
      delete copy.note;
      delete copy.goal;
      json = JSON.stringify(copy);
    }
    return json;
  }

  function copyToClipboard(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
  }

  function openTelegramLink(url) {
    if (!url) return;
    if (inTG && typeof tg.openTelegramLink === "function") {
      try {
        tg.openTelegramLink(url);
        return;
      } catch (e) {}
    }
    window.open(url, "_blank", "noopener");
  }

  function openExternal(url) {
    if (!url) return;
    haptic("light");
    if (inTG && typeof tg.openLink === "function") {
      try {
        tg.openLink(url);
        return;
      } catch (e) {}
    }
    window.open(url, "_blank", "noopener");
  }

  function sendPayload(payload, fallbackStartParam, fallbackSummary) {
    var json = serializePayloadSafe(payload);

    if (canUseSendData()) {
      try {
        haptic("success");
        tg.sendData(json);
        return { mode: "sendData", json: json };
      } catch (e) {}
    }

    if (fallbackSummary) {
      copyToClipboard(fallbackSummary);
    }

    var link = buildDeepLink(fallbackStartParam || "order");
    if (link) {
      haptic("success");
      showToast("Открываю бота. Текст заявки скопирован на случай, если захотите вставить.");
      openTelegramLink(link);
      return { mode: "deeplink", url: link, json: json };
    }

    haptic("light");
    showToast("Ссылка на бота ещё не указана в js/config.js (botUsername). Текст заявки скопирован.");
    return { mode: "unconfigured", json: json };
  }

  function shareCard() {
    haptic("light");
    var cfg = window.PORTFOLIO_CONFIG || {};
    var bot = getBotUsername();
    var shareUrl = bot ? "https://t.me/" + bot : window.location.href.split("#")[0];
    var shareText = cfg.shareText || "Витрина работ Алексея";

    if (inTG) {
      var tgShare = "https://t.me/share/url?url=" + encodeURIComponent(shareUrl) + "&text=" + encodeURIComponent(shareText);
      openTelegramLink(tgShare);
      return;
    }

    if (navigator.share) {
      navigator.share({ title: "Алексей — портфолио", text: shareText, url: shareUrl }).catch(function () {});
      return;
    }

    copyToClipboard(shareUrl);
    showToast("Ссылка на визитку скопирована.");
  }

  function syncViewportHeight() {
    if (!inTG) return;
    try {
      var h = Number(tg.viewportStableHeight);
      if (isFinite(h) && h > 200) {
        root.style.setProperty("--tg-viewport-stable-height", Math.round(h) + "px");
      }
    } catch (e) {}
  }

  function init() {
    if (inTG) {
      root.classList.add("in-tg");
      try {
        tg.ready();
        tg.expand();
        if (typeof tg.disableVerticalSwipes === "function") {
          tg.disableVerticalSwipes();
        }
      } catch (e) {}
      syncViewportHeight();
      if (typeof tg.onEvent === "function") {
        tg.onEvent("themeChanged", function () {
          applyTheme(detectInitialTheme(), false);
        });
        tg.onEvent("viewportChanged", syncViewportHeight);
      }
    }

    var mbBtn = document.getElementById("mbBtn");
    if (mbBtn) {
      mbBtn.addEventListener("click", function () {
        if (typeof currentMainClick === "function") currentMainClick();
      });
    }

    var themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next, true);
        haptic("select");
      });
    }

    applyTheme(detectInitialTheme(), false);
  }

  window.TGBridge = {
    init: init,
    inTG: function () { return inTG; },
    haptic: haptic,
    showToast: showToast,
    applyTheme: applyTheme,
    setMainButton: setMainButton,
    setBackButton: setBackButton,
    canUseSendData: canUseSendData,
    buildDeepLink: buildDeepLink,
    serializePayloadSafe: serializePayloadSafe,
    sendPayload: sendPayload,
    openExternal: openExternal,
    openTelegramLink: openTelegramLink,
    shareCard: shareCard,
    getQueryParam: getQueryParam
  };
})();
