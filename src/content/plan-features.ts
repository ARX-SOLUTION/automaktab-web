import type { SeoPageId } from "@/config/seo-pages";
import type { Locale } from "@/i18n/config";

/** `page` links the line to the page that explains it. */
type Feature = { name: string; note?: string; page?: SeoPageId };

type PlanFeatures = {
  included: { title: string; groups: Array<{ name: string; items: Feature[] }> };
  extras: {
    title: string;
    /** Invented figures; the questions are the ones the CRM itself suggests. */
    ai: {
      name: string;
      title: string;
      note: string;
      sample: string;
      chat: Array<{ question: string; answer: string }>;
    };
    items: Feature[];
  };
};

/** What every plan includes. Only what the CRM does today. */
export const PLAN_FEATURES: Record<Locale, PlanFeatures> = {
  uz: {
    included: {
      title: "Har tarifda bor",
      groups: [
        {
          name: "Pul",
          items: [
            { name: "To‘lov va qarz", page: "payments" },
            { name: "Xarajatlar", page: "expenses" },
            { name: "Avtopark va yoqilg‘i", page: "fleet" },
          ],
        },
        {
          name: "O‘qish",
          items: [
            { name: "Guruh va dars jadvali", page: "schedule" },
            { name: "Davomat", page: "attendance" },
            { name: "Amaliy haydash daqiqalari", page: "driving" },
          ],
        },
        {
          name: "Boshqaruv",
          items: [
            { name: "Murojaat va qabul", page: "leads" },
            { name: "Filiallarni solishtirish", page: "branches" },
            { name: "Xodimlar uchun ruxsatlar" },
          ],
        },
      ],
    },
    extras: {
      title: "Qo‘shimcha imkoniyatlar ham narx ichida",
      ai: {
        name: "Dastyor AI",
        title: "Maktabingiz haqida so‘rang, AI javob beradi",
        note: "Raqamlarni o‘ylab topmaydi, bazangizdan oladi.",
        sample: "Namuna",
        chat: [
          {
            question: "Jami qarzdorlik qancha?",
            answer: "Faol o‘quvchilarning qarzi 63 400 000 so‘m. Qarzdorlar 42 ta.",
          },
          {
            question: "Bu oy lidlar soni qanday o‘zgardi?",
            answer: "Bu oy 64 ta, o‘tgan oy 51 ta edi. 7 tasiga hali xodim biriktirilmagan, avval shulardan boshlang.",
          },
          {
            question: "Davomatni tahlil qilib, tavsiya ber",
            answer: "271 ta «keldi», 27 ta «kelmadi», 14 ta «kechikdi». Kelmaganlarga shu hafta qo‘ng‘iroq qiling.",
          },
        ],
      },
      items: [
        { name: "Telegram hisoboti", note: "Har kuni 08:00 da kechagi tushum va yangi o‘quvchilar.", page: "telegram" },
        { name: "O‘quvchi kabineti", note: "Dars jadvali, davomat va mashq testlari telefonda." },
        { name: "Ichki test", note: "Testni o‘zingiz tuzasiz, guruhga berasiz, natijani ko‘rasiz." },
      ],
    },
  },
  ru: {
    included: {
      title: "Есть в каждом тарифе",
      groups: [
        {
          name: "Деньги",
          items: [
            { name: "Оплаты и долги", page: "payments" },
            { name: "Расходы", page: "expenses" },
            { name: "Автопарк и топливо", page: "fleet" },
          ],
        },
        {
          name: "Обучение",
          items: [
            { name: "Группы и расписание", page: "schedule" },
            { name: "Посещаемость", page: "attendance" },
            { name: "Минуты практического вождения", page: "driving" },
          ],
        },
        {
          name: "Управление",
          items: [
            { name: "Заявки и зачисление", page: "leads" },
            { name: "Сравнение филиалов", page: "branches" },
            { name: "Права для сотрудников" },
          ],
        },
      ],
    },
    extras: {
      title: "Дополнительные возможности тоже входят в цену",
      ai: {
        name: "Dastyor AI",
        title: "Спросите о своей школе, ИИ ответит",
        note: "Цифры не придумывает, а берёт из вашей базы.",
        sample: "Пример",
        chat: [
          {
            question: "Каков общий долг?",
            answer: "Долг активных учеников 63 400 000 сум. Должников 42.",
          },
          {
            question: "Как изменилось число лидов в этом месяце?",
            answer: "В этом месяце 64, в прошлом было 51. У 7 ещё нет ответственного, начните с них.",
          },
          {
            question: "Проанализируй посещаемость и дай совет",
            answer: "Отметок «был» 271, «не был» 27, «опоздал» 14. Позвоните пропустившим на этой неделе.",
          },
        ],
      },
      items: [
        { name: "Отчёт в Telegram", note: "Каждый день в 08:00: вчерашняя выручка и новые ученики.", page: "telegram" },
        { name: "Кабинет ученика", note: "Расписание, посещаемость и тренировочные тесты в телефоне." },
        { name: "Внутренний тест", note: "Сами составляете тест, даёте группе и видите результат." },
      ],
    },
  },
  en: {
    included: {
      title: "In every plan",
      groups: [
        {
          name: "Money",
          items: [
            { name: "Payments and debt", page: "payments" },
            { name: "Expenses", page: "expenses" },
            { name: "Fleet and fuel", page: "fleet" },
          ],
        },
        {
          name: "Teaching",
          items: [
            { name: "Groups and schedule", page: "schedule" },
            { name: "Attendance", page: "attendance" },
            { name: "Practical driving minutes", page: "driving" },
          ],
        },
        {
          name: "Management",
          items: [
            { name: "Leads and enrolment", page: "leads" },
            { name: "Branch comparison", page: "branches" },
            { name: "Staff permissions" },
          ],
        },
      ],
    },
    extras: {
      title: "The extras are in the price too",
      ai: {
        name: "Dastyor AI",
        title: "Ask about your school and AI answers",
        note: "It takes the figures from your records and never makes them up.",
        sample: "Sample",
        chat: [
          {
            question: "How much debt is outstanding?",
            answer: "Active students owe 63,400,000 UZS. There are 42 debtors.",
          },
          {
            question: "How has lead volume changed this month?",
            answer: "64 this month, 51 last month. 7 have no staff member yet, so start with those.",
          },
          {
            question: "Review attendance and suggest improvements",
            answer: "271 present, 27 absent, 14 late. Call the students who missed a lesson this week.",
          },
        ],
      },
      items: [
        { name: "Telegram report", note: "Every day at 08:00: yesterday’s revenue and new students.", page: "telegram" },
        { name: "Student account", note: "Schedule, attendance and practice tests on the phone." },
        { name: "School test", note: "Build your own test, give it to a group and see the results." },
      ],
    },
  },
};
