// Dates are plain text, 'YYYY-MM-DD', and months are 'YYYY-MM', so they never shift with a time zone.
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  xh: ['Januwari', 'Februwari', 'Matshi', 'Epreli', 'Meyi', 'Juni', 'Julayi', 'Agasti', 'Septemba', 'Oktobha', 'Novemba', 'Disemba'],
};
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const utc = (date) => new Date(`${date}T00:00:00Z`);

export const today = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
export const monthOf = (date) => date.slice(0, 7);
export const weekday = (date) => utc(date).getUTCDay();
export const daysBetween = (from, to) => Math.round((utc(to) - utc(from)) / 86400000);

export function addMonths(month, n) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}
export const monthName = (month, lang = 'en') => `${MONTHS[lang][Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
export const dateName = (date, lang = 'en') => `${Number(date.slice(8))} ${monthName(date, lang)}`;
export const shortDate = (date) => dateName(date).slice(0, -5);
export const dayName = (date) => `${DAYS[weekday(date)]} ${shortDate(date)}`;
