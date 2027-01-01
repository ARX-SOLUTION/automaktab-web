import type { SeoPageCopy } from "@/config/seo-pages";
import type { LandingContent } from "@/content/uz";
import type { Locale } from "@/i18n/config";

export const PLAN_KEYS = ["start", "standard", "network"] as const;

export type PlanKey = (typeof PLAN_KEYS)[number];

/** Edited in the admin panel. Price in so'm a month; null branches: no limit. */
export type Plan = {
  monthly_price: number;
  max_students: number;
  max_branches: number | null;
};

export type Plans = Record<PlanKey, Plan>;

type PlanText = {
  names: Record<PlanKey, string>;
  audience: Record<PlanKey, string>;
  unit: string;
  students: (count: string) => string;
  branches: (count: number | null) => string;
  /** What a school larger than the biggest plan reads under the cards. */
  larger: (count: string) => string;
  /** The same, when it is the branches that no plan holds. */
  moreBranches: string;
  /** The same, when some plans are short of students and the others of branches. */
  noSinglePlan: string;
  /** Whether tax comes on top of the prices. */
  vat: string;
  /** What one student costs a month when the plan is full. */
  perStudent: (price: string) => string;
  picker: {
    title: string;
    students: string;
    branches: string;
    badge: string;
    match: (plan: string) => string;
    noMatch: string;
    fits: (students: string, branches: number) => string;
    tooSmall: (plan: string, limit: string) => string;
    cost: (price: string) => string;
    room: (students: string) => string;
  };
  heading: string;
  intro: string;
  description: (price: string) => string;
  /** The short answer to "how much": the cheapest plan and what it covers. */
  from: (price: string, branches: string, students: string) => string;
  /** All plan prices in one sentence, for the pricing page's first question. */
  all: (list: string, note: string) => string;
};

