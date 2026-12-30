import type { Locale } from "@/i18n/config";

type BlogCopy = {
  skipLink: string;
  eyebrow: string;
  title: string;
  description: string;
  articleLabel: string;
  readArticle: string;
  emptyTitle: string;
  emptyBody: string;
  backToBlog: string;
  minutes: string;
  closingTitle: string;
  closingBody: string;
  closingCta: string;
  evidenceLabel: string;
  evidenceImageAlt: string;
  tagsLabel: string;
};

export const BLOG_COPY: Record<Locale, BlogCopy> = {
  uz: {
    skipLink: "Asosiy qismga o‘tish",
    eyebrow: "Avtomaktab boshqaruvi",
    title: "Avtomaktab boshqaruvi uchun amaliy maslahatlar.",
    description: "O‘quvchilar, to‘lovlar, qarzdorlik, jadval va davomatni yuritish bo‘yicha sodda qo‘llanmalar.",
    articleLabel: "Qo‘llanma",
    readArticle: "Maqolani o‘qish",
    emptyTitle: "Hozircha maqolalar yo‘q",
    emptyBody: "Avtomaktab boshqaruviga oid yangi maqolalar shu yerda chiqadi.",
    backToBlog: "Barcha maqolalar",
    minutes: "daqiqalik o‘qish",
    closingTitle: "Tizimni demoda sinab ko‘ring.",
    closingBody: "Demo namuna ma’lumotlari bilan ishlaydi. Kirish uchun parol kerak. Bosh sahifada raqamingizni qoldiring, aytamiz.",
    closingCta: "Demoni ko‘rish",
    evidenceLabel: "automaktab.uz · Demo",
    evidenceImageAlt: "automaktab.uz demosida namuna maktabning rahbar paneli",
    tagsLabel: "Maqola mavzulari",
  },
  ru: {
    skipLink: "Перейти к основному содержимому",
    eyebrow: "Управление автошколой",
    title: "Практические советы для вашей автошколы.",
    description: "Понятные руководства по учёту курсантов, оплат, долгов, расписания и посещаемости.",
    articleLabel: "Руководство",
    readArticle: "Читать статью",
    emptyTitle: "Статей пока нет",
    emptyBody: "Здесь появятся новые статьи об управлении автошколой.",
    backToBlog: "Все статьи",
    minutes: "минут чтения",
    closingTitle: "Попробуйте систему в демо.",
    closingBody: "Демо работает на вымышленных данных. Для входа нужен пароль. Оставьте номер на главной странице, и мы его сообщим.",
    closingCta: "Посмотреть демо",
    evidenceLabel: "automaktab.uz · Демо",
    evidenceImageAlt: "Панель руководителя вымышленной автошколы в демо automaktab.uz",
    tagsLabel: "Темы статьи",
  },
  en: {
    skipLink: "Skip to main content",
    eyebrow: "Running a driving school",
    title: "Practical guides for running your school.",
    description: "Clear guides to managing students, payments, debt, schedules and attendance.",
    articleLabel: "Guide",
    readArticle: "Read the article",
    emptyTitle: "No articles yet",
    emptyBody: "New articles about running a driving school will appear here.",
    backToBlog: "All articles",
    minutes: "minute read",
    closingTitle: "Try the system in the demo.",
    closingBody: "The demo uses sample data. You need a password to sign in. Leave your number on the home page and we’ll tell you.",
    closingCta: "See the demo",
    evidenceLabel: "automaktab.uz · Demo",
    evidenceImageAlt: "Sample school owner dashboard in the automaktab.uz demo",
    tagsLabel: "Article topics",
  },
};
