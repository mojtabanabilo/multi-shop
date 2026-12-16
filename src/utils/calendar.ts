type CalendarDay = { year: number; month: number; day: number };

const dayMs = 86_400_000;
const pad = (value: number) => String(value).padStart(2, "0");
const persian = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
  timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric",
});

// Calendar dates are civil days. Only time-bearing values use the device timezone.
function partsAt(timestamp: number, language: string): CalendarDay {
  const date = new Date(timestamp);
  if (language !== "fa") {
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  }
  const values = Object.fromEntries(persian.formatToParts(date).map(p => [p.type, Number(p.value)]));
  return { year: values.year, month: values.month, day: values.day };
}

export function calendarParts(iso: string, language: string) {
  return partsAt(Date.parse(iso), language);
}

function firstDay(year: number, month: number, language: string) {
  if (language !== "fa") return Date.UTC(year, month - 1, 1);

  // Find the first matching day with the same calendar engine used for display.
  // A Persian year begins in March of the Gregorian year 621 years ahead.
  let low = Date.UTC(year + 621, 2, 1) / dayMs;
  let high = Date.UTC(year + 622, 3, 1) / dayMs;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const parts = partsAt(mid * dayMs, language);
    if (parts.year < year || (parts.year === year && parts.month < month)) low = mid + 1;
    else high = mid;
  }
  return low * dayMs;
}

export function toGregorian({ year, month, day }: CalendarDay, language: string) {
  const stamp = firstDay(year, month, language) + (day - 1) * dayMs;
  const actual = partsAt(stamp, language);
  if (actual.year !== year || actual.month !== month || actual.day !== day) {
    throw new RangeError("Invalid calendar date");
  }
  return new Date(stamp).toISOString().slice(0, 10);
}

export function monthInfo(year: number, month: number, language: string) {
  const start = firstDay(year, month, language);
  const next = month === 12 ? firstDay(year + 1, 1, language) : firstDay(year, month + 1, language);
  return {
    length: (next - start) / dayMs,
    offset: (new Date(start).getUTCDay() + (language === "fa" ? 1 : 0)) % 7,
    name: new Intl.DateTimeFormat(language, {
      calendar: language === "fa" ? "persian" : "gregory", timeZone: "UTC", month: "long",
    }).format(start),
  };
}

export function splitDateTime(value?: string) {
  const local = value ? new Date(value) : new Date();
  return {
    date: [local.getFullYear(), pad(local.getMonth() + 1), pad(local.getDate())].join("-"),
    time: pad(local.getHours()) + ":" + pad(local.getMinutes()),
  };
}

export function toApiDateTime(date: string, time: string) {
  const local = new Date(date + "T" + time);
  if (Number.isNaN(local.getTime())) throw new RangeError("Invalid local time");
  const normalized = splitDateTime(local.toISOString());
  if (normalized.time !== time || normalized.date !== date) {
    throw new RangeError("Invalid local time");
  }
  const offset = -local.getTimezoneOffset();
  const minutes = Math.abs(offset);
  return date + "T" + time + ":00" + (offset < 0 ? "-" : "+") +
    pad(Math.floor(minutes / 60)) + ":" + pad(minutes % 60);
}

export function formatDate(value: string, language: string, withTime: boolean) {
  return new Intl.DateTimeFormat(language, {
    calendar: language === "fa" ? "persian" : "gregory",
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : { timeZone: "UTC" }),
  }).format(new Date(value));
}
