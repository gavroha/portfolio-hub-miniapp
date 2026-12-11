(function () {
  "use strict";

  /**
   * ЕДИНЫЙ ФАЙЛ НАСТРОЕК ВИТРИНЫ И ЦЕН.
   * Всё, что нужно менять со временем (цены, тексты, кейсы, картинки), собрано здесь.
   * Подробная шпаргалка — в файле portfolio-hub/HOW-TO-EDIT.md.
   */
  window.PORTFOLIO_CONFIG = {
    // === 1. КОНТАКТЫ И ОБЩИЕ НАСТРОЙКИ ===
    botUsername: "Gavroha_techprof_bot",
    ownerUsername: "gavroha",
    shareText: "Витрина работ Алексея: сайты, Telegram-боты, Mini Apps и AI-автоматизация.",

    // Общий коэффициент для всех цен в калькуляторе и услугах.
    // Чтобы поднять все цены на +20%, достаточно поменять 1.0 на 1.2
    priceMultiplier: 1.0,

    // Плашка стартовых условий (выключается сменой enabled: false)
    pricingBanner: {
      enabled: true,
      badge: "Стартовые условия",
      text: "Беру первые 5 коммерческих проектов на 35–40% ниже рынка — в обмен на честный отзыв и разрешение показать обезличенный кейс."
    },

    // === 2. АУДИТОРИИ ===

    audiences: {
      business: {
        label: "Бизнесу и блогам",
        lead: "Сайты, Telegram-боты, Mini Apps и AI-автоматизация — от первой заявки до интеграции с таблицами и оплатой."
      },
      psy: {
        label: "Экспертам и психологам",
        lead: "Спокойные сайты и аккуратные боты записи для частной практики. Сам учусь на психолога — понимаю границы и этику ниши."
      }
    },

    shelves: [
      { id: "business", label: "Для бизнеса" },
      { id: "video", label: "AI-видео" },
      { id: "special", label: "Спецпроекты" }
    ],

    // Зеркало CASE_ALIASES из portfolio-hub/bot/app/catalog.py
    caseAliases: {
      psyshop: "psyshop",
      anna: "psyshop",
      aptechka: "aptechka",
      "aptechka-mvp": "aptechka",
      aptechka_mvp: "aptechka",
      moy_vklad: "moy_vklad",
      "moy-vklad": "moy_vklad",
      ai_bot: "ai_bot",
      "ai-bot": "ai_bot",
      "case-1-ai-tg-bot": "ai_bot",
      ai_video: "ai_video",
      "ai-video": "ai_video",
      video: "ai_video",
      antigravityvideos: "ai_video",
      "antigravity-videos": "ai_video",
      cvetok: "cvetok",
      flower: "cvetok",
      sadmblsley: "cvetok",
      interactive: "interactive",
      "web-game": "interactive",
      web_game: "interactive"
    },

    // Все 7 case_id и statusLabel совпадают с portfolio-hub/bot/app/catalog.py
    cases: [
      {
        case_id: "psyshop",
        num: "01",
        shelf: "business",
        category: "Сайт + бот",
        statusLabel: "Демонстрационный проект",
        live: true,
        title: "Сайт и бот записи для психолога",
        subtitle: "Демонстрационный проект: сайт-визитка частного специалиста и Telegram-бот для сбора заявок на первую встречу.",
        before: "Запись через личные сообщения: вопросы теряются в переписке, человеку непонятно, с чего начать и сколько стоит сессия.",
        after: "Сайт с ценами и ответами на частые вопросы. Бот спрашивает имя, контакт и удобное время — заявка приходит специалисту одним сообщением.",
        details: [
          "Мобильная вёрстка 320–390px с быстрой загрузкой без тяжёлых фреймворков",
          "Сценарий записи в боте без навязчивых дожимов и шагов",
          "Единая константа ссылки на бота и проверка статуса работы через /healthz",
          "Демо-бот работает на бесплатном сервере: первый ответ после паузы может занять 30–50 секунд"
        ],
        stack: ["HTML/CSS/JS", "Python", "aiogram 3", "GitHub Pages", "Render"],
        liveUrl: "https://gavroha.github.io/anna-psy-demo/",
        calcType: "site-bot",
        media: {
          shots: [
            { src: "media/psyshop/01-hero.webp", caption: "01 · Первый экран", alt: "Первый экран сайта психолога и кнопка записи", ready: true },
            { src: "media/psyshop/02-services.webp", caption: "02 · Услуги и цены", alt: "Блок услуг, форматов работы и цен", ready: true },
            { src: "media/psyshop/03-booking.webp", caption: "03 · Запись в бота", alt: "Блок шагов записи и кнопка перехода в Telegram", ready: true }
          ],
          video: { src: "media/psy-bot-demo.mp4", poster: "media/psyshop/01-hero.webp", caption: "Видео · Заявка в боте", duration: "0:45", ready: false }
        }
      },
      {
        case_id: "aptechka",
        num: "02",
        shelf: "business",
        category: "Mini App + PWA",
        statusLabel: "Готовый продукт",
        live: false,
        title: "Telegram Mini App «Аптечка»",
        subtitle: "Офлайн-мини-приложение в Telegram с 5 техниками быстрой саморегуляции, таймерами, двумя языками (RU/BE) и ботом на Workers.",
        before: "В стрессовой ситуации сложно искать текстовые инструкции и засекать время по разным приложениям.",
        after: "Мини-приложение открывается за секунду внутри Telegram или как PWA без интернета: экран не гаснет (WakeLock), шаги подсказывает лёгкая вибрация.",
        details: [
          "Офлайн-режим (Service Worker), смена тем, два языка интерфейса",
          "Автоматические unit- и браузерные тесты (Vitest + Playwright)",
          "Автофильтр формулировок (lexiconGuard) без медицинских обещаний и хранение минимума данных"
        ],
        stack: ["TypeScript", "Vite", "PWA", "Cloudflare Workers", "Vitest", "Playwright"],
        liveUrl: null,
        calcType: "miniapp",
        media: {
          shots: [
            { src: "media/aptechka-01.webp", caption: "01 · Список практик", alt: "Главный экран Mini App с техниками саморегуляции", ready: false },
            { src: "media/aptechka-02.webp", caption: "02 · Таймер шага", alt: "Экран активного таймера и подсказки дыхания", ready: false }
          ],
          video: { src: "media/aptechka-demo.mp4", poster: "media/aptechka-poster.webp", caption: "Видео · Работа офлайн и таймера", duration: "0:45", vertical: true, ready: false }
        }
      },
      {
        case_id: "moy_vklad",
        num: "03",
        shelf: "business",
        category: "Mini App · финтех",
        statusLabel: "Демонстрационный проект",
        live: false,
        title: "Telegram Mini App «Мой вклад» [демо]",
        subtitle: "Обезличенный демонстрационный стенд финансового трекера в Telegram: график остатка, учёт пополнений, капитализаций и прогноз выплаты.",
        before: "Сложно быстро оценить, как меняются будущие проценты при пополнении вклада, не открывая громоздкие таблицы.",
        after: "Интерфейс внутри Telegram считает прогноз на основе графика операций и хранит данные в CloudStorage без платного бэкенда.",
        details: [
          "Строго обезличенные демо-цифры для витрины",
          "Облачное хранилище Telegram.WebApp.CloudStorage без собственной БД",
          "10+ модулей unit-тестов расчёта процентов (Vitest)"
        ],
        stack: ["React 18", "TypeScript", "Vite", "TG CloudStorage", "Vitest"],
        liveUrl: null,
        calcType: "miniapp",
        media: {
          shots: [
            { src: "media/moy-vklad-01.webp", caption: "01 · График остатка (демо)", alt: "Демонстрационный график динамики вклада", ready: false },
            { src: "media/moy-vklad-02.webp", caption: "02 · Прогноз выплаты (демо)", alt: "Демонстрационный расчёт ближайшей капитализации", ready: false }
          ],
          video: { src: "media/moy-vklad-demo.mp4", poster: "media/moy-vklad-poster.webp", caption: "Видео · Расчёт и график", duration: "0:35", vertical: true, ready: false }
        }
      },
      {
        case_id: "ai_bot",
        num: "04",
        shelf: "business",
        category: "AI-бот · Gemini",
        statusLabel: "Демонстрационный проект",
        live: false,
        title: "AI-бот консультант / продавец (Gemini API)",
        subtitle: "Бот в Telegram, который отвечает на частые вопросы по базе знаний компании 24/7, собирает контакты и передаёт заявку менеджеру.",
        before: "Типовые вопросы про цены, сроки и условия занимают часы переписки в ручном режиме.",
        after: "Бот отвечает строго по загруженным правилам и прайсу, не выдумывает условия, а при готовности к заказу собирает заявку.",
        details: [
          "Системные ограничения модели и ответы только по проверенной базе знаний",
          "Запись заявок и контактов с передачей владельцу или в Google Таблицу",
          "Подходит для экспертов, студий услуг и локального бизнеса"
        ],
        stack: ["Python", "aiogram 3", "Gemini API", "Google Sheets"],
        liveUrl: null,
        calcType: "ai-bot",
        media: {
          shots: [
            { src: "media/ai-bot-01.webp", caption: "01 · Ответ по прайсу", alt: "Пример диалога AI-консультанта по услугам", ready: false },
            { src: "media/ai-bot-02.webp", caption: "02 · Передача заявки", alt: "Карточка собранной заявки для менеджера", ready: false }
          ]
        }
      },
      {
        case_id: "ai_video",
        num: "05",
        shelf: "video",
        category: "AI-конвейер",
        statusLabel: "Готовый конвейер",
        live: false,
        title: "AI-конвейер вертикальных видео (Reels / Shorts)",
        subtitle: "Автоматизированная сборка роликов 1080×1920: от раскадровки и озвучки до точных динамичных субтитров и проверки безопасных зон.",
        before: "Ручной монтаж одного короткого ролика со шрифтами, озвучкой и проверкой полей TikTok занимает несколько часов.",
        after: "Единый пайплайн генерирует сцены на Remotion, синхронизирует каждое слово по таймингам Whisper и делает мастеринг звука.",
        details: [
          "Синхронизация субтитров по словам (Whisper) и безопасные зоны TikTok / Reels",
          "2-pass мастеринг громкости (-14 LUFS) и саунд-дизайн",
          "Автоматическая проверка качества (контакт-лист кадров перед публикацией)"
        ],
        stack: ["Remotion", "TypeScript", "Python", "Whisper", "FFmpeg"],
        liveUrl: null,
        calcType: "ai-video",
        media: {
          shots: [],
          videos: [
            { src: "media/ai_video/001-interest-on-anxiety-preview.mp4", poster: "media/ai_video/001-interest-on-anxiety-poster.jpg", caption: "Превью 01 · Тревога (720×1280)", duration: "0:18", vertical: true, ready: true },
            { src: "media/ai_video/004-the-silent-unsubscribe-preview.mp4", poster: "media/ai_video/004-the-silent-unsubscribe-poster.jpg", caption: "Превью 02 · Тихая отписка (720×1280)", duration: "0:18", vertical: true, ready: true }
          ]
        }
      },
      {
        case_id: "cvetok",
        num: "06",
        shelf: "special",
        category: "macOS · SwiftUI",
        statusLabel: "Личный продукт",
        live: false,
        title: "Нативное приложение «Цветок» для macOS",
        subtitle: "Лёгкая утилита в строке меню Mac: быстрая запись мыслей в Obsidian Vault, где каждая заметка растит цветок на экране.",
        before: "Чтобы зафиксировать короткую мысль во время работы, нужно открывать тяжёлый редактор и искать нужный файл.",
        after: "Окно открывается одним кликом из меню macOS и сразу дописывает строку в Inbox. Каждые 25 записей цветок расцветает.",
        details: [
          "Нативный код на Swift 6 и SwiftUI (MenuBarExtra) без Electron и лишней памяти",
          "Процедурная отрисовка 5 стадий роста и сохранение коллекции",
          "Прямая работа с локальным хранилищем Obsidian и автозапуск"
        ],
        stack: ["Swift 6", "SwiftUI", "macOS", "Obsidian"],
        liveUrl: null,
        calcType: "miniapp",
        media: {
          shots: [
            { src: "media/cvetok-01.webp", caption: "01 · Окно записи в меню", alt: "Интерфейс быстрой заметки в строке меню macOS", wide: true, ready: false },
            { src: "media/cvetok-02.webp", caption: "02 · Коллекция стадий", alt: "Экран коллекции выращенных цветов", wide: true, ready: false }
          ],
          video: { src: "media/cvetok-demo.mp4", poster: "media/cvetok-poster.webp", caption: "Видео · Запись с экрана Mac", duration: "0:25", ready: false }
        }
      },
      {
        case_id: "interactive",
        num: "07",
        shelf: "special",
        category: "Интерактив · Web",
        statusLabel: "Примеры формата",
        live: false,
        title: "Интерактивные веб-игры и спецпроекты",
        subtitle: "Нестандартные браузерные решения под задачу бренда или события: мини-игры, квесты, интерактивные открытки и офлайн-приложения.",
        before: "Обычные промо-страницы пролистывают за 5 секунд и закрывают без вовлечения.",
        after: "Пользователь проходит мини-сцену: перетаскивает элементы, общается с интерактивным персонажем или собирает свой результат.",
        details: [
          "Сборка в один лёгкий автономный HTML-файл или быстрый веб-модуль",
          "Механики drag-and-drop, кастомные Canvas/SVG-сцены, встроенный звук и субтитры",
          "Строго под конкретный сценарий — без шаблонных конструкторов"
        ],
        stack: ["JavaScript", "Canvas / SVG", "Web Audio", "HTML/CSS"],
        liveUrl: null,
        calcType: "miniapp",
        media: {
          shots: [
            { src: "media/interactive-01.webp", caption: "Формат · Интерактивная сцена", alt: "Обезличенный пример интерактивной браузерной сцены", wide: true, ready: false }
          ]
        }
      }
    ],

    // === 4. ЦЕНЫ В КАЛЬКУЛЯТОРЕ (единый источник цен; отсюда же берутся пакеты во вкладке «Услуги») ===
    calculator: {
      types: [
        { id: "site-bot", label: "Сайт + бот", byn: [220, 400], rub: [7000, 13500], days: [4, 7], what: "сайт-визитка и бот записи" },
        { id: "ai-bot", label: "AI-бот (Gemini)", byn: [490, 760], rub: [15000, 23000], days: [4, 7], what: "AI-бот в Telegram с базой знаний", includes: ["ai"] },
        { id: "miniapp", label: "Telegram Mini App", byn: [720, 1150], rub: [22000, 36000], days: [5, 10], what: "Mini App в Telegram и бот-проводник" },
        { id: "landing", label: "Лендинг", byn: [200, 340], rub: [6000, 10500], days: [2, 4], what: "лендинг с формой заявки в Telegram" },
        { id: "ai-video", label: "AI-видео", byn: [220, 400], rub: [7000, 12500], days: [3, 5], what: "серия вертикальных роликов (Reels / Shorts)", blocks: ["ai", "crm", "pay"] }
      ],
      modules: [
        { id: "ai", label: "AI по базе знаний", byn: [220, 350], rub: [7000, 10500], days: [2, 3], what: "ответы AI по вашей базе знаний" },
        { id: "crm", label: "Таблица / CRM", byn: [90, 180], rub: [3500, 6000], days: [1, 1], what: "запись заявок в Google Таблицу / CRM" },
        { id: "pay", label: "Приём оплат", byn: [100, 220], rub: [3500, 7000], days: [1, 2], what: "приём оплат и уведомления" },
        { id: "urgent", label: "Срочно", note: "×1,3", mult: 1.3, what: "срочный запуск" }
      ],
      materials: [
        { id: "ready", label: "Тексты и фото есть" },
        { id: "help", label: "Нужна помощь с текстами", byn: [70, 130], rub: [2500, 4500], days: [1, 2], what: "подготовка текстов и структуры" }
      ]
    },

    // === 5. КАРТОЧКИ ВО ВКЛАДКЕ «УСЛУГИ» ===
    // Где задан fromCalcType, вилка цены подтягивается автоматически из calculator.types выше.
    services: [
      {
        id: "entry",
        badge: "Входная задача",
        title: "Аудит, доработка бота или формы",
        desc: "Починка вебхуков, доработка веток в боте, правка мобильной вёрстки (320px+), подключение приёма заявок в Telegram.",
        days: "1–3 дня",
        byn: [90, 200],
        rub: [3000, 6500],
        pricePrefix: "от ",
        calcType: "landing"
      },
      {
        id: "psy-bundle",
        badge: "Для экспертов",
        audienceMatch: "psy",
        title: "Сайт + бот записи для психолога",
        desc: "Спокойный мобильный сайт с услугами, ценами и FAQ + Telegram-бот, который собирает имя, контакт и удобное время.",
        days: "4–7 дней",
        fromCalcType: "site-bot",
        calcType: "site-bot"
      },
      {
        id: "ai-bot",
        badge: "Основной формат",
        title: "AI-бот консультант на Gemini API",
        desc: "Ответы 24/7 по вашей базе знаний, квалификация запроса, запись на консультацию и передача карточки заявки владельцу.",
        days: "4–7 дней",
        fromCalcType: "ai-bot",
        calcType: "ai-bot"
      },
      {
        id: "miniapp",
        badge: "Основной формат",
        title: "Telegram Mini App под задачу",
        desc: "Витрина услуг, калькулятор сметы, личный кабинет или интерактивный сервис внутри Telegram с нативными кнопками и темой.",
        days: "5–10 дней",
        fromCalcType: "miniapp",
        calcType: "miniapp"
      },
      {
        id: "ai-video",
        badge: "Контент",
        title: "AI-производство вертикальных видео",
        desc: "Серия роликов 1080×1920 для Reels / Shorts / TikTok: сценарий, озвучка, синхронные субтитры и проверка безопасных зон.",
        days: "3–5 дней",
        fromCalcType: "ai-video",
        calcType: "ai-video"
      },
      {
        id: "retainer",
        badge: "Сопровождение",
        title: "Ежемесячная поддержка проекта",
        desc: "Мониторинг работы бота и сайта, обновление базы знаний AI, точечные правки текстов, кнопок и сценариев.",
        days: "Ежемесячно",
        byn: [200, 310],
        rub: [6000, 10000],
        priceSuffix: "/мес",
        calcType: null
      }
    ],

    // === 6. ПОДХОД И FAQ ===

    approach: {
      steps: [
        { num: "01", title: "Короткий разбор задачи", text: "Смотрим, что уже есть, и фиксируем цель без лишних созвонов. На этом этапе оцениваю реальные сроки и вилку стоимости." },
        { num: "02", title: "Прототип и структура", text: "Собираю понятный сценарий (экраны сайта или шаги бота) и проверяю, чтобы текст совпадал с реальным поведением системы." },
        { num: "03", title: "Разработка и тесты", text: "Пишу код, проверяю мобильную вёрстку на 320–390px, тестирую сценарии бота и доступность сайта в Беларуси с телефона." },
        { num: "04", title: "Запуск и передача", text: "Выкладываю на надёжный хостинг, показываю, как пользоваться и при необходимости беру проект на спокойное сопровождение." }
      ],
      notWorkingWith: [
        "Рассылки спама и автоматический парсинг личных чатов.",
        "Медицинские обещания в духе «вылечу» или гарантии «×10 продаж».",
        "Серые схемы, накрутки, фейковые отзывы и вводящие в заблуждение таймеры.",
        "Проекты без понимания базовой цели — сначала помогаю сформулировать её в простом разговоре."
      ],
      faq: [
        { q: "Как устроена оплата?", a: "Стандартный порядок: 50% предоплата после согласования объёма и 50% после приёмки готовой работы. Для расчётов доступны BYN (Беларусь) и RUB (РФ/СНГ)." },
        { q: "Что если у меня нет готовых текстов?", a: "Помогу структурировать ответы на вопросы клиентов, услуги и сценарий бота на понятном языке, без канцелярита и шаблонов." },
        { q: "Откроется ли сайт и Mini App в Беларуси без VPN?", a: "Да. Учитываю блокировки провайдеров в РБ при выборе хостинга (например, использую GitHub Pages вместо заблокированных доменов) и проверяю с телефона в РБ." },
        { q: "Можно ли начать с небольшой задачи?", a: "Да, можно начать с 5-минутного мини-разбора или точечной доработки существующего бота/сайта." },
        { q: "Как быстро вы отвечаете?", a: "Обычно в течение рабочего дня с 10:00 до 21:00 по Минску (UTC+3)." }
      ]
    }
  };
})();
