export const copy = {
  about: ['About', 'Про мене'],
  services: ['Services', 'Послуги'],
  works: ['Works', 'Проєкти'],
  contact: ['Contact', 'Контакти'],
  scroll: ['Scroll to explore', 'Гортайте вниз'],
  skip: ['Skip experience', 'До портфоліо'],
  effects: ['Motion', 'Анімація'],
  quality: ['Quality', 'Якість'],
  simple: ['Static background', 'Статичне тло'],
  live: ['3D background', 'Увімкнути 3D'],
  web: ['Web Developer', 'Веброзробник'],
  creative: ['Creative Developer', 'Креативний розробник'],
  auto: ['Automation Specialist', 'Фахівець з автоматизації'],
  bioLabel: ['About me　 /　 Ukraine', 'Про мене　 /　 Україна'],
  bioTitle: ['I’m Oleksandr.', 'Я Олександр.'],
  bio: [
    'I’m a computer science student in Ukraine. I build web applications and automate the work behind them, from appointment requests to customer support.',
    'Я вивчаю комп’ютерні науки в Україні. Створюю вебзастосунки й автоматизую робочі процеси, від запису на послуги до підтримки клієнтів.',
  ],
  approach: [
    'I start by tracing a real task from the first click to the database. My tools include Next.js, ASP.NET Core, PostgreSQL and n8n.',
    'Спершу простежую шлях конкретного завдання від першого кліку до бази даних. Працюю з Next.js, ASP.NET Core, PostgreSQL та n8n.',
  ],
  selected: ['Selected works', 'Вибрані проєкти'],
  open: ['View case', 'Докладніше'],
  end: ["Let's build something<br>worth remembering.", 'Створімо разом те,<br>що запам’ятається.'],
  email: ['Email me', 'Написати'],
  back: ['All projects', 'Усі проєкти'],
  demo: ['Live demo', 'Відкрити демо'],
  shore: ['The shore', 'Берег'],
  center: ['The center', 'Центр озера'],
  task: ['Challenge', 'Завдання'],
  solution: ['Approach', 'Рішення'],
  result: ['Outcome', 'Результат'],
  zoom: ['Click image to zoom', 'Натисніть, щоб збільшити'],
  index: ['Portfolio index', 'Зміст портфоліо'],
}
export const services = [
  [
    ['Web Development', 'Веброзробка'],
    [
      'I design responsive websites around the questions visitors need answered. Clear navigation, keyboard access and fast loading come first.',
      'Створюю адаптивні сайти, де відвідувачі швидко знаходять відповіді. Дбаю про навігацію, доступність із клавіатури та швидке завантаження.',
    ],
    'HTML · CSS · JavaScript',
  ],
  [
    ['Landing Pages', 'Лендинги'],
    [
      'I turn a single offer into a focused page, from the first headline to a booking form or inquiry.',
      'Перетворюю пропозицію на сторінку з чітким маршрутом від першого заголовка до форми запису або заявки.',
    ],
    'React · Next.js · CSS',
  ],
  [
    ['Full Stack Applications', 'Вебзастосунки'],
    [
      'I build the customer interface, server logic and admin tools together so your team can manage the service after launch.',
      'Розробляю клієнтську частину, серверну логіку й панель керування, щоб ваша команда могла самостійно працювати із сервісом.',
    ],
    'TypeScript · Prisma · PostgreSQL',
  ],
  [
    ['Business Automation', 'Автоматизація бізнесу'],
    [
      'I connect forms, messages and databases. A workflow can qualify a lead, route a ticket or draft a summary for review.',
      'Поєдную форми, повідомлення й бази даних. Сценарій може оцінити заявку, спрямувати звернення чи підготувати резюме для перевірки.',
    ],
    'n8n · OpenAI · Telegram',
  ],
  [
    ['API Integration', 'Інтеграція API'],
    [
      'I connect tools through APIs and webhooks, map the data each side needs and plan for failed requests.',
      'З’єдную сервіси через API та вебхуки, узгоджую формати даних і передбачаю обробку невдалих запитів.',
    ],
    'REST · Webhooks · ASP.NET Core',
  ],
  [
    ['Software Testing', 'Тестування ПЗ'],
    [
      'I check critical user journeys, reproduce edge cases and write regression tests for the rules that matter most.',
      'Перевіряю ключові сценарії, відтворюю граничні випадки й пишу регресійні тести для основних правил системи.',
    ],
    'Unit tests · Integration tests · API',
  ],
]
export const projects = [
  {
    title: 'MNAU Attendance',
    images: ['mnau.jpg'],
    tech: 'Next.js · TypeScript · Prisma · PostgreSQL',
    text: [
      [
        'A university needs a consistent way to record attendance across classes.',
        'Університету потрібен єдиний спосіб вести облік відвідування занять.',
      ],
      [
        'I connected the web interface to a relational database through Prisma and separated the schedule, class register and reporting views.',
        'Я з’єднав вебінтерфейс із реляційною базою через Prisma та розділив розклад, журнал занять і статистику.',
      ],
      [
        'The application supports attendance marking and statistics. This preview shows only the sign-in screen, rendered without student records.',
        'Застосунок підтримує облік відвідувань і статистику. Тут показано лише сторінку входу, відтворену без даних студентів.',
      ],
    ],
  },
  {
    title: 'Beauty Booking',
    images: ['beauty.jpg'],
    tech: 'Next.js · TypeScript · PostgreSQL · Prisma',
    url: 'https://beauty-booking-site.vercel.app/',
    text: [
      [
        'Salon clients need to compare prices, choose a specialist and request a visit.',
        'Клієнтам салону потрібно порівняти ціни, обрати майстра й записатися на візит.',
      ],
      [
        'I built a service catalog and appointment flow backed by the same database as the admin dashboard.',
        'Створив каталог послуг і форму запису, що працюють зі спільною базою панелі адміністратора.',
      ],
      [
        'The live site accepts appointment requests. Staff can manage statuses, services and portfolio entries.',
        'На сайті можна залишити заявку. Адміністратори керують статусами, послугами та роботами в портфоліо.',
      ],
    ],
  },
  {
    title: 'Opacity',
    images: ['hub.webp', 'hub2.webp'],
    tech: 'Rust · Windows · Win32',
    text: [
      [
        'Manage desktop appearance across Windows applications from one place.',
        'Керувати оформленням різних застосунків Windows з одного місця.',
      ],
      [
        'I combined the hub, theme editor and monitor in one process, with individual profiles and a live preview.',
        'Я об’єднав центр керування, редактор тем і монітор в одному процесі з окремими профілями та попереднім переглядом.',
      ],
      [
        'The local alpha lets users preview a style and apply it to a selected application. The gallery shows two stages of the hub design.',
        'Локальна альфа дозволяє переглянути стиль і застосувати його до обраної програми. У галереї два етапи дизайну панелі.',
      ],
    ],
  },
  {
    title: 'Opacity Music',
    images: ['music1.webp', 'music3.webp', 'music6.webp'],
    tech: 'Concept · Rust · Windows',
    text: [
      [
        'Explore how a desktop music player can move between focused listening and a full library.',
        'Дослідити, як у настільному плеєрі поєднати режим прослуховування й повну медіатеку.',
      ],
      [
        'I prototyped a record-inspired player, library views and compact controls using test data.',
        'На тестових даних створив прототип плеєра з платівкою, медіатекою й компактними елементами керування.',
      ],
      [
        'These are rendered prototype screens. The concept is still in development.',
        'Це знімки екранів прототипу. Концепт ще в розробці.',
      ],
    ],
  },
  {
    title: 'Astra Skyrim',
    images: ['astra2.webp', 'astra1.webp'],
    tech: 'Technical case · Mod Organizer 2 · SKSE · ENB',
    text: [
      [
        'How can a complex Skyrim setup be tested without putting an existing playthrough at risk?',
        'Як перевірити складну збірку Skyrim без ризику для поточного проходження?',
      ],
      [
        'I isolated test profiles and kept plugin order, mod files and native libraries together in versioned snapshots.',
        'Я ізолював тестові профілі та зберігав порядок плагінів, файли модів і бібліотеки в окремих версіях збірки.',
      ],
      [
        'The tested profile loaded and reloaded with Precision active. Screenshots show the configured game. The original game and third-party mods belong to their creators.',
        'Тестовий профіль пройшов запуск і повторне завантаження з активним Precision. Знімки показують налаштовану гру. Гра й сторонні моди належать їхнім авторам.',
      ],
    ],
  },
]
