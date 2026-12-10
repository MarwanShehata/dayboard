/**
 * Topic catalog. A topic is what the ranking engine works with: interests,
 * feedback and article tags all use these ids.
 */
export const TOPICS = {
  tech: {
    label: "Технологии",
    keywords: [
      "технолог", "разработ", "программист", "программирован", "программное обесп",
      "софт", "open source", "сервер", "облак", "алгоритм", "код", "приложени",
    ],
  },
  ai: {
    label: "ИИ",
    keywords: [
      "искусственн", "нейросет", "нейронн", "машинн", "gpt", "openai", "chatgpt",
      "llm", "anthropic", "deepmind", "midjourney", "ии", "ai",
      "генеративн", "языковая модель",
    ],
  },
  science: {
    label: "Наука",
    keywords: [
      "учены", "исследован", "наук", "физик", "хими", "биолог", "археолог",
      "эксперимент", "математик", "генетик", "открыти",
    ],
  },
  space: {
    label: "Космос",
    keywords: [
      "космос", "ракет", "спутник", "марс", "луна", "лунн", "nasa", "роскосмос",
      "телескоп", "орбит", "астроном", "spacex", "старлинк",
    ],
  },
  business: {
    label: "Бизнес",
    keywords: [
      "бизнес", "компани", "корпорац", "выручк", "сделк", "стартап", "инвест",
      "ритейл", "ретейл", "маркетплейс", "предпринимател", "производств",
      "рынок", "рынк", "экспорт", "импорт", "поставк", "отгрузк", "завод", "нефт",
    ],
  },
  finance: {
    label: "Финансы",
    keywords: [
      "финанс", "банк", "рубл", "доллар", "евро", "акци", "биржа", "кредит",
      "инфляц", "налог", "бюджет", "ставк", "ипотек", "курс валют", "биткоин",
      "тариф", "пошлин", "субсиди",
    ],
  },
  politics: {
    label: "Политика",
    keywords: [
      "президент", "правительств", "госдум", "путин", "выбор", "закон", "министр",
      "политик", "санкц", "кремл", "парламент", "госсовет", "мвд", "суд",
      "кабмин", "сенат", "ведомств", "законопроект", "администрац",
    ],
  },
  sport: {
    label: "Спорт",
    keywords: [
      "матч", "футбол", "хокке", "теннис", "олимпи", "чемпионат", "тренер",
      "спортсмен", "клуб", "лига", "бокс", "баскетбол", "фигурн",
    ],
  },
  games: {
    label: "Игры",
    keywords: [
      "видеоигр", "игров", "гейм", "steam", "playstation", "xbox", "киберспорт",
      "консол", "игрок", "геймплей",
    ],
  },
  gadgets: {
    label: "Гаджеты",
    keywords: [
      "смартфон", "наушник", "ноутбук", "планшет", "камер", "гаджет",
      "умные часы", "телевизор", "iphone", "android", "процессор", "чип",
    ],
  },
  health: {
    label: "Здоровье",
    keywords: [
      "здоров", "медиц", "врач", "болезн", "вакцин", "лекарств", "вирус",
      "клиник", "онколог", "диагноз", "пациент", "минздрав",
    ],
  },
  auto: {
    label: "Авто",
    keywords: [
      "автомобил", "электромобил", "автопроиз", "двигател", "шин", "бензин",
      "tesla", "дром", "кроссовер", "седана", "гибрид",
      "машина", "машины", "машину", "машиной", "утильсбор", "топлив",
    ],
  },
  climate: {
    label: "Климат",
    keywords: [
      "климат", "погод", "эколог", "выброс", "засух", "наводнен", "природ",
      "температур", "тайфун", "землетрясен", "заповедник",
    ],
  },
  culture: {
    label: "Культура",
    keywords: [
      "фильм", "кино", "сериал", "музык", "концерт", "театр", "выставк", "книг",
      "артист", "альбом", "фестивал", "премьер", "актер", "режиссер",
    ],
  },
  education: {
    label: "Образование",
    keywords: [
      "школ", "вуз", "студент", "образован", "экзамен", "егэ", "университет",
      "колледж", "стипенди", "учител", "преподавател",
    ],
  },
  travel: {
    label: "Путешествия",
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