const TEXT: Record<Locale, PlanText> = {
  uz: {
    names: { start: "Boshlang‘ich", standard: "Standart", network: "Tarmoq" },
    audience: {
      start: "Kichik maktabga",
      standard: "O‘sayotgan maktabga",
      network: "Yirik maktabga",
    },
    unit: "so‘m, oyiga",
    students: (count) => `${count} tagacha faol o‘quvchi`,
    branches: (count) =>
      count === null ? "Filial soni cheklanmagan" : count === 1 ? "1 ta filial" : `${count} tagacha filial`,
    larger: (count) => `O‘quvchi ${count} tadan ko‘p bo‘lsa, narxni kelishamiz.`,
    moreBranches: "Filiallaringiz tariflardagidan ko‘p.",
    noSinglePlan: "Bunday hajm bitta tarifga sig‘maydi.",
    vat: "Narx yakuniy, QQS ichida.",
    perStudent: (price) => `Bir o‘quvchiga ${price} so‘mdan`,
    picker: {
      title: "Maktabingizga qaysi tarif mos?",
      students: "Faol o‘quvchilar",
      branches: "Filiallar",
      badge: "Sizga mos",
      match: (plan) => `Sizga ${plan} mos.`,
      noMatch: "Sizga narxni alohida kelishamiz.",
      fits: (students, branches) => `${students} ta o‘quvchi va ${branches} ta filial bemalol sig‘adi.`,
      tooSmall: (plan, limit) => `${plan} yetmaydi: unda ${limit}.`,
      cost: (price) => `Bir o‘quvchiga oyiga taxminan ${price} so‘m tushadi.`,
      room: (students) => `Yana ${students} ta o‘quvchi qo‘shilsa ham narx o‘zgarmaydi.`,
    },
    heading: "Uchta tarif. Farqi faqat hajmda.",
    intro: "Hamma bo‘lim har tarifda bor. Avval 14 kun o‘z ma’lumotlaringiz bilan sinab ko‘rasiz.",
    description: (price) =>
      `Avtomaktab dasturi oyiga ${price} so‘mdan. Uchta tarif, farqi faqat hajmda. Avval 14 kunlik sinov.`,
    from: (price, branches, students) => `Oyiga ${price} so‘mdan: ${branches}, ${students}.`,
    all: (list, note) => `Faol o‘quvchilar va filiallar soniga qarab. Oyiga: ${list} so‘m. ${note}`,
  },
  ru: {
    names: { start: "Начальный", standard: "Стандарт", network: "Сеть" },
    audience: {
      start: "Для небольшой школы",
      standard: "Для растущей школы",
      network: "Для крупной школы",
    },
    unit: "сум в месяц",
    students: (count) => `До ${count} активных учеников`,
    branches: (count) =>
      count === null ? "Филиалы без ограничений" : count === 1 ? "1 филиал" : `До ${count} филиалов`,
    larger: (count) => `Если учеников больше ${count}, цену согласуем.`,
    moreBranches: "Филиалов больше, чем в тарифах.",
    noSinglePlan: "Такой размер не помещается ни в один тариф.",
    vat: "Цена окончательная, НДС включён.",
    perStudent: (price) => `От ${price} сум за ученика`,
    picker: {
      title: "Какой тариф подойдёт вашей школе?",
      students: "Активные ученики",
      branches: "Филиалы",
      badge: "Вам подходит",
      match: (plan) => `Вам подходит «${plan}».`,
      noMatch: "Цену для вас согласуем отдельно.",
      fits: (students, branches) => `Ученики: ${students}, филиалы: ${branches}. Всё помещается.`,
      tooSmall: (plan, limit) => `«${plan}» не хватит: в нём ${limit}.`,
      cost: (price) => `На одного ученика выходит около ${price} сум в месяц.`,
      room: (students) => `Цена не изменится, даже если учеников станет больше на ${students}.`,
    },
    heading: "Три тарифа. Отличаются только объёмом.",
    intro: "Все разделы есть в каждом тарифе. Сначала 14 дней пробуете на своих данных.",
    description: (price) =>
      `Программа для автошколы от ${price} сум в месяц. Три тарифа, отличаются только объёмом. Сначала 14 дней пробного периода.`,
    from: (price, branches, students) => `От ${price} сум в месяц: ${branches}, ${students}.`,
    all: (list, note) => `По числу активных учеников и филиалов. В месяц: ${list} сум. ${note}`,
  },
  en: {
    names: { start: "Starter", standard: "Standard", network: "Network" },
    audience: {
      start: "For a small school",
      standard: "For a growing school",
      network: "For a large school",
    },
    unit: "UZS a month",
    students: (count) => `Up to ${count} active students`,
    branches: (count) =>
      count === null ? "Unlimited branches" : count === 1 ? "1 branch" : `Up to ${count} branches`,
    larger: (count) => `With more than ${count} students, we agree on the price.`,
    moreBranches: "You have more branches than the plans cover.",
    noSinglePlan: "No single plan covers this size.",
    vat: "The price is final, VAT included.",
    perStudent: (price) => `From ${price} UZS per student`,
    picker: {
      title: "Which plan fits your school?",
      students: "Active students",
      branches: "Branches",
      badge: "Fits you",
      match: (plan) => `${plan} fits you.`,
      noMatch: "We will agree on a price for you.",
      fits: (students, branches) => `Students: ${students}, branches: ${branches}. Both fit.`,
      tooSmall: (plan, limit) => `${plan} is too small: it covers ${limit}.`,
      cost: (price) => `That is about ${price} UZS per student a month.`,
      room: (students) => `The price stays the same with ${students} more students.`,
    },
    heading: "Three plans. They differ only in size.",
    intro: "Every plan includes every section. First you try it for 14 days with your own data.",
    description: (price) =>
      `Driving school software from ${price} UZS a month. Three plans that differ only in size, after a 14-day trial.`,
    from: (price, branches, students) => `From ${price} UZS a month: ${branches}, ${students}.`,
    all: (list, note) => `By the number of active students and branches. A month: ${list} UZS. ${note}`,
  },
};

function amount(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "ru-RU").format(value);
}

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function byPrice(plans: Plans) {
  return [...PLAN_KEYS].sort((a, b) => plans[a].monthly_price - plans[b].monthly_price);
}

function cheapest(plans: Plans) {
  return plans[byPrice(plans)[0]];
}

