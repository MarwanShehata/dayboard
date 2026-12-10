/** Western zodiac sign with a cusp table that is easy to check by hand. */

export type ZodiacSign = {
  id: string;
  name: string;
  symbol: string;
  element: "Огонь" | "Земля" | "Воздух" | "Вода";
};

type Cusp = { month: number; day: number; sign: ZodiacSign };

const capricorn: ZodiacSign = { id: "capricorn", name: "Козерог", symbol: "♑", element: "Земля" };
const aquarius: ZodiacSign = { id: "aquarius", name: "Водолей", symbol: "♒", element: "Воздух" };
const pisces: ZodiacSign = { id: "pisces", name: "Рыбы", symbol: "♓", element: "Вода" };
const aries: ZodiacSign = { id: "aries", name: "Овен", symbol: "♈", element: "Огонь" };
const taurus: ZodiacSign = { id: "taurus", name: "Телец", symbol: "♉", element: "Земля" };
const gemini: ZodiacSign = { id: "gemini", name: "Близнецы", symbol: "♊", element: "Воздух" };
const cancer: ZodiacSign = { id: "cancer", name: "Рак", symbol: "♋", element: "Вода" };
const leo: ZodiacSign = { id: "leo", name: "Лев", symbol: "♌", element: "Огонь" };
const virgo: ZodiacSign = { id: "virgo", name: "Дева", symbol: "♍", element: "Земля" };
const libra: ZodiacSign = { id: "libra", name: "Весы", symbol: "♎", element: "Воздух" };
const scorpio: ZodiacSign = { id: "scorpio", name: "Скорпион", symbol: "♏", element: "Вода" };
const sagittarius: ZodiacSign = { id: "sagittarius", name: "Стрелец", symbol: "♐", element: "Огонь" };

/** Start date of each sign, ordered through the year. */
const CUSPS: Cusp[] = [
  { month: 1, day: 20, sign: aquarius },
  { month: 2, day: 19, sign: pisces },
  { month: 3, day: 21, sign: aries },
  { month: 4, day: 20, sign: taurus },
  { month: 5, day: 21, sign: gemini },
  { month: 6, day: 21, sign: cancer },
  { month: 7, day: 23, sign: leo },
  { month: 8, day: 23, sign: virgo },
  { month: 9, day: 23, sign: libra },
  { month: 10, day: 23, sign: scorpio },
  { month: 11, day: 22, sign: sagittarius },
  { month: 12, day: 22, sign: capricorn },
];

export function zodiacFor(iso: string): ZodiacSign {
  const [, monthRaw, dayRaw] = iso.split("-").map(Number);
  let current: ZodiacSign = capricorn; // January 1 to January 19
  for (const cusp of CUSPS) {
    if (monthRaw > cusp.month || (monthRaw === cusp.month && dayRaw >= cusp.day)) {
      current = cusp.sign;
    }
  }
  return current;
}

export const ALL_SIGNS: ZodiacSign[] = [
  aries, taurus, gemini, cancer, leo, virgo, libra, scorpio, sagittarius, capricorn, aquarius, pisces,
];
