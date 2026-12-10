/**
 * Topic catalog. A topic is what the ranking engine works with: interests,
 * feedback and article tags all use these ids.
 */
export const TOPICS = {
  tech: {
    label: "Технологии",
    chip: "bg-indigo-50 text-indigo-700 border-indigo-200",
    keywords: [
      "технолог", "разработ", "программист", "программирован", "программное обесп",
      "софт", "open source", "сервер", "облак", "алгоритм", "код", "приложени",
    ],
  },
  ai: {
    label: "ИИ",
    chip: "bg-violet-50 text-violet-700 border-violet-200",
    keywords: [
      "искусственн", "нейросет", "нейронн", "машинн", "gpt", "openai", "chatgpt",
      "llm", "anthropic", "deepmind", "midjourney", "ии", "ai",
      "генеративн", "языковая модель",
    ],
  },
  science: {
    label: "Наука",
    chip: "bg-teal-50 text-teal-700 border-teal-200",
    keywords: [
      "учены", "исследован", "наук", "физик", "хими", "биолог", "археолог",
      "эксперимент", "математик", "генетик", "открыти",
    ],
  },
  space: {
    label: "Космос",
    chip: "bg-sky-50 text-sky-700 border-sky-200",
    keywords: [
      "космос", "ракет", "спутник", "марс", "луна", "лунн", "nasa", "роскосмос",
      "телескоп", "орбит", "астроном", "spacex", "старлинк",
    ],
  },
  business: {
    label: "Бизнес",
    chip: "bg-amber-50 text-amber-800 border-amber-200",
    keywords: [
      "бизнес", "компани", "корпорац", "выручк", "сделк", "стартап", "инвест",
      "ритейл", "ретейл", "маркетплейс", "предпринимател", "производств",
      "рынок", "рынк", "экспорт", "импорт", "поставк", "отгрузк", "завод", "нефт",
    ],
  },
  finance: {
    label: "Финансы",
    chip: "bg-emerald-50 text-emerald-700 border-emerald-200",
    keywords: [
      "финанс", "банк", "рубл", "доллар", "евро", "акци", "биржа", "кредит",
      "инфляц", "налог", "бюджет", "ставк", "ипотек", "курс валют", "биткоин",
      "тариф", "пошлин", "субсиди",
    ],
  },
  politics: {
    label: "Политика",
    chip: "bg-rose-50 text-rose-700 border-rose-200",
    keywords: [
      "президент", "правительств", "госдум", "путин", "выбор", "закон", "министр",
      "политик", "санкц", "кремл", "парламент", "госсовет", "мвд", "суд",
      "кабмин", "сенат", "ведомств", "законопроект", "администрац",
    ],
  },
  sport: {
    label: "Спорт",
    chip: "bg-lime-50 text-lime-700 border-lime-200",
    keywords: [
      "матч", "футбол", "хокке", "теннис", "олимпи", "чемпионат", "тренер",
      "спортсмен", "клуб", "лига", "бокс", "баскетбол", "фигурн",
    ],
  },
  games: {
    label: "Игры",
    chip: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
    keywords: [
      "видеоигр", "игров", "гейм", "steam", "playstation", "xbox", "киберспорт",
      "консол", "игрок", "геймплей",
    ],
  },
  gadgets: {
    label: "Гаджеты",
    chip: "bg-cyan-50 text-cyan-700 border-cyan-200",
    keywords: [
      "смартфон", "наушник", "ноутбук", "планшет", "камер", "гаджет",
      "умные часы", "телевизор", "iphone", "android", "процессор", "чип",
    ],
  },
  health: {
    label: "Здоровье",
    chip: "bg-red-50 text-red-700 border-red-200",
    keywords: [
      "здоров", "медиц", "врач", "болезн", "вакцин", "лекарств", "вирус",
      "клиник", "онколог", "диагноз", "пациент", "минздрав",
    ],
  },
  auto: {
    label: "Авто",
    chip: "bg-slate-100 text-slate-700 border-slate-300",
    keywords: [
      "автомобил", "электромобил", "автопроиз", "двигател", "шин", "бензин",
      "tesla", "дром", "кроссовер", "седана", "гибрид",
      "машина", "машины", "машину", "машиной", "утильсбор", "топлив",
    ],
  },
  climate: {
    label: "Климат",
    chip: "bg-green-50 text-green-700 border-green-200",
    keywords: [
      "климат", "погод", "эколог", "выброс", "засух", "наводнен", "природ",
      "температур", "тайфун", "землетрясен", "заповедник",
    ],
  },
  culture: {
    label: "Культура",
    chip: "bg-orange-50 text-orange-700 border-orange-200",
    keywords: [
      "фильм", "кино", "сериал", "музык", "концерт", "театр", "выставк", "книг",
      "артист", "альбом", "фестивал", "премьер", "актер", "режиссер",
    ],
  },
  education: {
    label: "Образование",
    chip: "bg-blue-50 text-blue-700 border-blue-200",
    keywords: [
      "школ", "вуз", "студент", "образован", "экзамен", "егэ", "университет",
      "колледж", "стипенди", "учител", "преподавател",
    ],
  },
  travel: {
    label: "Путешествия",
    chip: "bg-yellow-50 text-yellow-800 border-yellow-200",
    keywords: [
      "турист", "путешеств", "авиакомпан", "рейс", "отел", "виза", "курорт",
      "билет", "аэропорт", "круиз",
    ],
  },
} as const;

export type Topic = keyof typeof TOPICS;

export const TOPIC_IDS = Object.keys(TOPICS) as Topic[];

export function topicLabel(topic: Topic): string {
  return TOPICS[topic].label;
}

/**
 * Keyword tagging. Simple and predictable on purpose: a reviewer should be
 * able to look at a headline, look at the tag, and see why it landed there.
 *
 * Keywords are stems and must start a word, so "ии" catches "ИИ-сервис" but
 * not the end of "России". A stem may run on, which is what makes "нейросет"
 * match "нейросеть" and "нейросети".
 */
function startsWord(haystack: string, keyword: string): boolean {
  const needle = keyword.toLowerCase();
  if (!needle) return false;
  let from = 0;
  while (from <= haystack.length - needle.length) {
    const index = haystack.indexOf(needle, from);
    if (index === -1) return false;
    const before = index === 0 ? "" : haystack[index - 1];
    if (!/[a-zа-яё0-9]/i.test(before)) return true;
    from = index + 1;
  }
  return false;
}

export function tagArticle(text: string, fallback: Topic[] = []): Topic[] {
  const haystack = text.toLowerCase();
  const found: Topic[] = [];

  for (const id of TOPIC_IDS) {
    if (TOPICS[id].keywords.some((word) => startsWord(haystack, word))) found.push(id);
  }

  if (found.length === 0) return fallback.slice(0, 2);
  return found.slice(0, 3);
}