/** Rounded up to a hundred so'm, so the site never promises less than the real share. */
function share(price: number, students: number) {
  return Math.ceil(price / students / 100) * 100;
}

function overLimit(plan: Plan, students: number, branches: number) {
  if (students > plan.max_students) return "students";
  if (plan.max_branches !== null && branches > plan.max_branches) return "branches";
  return null;
}

/** The cheapest plan that holds the school, and the reasons a school owner would give for it. */
export function recommendPlan(plans: Plans, students: number, branches: number, locale: Locale) {
  const text = TEXT[locale];
  const order = byPrice(plans);
  const index = order.findIndex((key) => !overLimit(plans[key], students, branches));
  if (index === -1) {
    const tooManyStudents = order.every((key) => students > plans[key].max_students);
    const tooManyBranches = order.every((key) => branches > (plans[key].max_branches ?? Infinity));
    let reason = text.noSinglePlan;
    if (tooManyStudents) reason = planCards(plans, locale).larger;
    else if (tooManyBranches) reason = text.moreBranches;
    return { key: null, title: text.picker.noMatch, reasons: [reason] };
  }

  const key = order[index];
  const plan = plans[key];
  const reasons = [text.picker.fits(amount(students, locale), branches)];
  if (index > 0) {
    const smaller = plans[order[index - 1]];
    const limit =
      overLimit(smaller, students, branches) === "students"
        ? text.students(amount(smaller.max_students, locale))
        : text.branches(smaller.max_branches);
    reasons[0] = text.picker.tooSmall(text.names[order[index - 1]], lowerFirst(limit));
  }
  reasons.push(text.picker.cost(amount(share(plan.monthly_price, students), locale)));
  if (plan.max_students > students) {
    reasons.push(text.picker.room(amount(plan.max_students - students, locale)));
  }
  return { key, title: text.picker.match(text.names[key]), reasons };
}

export function planCards(plans: Plans, locale: Locale) {
  const text = TEXT[locale];
  const largest = Math.max(...PLAN_KEYS.map((key) => plans[key].max_students));
  const larger = text.larger(amount(largest, locale));
  return {
    unit: text.unit,
    larger,
    note: `${text.vat} ${larger}`,
    picker: text.picker,
    cards: PLAN_KEYS.map((key) => ({
      key,
      name: text.names[key],
      audience: text.audience[key],
      price: amount(plans[key].monthly_price, locale),
      limits: [text.students(amount(plans[key].max_students, locale)), text.branches(plans[key].max_branches)],
      perStudent: text.perStudent(amount(share(plans[key].monthly_price, plans[key].max_students), locale)),
    })),
  };
}

/** "From 500 000 so'm a month: 1 branch, up to 150 students." */
export function priceFrom(plans: Plans, locale: Locale) {
  const text = TEXT[locale];
  const plan = cheapest(plans);
  return text.from(
    amount(plan.monthly_price, locale),
    lowerFirst(text.branches(plan.max_branches)),
    lowerFirst(text.students(amount(plan.max_students, locale))),
  );
}

/** The pricing page's copy with real prices; unchanged while the prices are not known. */
export function pricingCopy(copy: SeoPageCopy, plans: Plans | null, locale: Locale): SeoPageCopy {
  if (!plans) return copy;
  const text = TEXT[locale];
  const { cards, note } = planCards(plans, locale);
  const list = cards.map((card) => `${card.name} ${card.price}`).join(", ");
  const [first, ...rest] = copy.faq ?? [];
  return {
    ...copy,
    description: text.description(amount(cheapest(plans).monthly_price, locale)),
    heading: text.heading,
    intro: text.intro,
    faq: first && [{ ...first, answer: text.all(list, note) }, ...rest],
  };
}

/** The home page's questions; the first one, "how much", gets the real price. */
export function homeFaq(faq: LandingContent["faq"], plans: Plans | null, locale: Locale): LandingContent["faq"] {
  if (!plans) return faq;
  const [first, ...rest] = faq.items;
  return { ...faq, items: [{ ...first, answer: priceFrom(plans, locale) }, ...rest] };
}
