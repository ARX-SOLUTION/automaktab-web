/** One question of the owner: who answers it today, how, and what the program's window is called. */
export interface QuestionCopy {
  topic: string;
  ask: string;
  who: string;
  reply: string;
  window: string;
  note: string;
}

export interface StageView {
  muted: string;
  rest: string;
  text: string;
  /** Said to screen readers instead of the drawing. */
  spoken?: string;
}

/** A record the visitor saves, and the four places it lands: [label, before, after]. */
export interface FlowRecord {
  tab: string;
  kind: string;
  name: string;
  what: string;
  action: string;
  rows: Array<[string, string, string]>;
}

export interface LandingContent {
  meta: {
    title: string;
    description: string;
  };
  header: {
    logoText: string;
    logoDomain: string;
    nav: {
      capabilities: string;
      pricing: string;
      faq: string;
    };
    login: string;
    demo: string;
    /** Visible label for the header CTA on very narrow screens; the full label stays its accessible name. */
    demoShort: string;
  };
  hero: {
    /** The headline is read as one sentence; the middle part is set in grey. */
    titleStart: string;
    titleMuted: string;
    titleEnd: string;
    /** Starts with the brand name, which the page sets in bold. */
    description: string;
    tiles: { payment: string; joined: string; category: string; million: string };
    report: { sender: string; day: string; title: string; revenue: string; joined: string };
  };
  /** Numbers, branches and names the home page scenes share. */
  records: {
    currency: string;
    decimal: "," | ".";
    branches: [string, string, string];
    /** Spelling of a person's name where it differs from the Uzbek Latin one. */
    names: Record<string, string>;
  };
  questions: {
    title: string;
    railLabel: string;
    asking: string;
    seeing: string;
    debt: QuestionCopy & {
      /** Word for "people" by plural form, for the headline that counts down. */
      people: { one: string; few: string; many: string };
      allPaid: string;
      paidButton: string;
      debtors: Array<{ name: string; branch: 0 | 1 | 2; amount: number }>;
    };
    car: QuestionCopy & {
      answer: string;
      car: string;
      from: { name: string; action: string };
      to: { name: string; action: string };
      rows: Array<[string, string]>;
    };
    fuel: QuestionCopy & { answer: string; period: string; receipts: Array<{ car: string; detail: string; amount: number }> };
    repair: QuestionCopy & { answer: string; car: string; rows: Array<[string, string]> };
    driving: QuestionCopy & {
      answer: string;
      student: string;
      category: string;
      hours: string;
      quota: string;
      caption: string;
      sessions: Array<{ time: string; detail: string; state: string }>;
    };
    ads: QuestionCopy & {
      answer: string;
      source: string;
      period: string;
      stages: Array<{ name: string; count: number }>;
      call: { name: string; late: string; button: string; done: string };
    };
    audit: QuestionCopy & {
      answer: string;
      period: string;
      changes: Array<{ time: string; what: string; who: string; before?: string; after: string }>;
    };
    end: { title: string; accent: string; more: string };
  };
  stage: {
    label: string;
    views: [StageView, StageView, StageView];
    summary: { title: string; branches: string; payments: string };
    received: { million: string; rest: string };
    tabsLabel: string;
    records: FlowRecord[];
  };
  scenes: {
    sampleLabel: string;
    currency: string;
    director: {
      title: string;
      period: string;
      revenue: string;
      debt: string;
      branches: string[];
      branchCaption: string;
    };
    registrar: {
      title: string;
      students: string;
      group: string;
      schedule: string;
      lesson: string;
    };
    teacher: {
      title: string;
      lesson: string;
      marked: string;
      statuses: string[];
    };
    leads: {
      title: string;
      stages: string[];
      ownerLabel: string;
      sourceLabel: string;
      sourceValue: string;
      followupLabel: string;
      followupValue: string;
      conversionLabel: string;
    };
    fleet: {
      title: string;
      statuses: string[];
      instructorLabel: string;
      maintenanceLabel: string;
      maintenanceValue: string;
      insuranceLabel: string;
      fuelLabel: string;
    };
    education: {
      title: string;
      theory: string;
      practice: string;
      days: string[];
      testTitle: string;
      questionLabel: string;
      timeLabel: string;
      thresholdLabel: string;
      groupLabel: string;
      internalNote: string;
    };
    accountant: {
      title: string;
      expenses: string;
      categories: string[];
      paid: string;
      remaining: string;
    };
    driving: {
      title: string;
      quota: string;
      completed: string;
      remaining: string;
      sessions: string[];
      instructorNote: string;
      confirmed: string;
      pending: string;
    };
  };
  morningReport: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    botTitle: string;
    botSub: string;
    timeLabel: string;
    headerTitle: string;
    dateLabel: string;
    revenueLabel: string;
    revenueCollectedLabel: string;
    newStudentsLabel: string;
    branchLabel: string;
    totalLabel: string;
    currency: string;
    numberLocale: string;
    branches: [{ name: string; revenue: number; students: number }, { name: string; revenue: number; students: number }, { name: string; revenue: number; students: number }];
    sampleCaption: string;
    bullets: string[];
    ctaButton: string;
    trialNote: string;
  };
  pricing: {
    titleMuted: string;
    title: string;
    demoStep: { label: string; value: string; note: string; login: string };
    trialStep: { label: string; value: string; note: string };
    vows: Array<{ lead: string; text: string }>;
    demoCard: {
      label: string;
      badgeLogin: string;
      badgeOneClick: string;
      price: string;
      description: string;
    };
    trialCard: {
      label: string;
      badge: string;
      description: string;
    };
    form: {
      fields: {
        name: { label: string; error: string };
        phone: { label: string; placeholder: string; error: string };
        school: { label: string; error: string };
        consent: { label: string; error: string };
      };
      submit: string;
      submitting: string;
      success: {
        title: string;
        message: string;
        demoCta: string;
        resetButton: string;
      };
      validationRejected: string;
      networkError: string;
    };
  };
  faq: {
    titleMuted: string;
    title: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
  };
  footer: {
    tagline: string;
    links: Array<{ label: string; href: string }>;
    languages: Array<{ code: string; label: string; active: boolean }>;
    copyright: string;
  };
}

