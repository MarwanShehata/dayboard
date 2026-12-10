import { ageOn, isValidISODate, parseISODate, todayISO } from "./date";

/**
 * One check for the birth date, used by the first-run form and by the profile
 * edit. It returns the sentence to show, or null when the date is fine.
 */
export function validateBirthDate(value: string): string | null {
  if (!value) return "Укажите дату рождения.";
  if (!isValidISODate(value)) return "Дата выглядит неверно. Формат: день, месяц, год.";
  const age = ageOn(value, todayISO());
  if (parseISODate(value).getTime() > Date.now()) return "Дата рождения не может быть в будущем.";
  if (age > 120) return "Проверьте год: получается больше 120 лет.";
  if (age < 5) return "Проверьте год: возраст меньше пяти лет.";
  return null;
}
