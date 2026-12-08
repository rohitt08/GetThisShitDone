export function diffDatesDetailed(aStr: string, bStr: string) {
  const a = new Date(aStr);
  const b = new Date(bStr);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;

  const start = a.getTime() <= b.getTime() ? a : b;
  const end = a.getTime() <= b.getTime() ? b : a;
  const ms = end.getTime() - start.getTime();
  const totalDays = Math.floor(ms / 86400000);
  const weeks = Math.floor(totalDays / 7);

  let workdays = 0;
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const stop = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  let guard = 0;
  while (cur <= stop && guard < 20000) {
    guard += 1;
    const dow = cur.getDay();
    if (dow !== 0 && dow !== 6) workdays += 1;
    cur.setDate(cur.getDate() + 1);
  }

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    totalDays,
    weeks,
    totalHours: Math.floor(ms / 3600000),
    workdays,
    breakdown: `${years}y ${months}m ${days}d`,
  };
}

export function isoWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