export const contentUz: LandingContent = {
  meta: {
    title: "Avtomaktab boshqaruv tizimi | automaktab.uz",
    description:
      "O‘quvchilar, to‘lovlar, qarzdorlik, dars jadvali va davomatni bir joyda boshqaring. Filiallar holatini ko‘ring va demoni ochib sinang.",
  },
  header: {
    logoText: "automaktab",
    logoDomain: ".uz",
    nav: {
      capabilities: "Imkoniyatlar",
      pricing: "Sinab ko‘rish",
      faq: "Savollar",
    },
    login: "Kirish",
    demo: "Demoni ko‘rish",
    demoShort: "Demo",
  },
  hero: {
    titleStart: "Butun",
    titleMuted: "avtomaktab",
    titleEnd: "kaftingizda",
    description:
      "automaktab.uz avtomaktab egasi uchun dastur. Kim to‘lamagani, mashina kimdaligi va reklamadan kim kelgani telefoningizda ko‘rinib turadi.",
    tiles: { payment: "To‘lov", joined: "Yangi", category: "B toifa", million: "mln" },
    report: { sender: "bot", day: "Bugun", title: "Kechagi hisobot", revenue: "Tushum", joined: "Yangi o‘quvchilar" },
  },
  records: {
    currency: "so‘m",
    decimal: ",",
    branches: ["Chilonzor", "Yunusobod", "Sergeli"],
    names: {},
  },
  questions: {
    title: "Egasi so‘raydigan savollar va ularning javobi",
    railLabel: "Savollar",
    asking: "Hozir so‘raysiz",
    seeing: "automaktab.uz’da ko‘rasiz",
    debt: {
      topic: "To‘lov",
      ask: "Kim hali to‘lamagan?",
      who: "Operator Aziza, 2 soatdan keyin",
      reply: "Daftar ofisda qolibdi.",
      window: "To‘lov",
      note: "To‘lovni yozsangiz, qarz o‘zi kamayadi.",
      people: { one: "kishi", few: "kishi", many: "kishi" },
      allPaid: "Hamma to‘lagan.",
      paidButton: "To‘ladi",
      debtors: [
        { name: "Otabek Nazarov", branch: 1, amount: 1300000 },
        { name: "Sardor Aliyev", branch: 0, amount: 1150000 },
        { name: "Davron Yusupov", branch: 2, amount: 1050000 },
        { name: "Nilufar Qosimova", branch: 0, amount: 1000000 },
        { name: "Zarina Abdullayeva", branch: 2, amount: 900000 },
      ],
    },
    car: {
      topic: "Mashina",
      ask: "Sergelidagi Cobalt kimda?",
      who: "Menejer Nodira, 40 daqiqadan keyin",
      reply: "Kecha Anvarda edi.",
      window: "Mashinalar",
      answer: "Boburda. 08:40 dan beri.",
      note: "Kim topshirdi, kim oldi, vaqti bilan yozilgan.",
      car: "Cobalt, 01 A 101 AA",
      from: { name: "Anvar", action: "topshirdi" },
      to: { name: "Bobur", action: "bugun 08:40 da oldi" },
      rows: [
        ["Yozilgan dars", "10:00, o‘quvchi Jasur"],
        ["Probegi", "48 210 km"],
      ],
    },
    fuel: {
      topic: "Yoqilg‘i",
      ask: "Zapravkaga qancha ketdi?",
      who: "Instruktor Sherzod, kechqurun",
      reply: "Chekini topolmayapman.",
      window: "Yoqilg‘i",
      answer: "Kecha 835 000 so‘m.",
      note: "Chekni tasdiqlasangiz, xarajatga o‘zi qo‘shiladi.",
      period: "Kecha, 4 ta chek",
      receipts: [
        { car: "Cobalt", detail: "20 litr benzin, Anvar quydi", amount: 250000 },
        { car: "Gentra", detail: "22 litr benzin, Bobur quydi", amount: 275000 },
        { car: "Nexia 3", detail: "24 m³ metan, Sherzod quydi", amount: 110000 },
        { car: "Lacetti", detail: "16 litr benzin, Anvar quydi", amount: 200000 },
      ],
    },
    repair: {
      topic: "Ta’mir",
      ask: "Spark nega turibdi?",
      who: "Menejer Nodira, tushdan keyin",
      reply: "Ustaga qo‘ng‘iroq qilib ko‘ray.",
      window: "Ta’mir",
      answer: "Ta’mirda. Tormozi almashyapti.",
      note: "Tuzalmaguncha unga haydash darsi yozilmaydi.",
      car: "Spark, 01 A 104 AA",
      rows: [
        ["Ta’mir boshlangan", "Dushanba, 09:30"],
        ["Nima qilinyapti", "Tormoz kolodkasi"],
        ["Ta’mir tugagan", "Hali yo‘q"],
        ["Haydash darsi", "Yozib bo‘lmaydi"],
      ],
    },
    driving: {
      topic: "Haydash",
      ask: "Jasur necha soat haydadi?",
      who: "Menejer Nodira, 1 soatdan keyin",
      reply: "Instruktordan so‘rayman.",
      window: "Haydash",
      answer: "11,5 soat. Yana 8,5 qoldi.",
      note: "Instruktor yozadi, menejer tasdiqlaydi.",
      student: "Jasur Karimov",
      category: "B toifa",
      hours: "11,5",
      quota: "/ 20 soat",
      caption: "Faqat tasdiqlangan soat hisoblanadi",
      sessions: [
        { time: "Bugun, 10:00", detail: "1,5 soat, Bobur yozdi", state: "Tasdiq kutyapti" },
        { time: "Dushanba, 10:00", detail: "1,5 soat, Bobur yozdi", state: "Tasdiqlandi" },
      ],
    },
    ads: {
      topic: "Reklama",
      ask: "Reklamadan necha kishi keldi?",
      who: "Operator Aziza, ertasiga",
      reply: "Yozganlar ko‘p edi.",
      window: "Mijozlar",
      answer: "23\u00A0kishi. 7\u00A0tasi o‘quvchi bo‘ldi.",
      note: "Qolgan 16 kishi qaysi bosqichda, ko‘rinib turadi.",
      source: "Instagram’dan kelganlar",
      period: "Shu oy",
      stages: [
        { name: "Yangi", count: 4 },
        { name: "Bog‘lanildi", count: 6 },
        { name: "Sinov darsi", count: 3 },
        { name: "Shartnoma", count: 3 },
        { name: "O‘quvchi bo‘ldi", count: 7 },
      ],
      call: { name: "Rustam", late: "Qo‘ng‘iroq 1 kun kechikdi", button: "Qo‘ng‘iroq qildim", done: "Qo‘ng‘iroq qilindi" },
    },
    audit: {
      topic: "Nazorat",
      ask: "To‘lovni kim o‘zgartirdi?",
      who: "Operator Aziza, 3 soatdan keyin",
      reply: "Men emas.",
      window: "O‘zgarishlar",
      answer: "Nodira. Bugun 10:42 da.",
      note: "Eski summa ham, yangisi ham saqlanadi.",
      period: "Bugun",
      changes: [
        { time: "10:42", what: "To‘lov, I. Qodirov", who: "Nodira o‘zgartirdi", before: "1 500 000", after: "1 050 000" },
        { time: "09:48", what: "To‘lov, J. Karimov", who: "Aziza yozdi", after: "1 750 000" },
        { time: "09:12", what: "Telefon, B. Rahimov", who: "Aziza o‘zgartirdi", before: "…45 67", after: "…45 76" },
      ],
    },
    end: {
      title: "Hamma javob",
      accent: "bitta joyda.",
      more: "Davomat, haftalik jadval, maktab testlari va xarajatlar ham shu yerda.",
    },
  },
  stage: {
    label: "Bitta yozuv",
    views: [
      { muted: "Bir marta yozasiz.", rest: "Qolgani o‘zi yangilanadi.", text: "Qarz, tushum va hisobot shu yozuvdan hisoblanadi." },
      {
        muted: "Kecha qancha tushdi?",
        rest: "",
        text: "Hisobotni bir marta yoqasiz. Har tong 8 da Telegram’ga keladi.",
        spoken: "Kechagi tushum: 14 800 000 so‘m, 10 ta to‘lov.",
      },
      {
        muted: "Qaysi filial oldinda?",
        rest: "Chilonzor.",
        text: "Filiallar tushumini yonma-yon ko‘rasiz.",
        spoken: "Chilonzor 7 200 000 so‘m, Yunusobod 4 600 000 so‘m, Sergeli 3 000 000 so‘m.",
      },
    ],
    summary: { title: "Filiallar, kecha", branches: "3 filial", payments: "ta to‘lov" },
    received: { million: "mln", rest: "so‘m tushdi" },
    tabsLabel: "Nima yoziladi",
    records: [
      {
        tab: "To‘lov",
        kind: "To‘lov, Chilonzor",
        name: "Dilnoza Ergasheva",
        what: "750 000 so‘m, naqd",
        action: "Saqlash",
        rows: [
          ["Dilnozaning qarzi", "750 000", "0"],
          ["Chilonzor tushumi", "6 450 000", "7 200 000"],
          ["Tonggi hisobot", "14 050 000", "14 800 000"],
          ["Kim yozdi", "", "Aziza, 17:30"],
        ],
      },
      {
        tab: "O‘quvchi",
        kind: "Yangi o‘quvchi, Sergeli",
        name: "Kamola Rasulova",
        what: "B toifa, 3 500 000 so‘m",
        action: "Saqlash",
        rows: [
          ["S-09 guruhi", "15 kishi", "16 kishi"],
          ["Sergeli o‘quvchilari", "41 kishi", "42 kishi"],
          ["Tonggi hisobot", "7 ta yangi", "8 ta yangi"],
          ["Kim yozdi", "", "Nodira, 11:20"],
        ],
      },
      {
        tab: "Yoqilg‘i",
        kind: "Yoqilg‘i cheki, Sergeli",
        name: "Cobalt, 01 A 101 AA",
        what: "20 litr, 250 000 so‘m",
        action: "Tasdiqlash",
        rows: [
          ["Cobaltga shu oy quyildi", "3 marta", "4 marta"],
          ["Xarajatlar", "32 250 000", "32 500 000"],
          ["Zapravkaga qarz", "1 800 000", "2 050 000"],
          ["Kim yozdi", "", "Anvar, 12:10"],
        ],
      },
      {
        tab: "Haydash",
        kind: "Haydash darsi, Sergeli",
        name: "Jasur, ertaga 10:00",
        what: "Bobur bilan, Cobaltda",
        action: "Saqlash",
        rows: [
          ["Jasur, ertaga", "Darsi yo‘q", "10:00 da dars"],
          ["Cobalt, ertaga 10:00", "Bo‘sh", "Band"],
          ["Bobur, ertaga 10:00", "Bo‘sh", "Band"],
          ["Kim yozdi", "", "Nodira, 14:05"],
        ],
      },
    ],
  },
  scenes: {
    sampleLabel: "Namuna",
    currency: "so‘m",
    director: {
      title: "Maktab moliyasi",
      period: "Namuna · 1–30 sentabr",
      revenue: "Tushum",
      debt: "O‘quvchilar qarzdorligi",
      branches: ["Filial A", "Filial B", "Filial C"],
      branchCaption: "Uch filialning bir davrdagi tushumi.",
    },
    registrar: {
      title: "O‘quvchilar va darslar",
      students: "O‘quvchilar ro‘yxati",
      group: "Guruh",
      schedule: "Dars vaqti",
      lesson: "Nazariya · Yo‘l harakati qoidalari",
    },
    teacher: {
      title: "Guruh davomati",
      lesson: "Nazariya darsi",
      marked: "o‘quvchi belgilangan",
      statuses: ["Keldi", "Keldi", "Kechikdi", "Kelmadi"],
    },
    leads: {
      title: "Murojaatdan qabulgacha",
      stages: [
        "Yangi murojaat",
        "Bog‘lanildi",
        "Uchrashuv",
        "Qabul qilindi"
      ],
      ownerLabel: "Mas’ul",
      sourceLabel: "Manba",
      sourceValue: "Instagram",
      followupLabel: "Keyingi aloqa",
      followupValue: "Bugun · 15:30",
      conversionLabel: "O‘quvchi kartasini ochish"
    },
    fleet: {
      title: "Mashinalar holati",
      statuses: [
        "Mashg‘ulotga tayyor",
        "Texnik xizmatda"
      ],
      instructorLabel: "Instruktor",
      maintenanceLabel: "Keyingi texnik xizmat",
      maintenanceValue: "12.10 · Moy almashtirish",
      insuranceLabel: "Sug‘urta · 01.12 gacha",
      fuelLabel: "Yoqilg‘i · 42 litr"
    },
    education: {
      title: "Darslar va ichki testlar",
      theory: "Nazariya",
      practice: "Amaliy haydash",
      days: [
        "Dushanba",
        "Chorshanba"
      ],
      testTitle: "YHQ · Ichki test",
      questionLabel: "Savollar",
      timeLabel: "Daqiqa",
      thresholdLabel: "O‘tish bali",
      groupLabel: "Guruh",
      internalNote: "Maktab ichki testi. Davlat imtihoni emas."
    },
    accountant: {
      title: "Xarajat va to‘lov",
      expenses: "Jami xarajat",
      categories: ["Yoqilg‘i", "Ta’mir"],
      paid: "To‘langan",
      remaining: "To‘lanmagan",
    },
    driving: {
      title: "Haydash mashg‘ulotlari · Saidova F.",
      quota: "/ 1200 daqiqa",
      completed: "O‘tilgan: 600 daq",
      remaining: "Qolgan: 600 daq",
      sessions: ["Mashg‘ulot · 90 daq", "Mashg‘ulot · 60 daq"],
      instructorNote: "Instruktor qaydi",
      confirmed: "Tasdiqlandi",
      pending: "Tasdiq kutilmoqda",
    },
  },
  morningReport: {
    eyebrow: "Telegram’da kunlik hisobot",
    title: "Kecha qancha tushum bo‘ldi? ",
    titleAccent: "Ertalab Telegram’da ko‘ring.",
    botTitle: "automaktab.uz",
    botSub: "Hisobot namunasi · ma’lumotlar to‘qima",
    timeLabel: "08:00",
    headerTitle: "Kechagi kun hisoboti",
    dateLabel: "Namuna",
    revenueLabel: "Kun natijasi",
    revenueCollectedLabel: "Tushum",
    newStudentsLabel: "Yangi o‘quvchilar",
    branchLabel: "Filial",
    totalLabel: "Jami · 3 filial",
    currency: "so‘m",
    numberLocale: "uz-UZ",
    branches: [
      { name: "Chilonzor", revenue: 7200000, students: 4 },
      { name: "Yunusobod", revenue: 4600000, students: 3 },
      { name: "Sergeli", revenue: 3000000, students: 1 },
    ],
    sampleCaption: "Namuna. Hozir faqat jami tushum va yangi o‘quvchilar soni yuboriladi.",
    bullets: ["Rahbarga maktab bo‘yicha jami", "Menejerga o‘z filiali bo‘yicha", "Har kuni 08:00, Toshkent vaqti"],
    ctaButton: "Sinov so‘rash",
    trialNote: "Telegram’ni ulang va hisobotni yoqing",
  },
  pricing: {
    titleMuted: "Sotib olishdan oldin",
    title: "sinab ko‘ring.",
    demoStep: {
      label: "Avval",
      value: "Demo",
      note: "Telefonda ham ochiladi. Hech narsa yuklamaysiz.",
      login: "Kirish uchun parol kerak. Raqamingizni qoldiring, aytamiz.",
    },
    trialStep: {
      label: "Keyin",
      value: "14 kun",
      note: "O‘z o‘quvchilaringiz bilan ishlab ko‘rasiz. Shartlarini yozma kelishamiz.",
    },
    vows: [
      { lead: "Ro‘yxatni birga ko‘chiramiz.", text: "Kurs narxi va to‘langan pulni kiritasiz, qarzni dastur hisoblaydi." },
      { lead: "Ro‘yxatlar o‘zingizda qoladi.", text: "O‘quvchilar va to‘lovlarni Excel’ga yuklab olasiz." },
      { lead: "Hammasi yozma.", text: "Narx va shartlarni boshlashdan oldin olasiz." },
    ],
    demoCard: {
      label: "Namuna maktab",
      badgeLogin: "parolini ariza orqali olasiz",
      badgeOneClick: "bir bosishda",
      price: "0 so‘m",
      description: "Rahbar paneli, to‘lovlar va darslarni namuna ma’lumotlarda tekshiring.",
    },
    trialCard: {
      label: "Maktabingiz uchun sinov",
      badge: "Yozma taklif",
      description: "14 kun, o‘z ma’lumotlaringiz bilan. Shartlar yozma; davom etishni o‘zingiz hal qilasiz.",
    },
    form: {
      fields: {
        name: { label: "Ismingiz", error: "Ismingizni yozing." },
        phone: { label: "Telefoningiz", placeholder: "+998 90 123 45 67", error: "Telefon raqamini to‘liq yozing: +998 90 123 45 67." },
        school: { label: "Avtomaktab nomi", error: "Avtomaktab nomini yozing." },
        consent: {
          label: "Ma’lumotlarimni saqlab, menga qo‘ng‘iroq qilishingizga roziman.",
          error: "Qo‘ng‘iroq qilishimiz uchun rozilik bering.",
        },
      },
      submit: "Menga qo‘ng‘iroq qiling",
      submitting: "Yuborilmoqda…",
      success: {
        title: "Raqamingizni oldik.",
        message: "O‘zimiz qo‘ng‘iroq qilamiz.",
        demoCta: "Demoni ko‘rish",
        resetButton: "Yana so‘rov yuborish",
      },
      validationRejected: "Ma’lumotlar tekshiruvdan o‘tmadi. Ularni to‘g‘rilab, qayta yuboring.",
      networkError: "So‘rov qabul qilinganini tasdiqlay olmadik. Ma’lumotlaringiz shu yerda qoladi. Qayta yuborsangiz, takroriy so‘rov kelishi mumkin.",
    },
  },
  faq: {
    titleMuted: "Ko‘p beriladigan",
    title: "savollar",
    items: [
      {
        question: "Narxi qancha?",
        answer: "Filiallar va o‘quvchilar soniga bog‘liq. Boshlashdan oldin yozma beramiz.",
      },
      {
        question: "Xodimlarim eplay oladimi?",
        answer: "Har kim faqat o‘z ishini ko‘radi. O‘qituvchi davomatni belgilaydi, operator to‘lovni yozadi.",
      },
      {
        question: "Excel yetmaydimi?",
        answer:
          "Bitta guruh bo‘lsa, yetadi. Filial, instruktor va mashina ko‘paysa, har kimda alohida fayl paydo bo‘ladi.",
      },
      {
        question: "Xodim yozishni unutsa-chi?",
        answer:
          "Yozilmagan to‘lovning qarzi ochiq turadi. Davomati belgilanmagan dars va qo‘ng‘irog‘i kechikkan mijoz ham alohida ko‘rinadi.",
      },
      {
        question: "Daftar va Excel’dan qanday o‘tamiz?",
        answer:
          "Ism, telefon va kurs turini fayldan birga ko‘chiramiz. Guruh, narx va to‘langan pul keyin kiritiladi. Eski to‘lovlar tarixi ko‘chmaydi.",
      },
      {
        question: "Dastur qarzni undirib beradimi?",
        answer: "Yo‘q. Kim, qancha qarzligini ko‘rsatadi. Pulni o‘zingiz olasiz.",
      },
      {
        question: "Mashinani GPS’da ko‘rsa bo‘ladimi?",
        answer: "Hozir yo‘q. Mashina kimda ekani va qaysi darsga yozilgani ko‘rinadi.",
      },
      {
        question: "Demo bilan 14 kunlik sinovning farqi nima?",
        answer: "Demoda o‘ylab topilgan maktabni ko‘rasiz. Sinovda o‘z maktabingiz bilan 14 kun ishlaysiz.",
      },
    ],
  },
  footer: {
    tagline: "avtomaktab boshqaruv tizimi",
    links: [
      { label: "Imkoniyatlar", href: "#yol" },
      { label: "Sinab ko‘rish", href: "#tariflar" },
      { label: "Savollar", href: "#savollar" },
      { label: "Yangilanishlar", href: "/changelog" },
      { label: "Kirish", href: "https://app.automaktab.uz/login" },
    ],
    languages: [
      { code: "uz", label: "UZ", active: true },
      { code: "ru", label: "RU", active: false },
      { code: "en", label: "EN", active: false },
    ],
    copyright: "© 2026 automaktab.uz. Barcha huquqlar himoyalangan.",
  },
};
