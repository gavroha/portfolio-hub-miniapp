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

    heroTitle: "Сайты, боты и Mini Apps — спокойные и понятные",

    // Короткий блок «Обо мне» во вкладке «Подход»
    // Если захотите добавить портрет — положите файл (например, media/alexey.webp) и укажите путь в photo.
    aboutMe: {
      photo: "",
      status: "Открыт к новым проектам · 10:00–21:00 (Минск)",
      text: "Учусь на психолога и собираю сайты, ботов и мини-приложения в Telegram. Не люблю визуальный шум и навязчивые воронки — мне важно, чтобы вашим клиентам было спокойно и понятно. Работаю онлайн из Беларуси с проектами в РБ и РФ/СНГ."
    },

    // Общий коэффициент для всех цен в калькуляторе и услугах.
    // Чтобы поднять все цены на +20%, достаточно поменять 1.0 на 1.2
    priceMultiplier: 1.0,

    // Плашка стартовых условий (выключается сменой enabled: false)
    pricingBanner: {
      enabled: true,
      badge: "Стартовый прайс",
      text: "Первые 5 проектов веду по стартовому прайсу — в обмен попрошу честный отзыв после запуска."
    },

    // === 2. АУДИТОРИИ ===

    audiences: {
      business: {
        label: "Бизнесу и блогам",
        lead: "Без лишних кнопок и перегруза — от первого знакомства до заявки в Telegram или таблицу."
      },
      psy: {
        label: "Экспертам и психологам",
        lead: "Спокойные сайты и бережные боты записи для частной практики. Сам учусь на психолога — понимаю границы и этику ниши."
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
        shortStatus: "Демо",
        live: true,
        title: "Сайт и бот записи для психолога",
        subtitle: "Спокойный сайт частного специалиста и бот, который собирает заявку на первую встречу.",
        personalNote: "Сделал этот макет так, чтобы человеку было не страшно написать психологу в первый раз.",
        before: "Запись идёт в личке: люди теряются, не понимают стоимость и не знают, с чего начать диалог.",
        after: "На сайте сразу видны цены и ответы на частые вопросы. Бот спокойно спрашивает имя, контакт и удобное время — заявка приходит специалисту одним сообщением.",
        details: [
          "Удобно открывается с любого телефона и быстро загружается даже при слабой связи",
          "Запись через бота без давления, лишних шагов и навязчивых напоминаний",
          "Демо-сайт можно открыть и покликать прямо сейчас; сценарий бота показываю по запросу"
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
        category: "Mini App",
        statusLabel: "Готовый продукт",
        shortStatus: "Работает",
        live: false,
        title: "Мини-приложение «Аптечка»",
        subtitle: "5 коротких практик саморегуляции с таймерами прямо в Telegram — работает даже без интернета.",
        personalNote: "Собрал инструмент, которым хочется пользоваться в тревожный момент — открыл за секунду и дышишь.",
        before: "Когда человек накрыт стрессом, сложно искать текстовые заметки и отдельно включать секундомер.",
        after: "Приложение открывается за секунду в Telegram, ведёт по шагам с лёгкой вибрацией и не даёт экрану погаснуть.",
        details: [
          "Работает офлайн после первого открытия — удобно в дороге или при плохой сети",
          "Два языка (русский и белорусский) и переключение тем",
          "Бережные формулировки без медицинских обещаний и без сбора лишних данных"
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
        shortStatus: "Демо",
        live: false,
        title: "Финансовый трекер «Мой вклад»",
        subtitle: "Трекер накоплений в Telegram с графиком остатка и прогнозом ближайших выплат (условные данные).",
        personalNote: "Делал сначала для своего вклада, чтобы за пару секунд видеть будущие проценты; в витрине — только условные цифры.",
        before: "Чтобы прикинуть, как пополнение повлияет на проценты через полгода, приходилось открывать громоздкие таблицы.",
        after: "Компактный экран в Telegram сам строит график и показывает сумму следующей выплаты.",
        details: [
          "В витрине используются только обезличенные условные цифры",
          "Учёт пополнений, капитализации и быстрый прогноз по датам",
          "Данные хранятся прямо в облаке Telegram — не нужно оплачивать отдельный сервер"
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
        shortStatus: "Демо",
        live: false,
        title: "AI-консультант в Telegram",
        subtitle: "Отвечает клиентам 24/7 строго по вашему прайсу и передаёт готовые заявки в личку или таблицу.",
        personalNote: "Настраиваю так, чтобы нейросеть отвечала строго по вашему прайсу и не придумывала скидки от себя.",
        before: "Одни и те же вопросы про цены, сроки и формат работы отнимают часы переписки каждый день.",
        after: "Бот отвечает по вашим правилам и примерам, не выдумывает условия, а когда человек готов — собирает контакты и время.",
        details: [
          "Ответы опираются только на загруженную базу знаний и прайс",
          "Заявка сразу приходит вам в Telegram или записывается в Google Таблицу",
          "Подходит частным специалистам, студиям услуг и небольшим командам"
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
        category: "AI-видео",
        statusLabel: "Готовый конвейер",
        shortStatus: "Конвейер",
        live: false,
        title: "Серии вертикальных видео (Reels / Shorts)",
        subtitle: "Автоматическая сборка роликов 9:16: сценарий, живая озвучка, точные субтитры и ровный звук.",
        personalNote: "Собрал конвейер, чтобы выпускать серии роликов с ровным звуком и чистыми субтитрами без часов ручного монтажа.",
        before: "Ручной монтаж одного короткого видео с титрами, озвучкой и проверкой полей TikTok занимает полдня.",
        after: "На выходе — готовый ролик 1080×1920 со сменой сцен, субтитрами по словам и выровненным звуком.",
        details: [
          "Субтитры синхронизированы по каждому слову и не перекрываются кнопками TikTok и Reels",
          "Аккуратный баланс голоса и фонового звука",
          "Быстрая проверка всех сцен перед публикацией"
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
        category: "macOS",
        statusLabel: "Личный продукт",
        shortStatus: "Личный",
        live: false,
        title: "Утилита «Цветок» для macOS",
        subtitle: "Быстрая запись мыслей из строки меню Mac прямо в Obsidian — каждая заметка растит цветок.",
        personalNote: "Сделал для себя на Mac: открыл в один клик, записал мысль в Obsidian — и пошёл дальше.",
        before: "Чтобы сохранить короткую мысль за работой, приходилось открывать тяжёлый редактор и искать нужную заметку.",
        after: "Окно открывается одним нажатием из верхнего меню Mac и дописывает строку в нужный файл. Каждые 25 записей цветок расцветает.",
        details: [
          "Лёгкое приложение прямо в системе Mac — без лишней нагрузки на память",
          "Рисует 5 стадий роста цветка и собирает личную коллекцию",
          "Работает локально с вашими заметками в Obsidian"
        ],
        stack: ["Swift 6", "SwiftUI", "macOS", "Obsidian"],
        liveUrl: null,
        cardMeta: "Личный проект",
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
        category: "Интерактив",
        statusLabel: "Примеры формата",
        shortStatus: "Формат",
        live: false,
        title: "Веб-игры и камерные спецпроекты",
        subtitle: "Нестандартные страницы под событие или проект: мини-игры, квесты и интерактивные открытки.",
        personalNote: "Люблю камерные интерактивы, в которых хочется задержаться и потрогать детали.",
        before: "Обычные промо-страницы пролистывают за пару секунд и сразу закрывают.",
        after: "Человек вовлекается в маленькую историю: перетаскивает предметы, читает короткие реплики или собирает свой результат.",
        details: [
          "Открывается прямо в браузере или в Telegram, может работать даже без интернета",
          "Живые сцены, звук, анимация и сценарий под конкретную задачу",
          "Собираю вручную с нуля — не на шаблонных конструкторах"
        ],
        stack: ["JavaScript", "Canvas / SVG", "Web Audio", "HTML/CSS"],
        liveUrl: null,
        cardMeta: "Срок и цена по задаче",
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
        title: "Разбор, починка бота или сайта",
        desc: "Поправить сценарий в боте, наладить мобильную версию и приём заявок в Telegram.",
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
        desc: "Спокойный сайт с услугами, ценами и FAQ + бот, который аккуратно собирает заявку.",
        days: "4–7 дней",
        fromCalcType: "site-bot",
        calcType: "site-bot"
      },
      {
        id: "ai-bot",
        badge: "Бот с AI",
        title: "AI-консультант по вашей базе знаний",
        desc: "Отвечает клиентам 24/7 строго по вашим материалам и передаёт готовые заявки вам.",
        days: "4–7 дней",
        fromCalcType: "ai-bot",
        calcType: "ai-bot"
      },
      {
        id: "miniapp",
        badge: "Внутри Telegram",
        title: "Telegram Mini App под задачу",
        desc: "Витрина, калькулятор, запись или личный сервис внутри Telegram без лишних переходов.",
        days: "5–10 дней",
        fromCalcType: "miniapp",
        calcType: "miniapp"
      },
      {
        id: "ai-video",
        badge: "Контент",
        title: "Серия вертикальных видео",
        desc: "Ролики 9:16 для Reels и Shorts: озвучка, точные субтитры и проверка безопасных зон.",
        days: "3–5 дней",
        fromCalcType: "ai-video",
        calcType: "ai-video"
      },
      {
        id: "retainer",
        badge: "Поддержка",
        title: "Ежемесячное сопровождение",
        desc: "Слежу, чтобы всё стабильно работало, обновляю тексты, ответы AI и мелкие сценарии.",
        days: "Раз в месяц",
        byn: [200, 310],
        rub: [6000, 10000],
        priceSuffix: "/мес",
        calcType: null
      }
    ],

    // === 6. ПОДХОД И FAQ ===

    approach: {
      steps: [
        { num: "01", title: "Короткий разговор о задаче", text: "Смотрим, что уже есть, и договариваемся о цели без долгих созвонов. Сразу называю реальные сроки и вилку." },
        { num: "02", title: "Сценарий и структура", text: "Собираю логику экранов или шагов бота и проверяю, чтобы каждый текст честно совпадал с тем, как всё работает." },
        { num: "03", title: "Сборка и проверка с телефона", text: "Пишу код, проверяю вёрстку на узких экранах (320–390px) и тестирую открытие из Беларуси без VPN." },
        { num: "04", title: "Запуск и передача", text: "Выкладываю проект, показываю, как им управлять и обновлять тексты. При желании остаюсь на поддержке." }
      ],
      notWorkingWith: [
        "Спам-рассылки и парсинг личных чатов.",
        "Медицинские обещания («вылечу», «избавлю от...») и гарантии «×10 продаж».",
        "Накрутки, выдуманные отзывы и фейковые таймеры «осталось 2 места».",
        "Запуски без ясной цели — сначала помогаю сформулировать её в простом диалоге."
      ],
      faq: [
        { q: "Как устроена оплата?", a: "Обычно 50% предоплата после согласования задачи и 50% после приёмки. Работаю в BYN и RUB." },
        { q: "Что если у меня нет готовых текстов?", a: "Помогу собрать структуру, ответы на частые вопросы и живой текст без штампов." },
        { q: "Откроется ли всё в Беларуси без VPN?", a: "Да. Выбираю хостинг, который не блокируется провайдерами в РБ, и проверяю с телефона без прокси." },
        { q: "Можно ли начать с малого?", a: "Да — с бесплатного 5-минутного разбора или точечной доработки того, что уже есть." },
        { q: "Когда вы отвечаете?", a: "Каждый день с 10:00 до 21:00 по Минску." }
      ]
    }
  };
})();
