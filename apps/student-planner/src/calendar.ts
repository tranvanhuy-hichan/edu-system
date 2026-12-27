import type { ClassItem, Semester, Settings } from './types';
import { dayKey, inSemester, pad, weekStart } from './utils';

/** [mùng 1 Tết, Giỗ Tổ 10/3] theo lịch âm Việt Nam (múi giờ 7), ghi theo tháng-ngày dương lịch */
const LUNAR: Record<number, [string, string]> = {
  2025: ['01-29', '04-07'], 2026: ['02-17', '04-26'], 2027: ['02-06', '04-16'], 2028: ['01-26', '04-04'],
  2029: ['02-13', '04-23'], 2030: ['02-02', '04-12'], 2031: ['01-23', '04-01'], 2032: ['02-11', '04-19'],
  2033: ['01-31', '04-09'], 2034: ['02-19', '04-28'], 2035: ['02-08', '04-17'],
};

const cache = new Map<number, Map<string, string>>();

/** Ngày nghỉ lễ hưởng lương của một năm (chưa tính nghỉ bù, hoán đổi ngày làm việc) */
function holidaysOf(year: number) {
  let list = cache.get(year);
  if (list) return list;
  list = new Map();
  const add = (md: string, name: string) => list!.set(`${year}-${md}`, name);
  add('01-01', 'Tết Dương lịch');
  add('04-30', 'Ngày Giải phóng miền Nam');
  add('05-01', 'Quốc tế Lao động');
  add('09-02', 'Quốc khánh');
  add(year === 2026 ? '09-01' : '09-03', 'Nghỉ Quốc khánh');
  if (year >= 2027) add('07-27', 'Ngày Thương binh, Liệt sĩ');
  if (year >= 2026) add('11-24', 'Ngày Văn hóa Việt Nam');
  const lunar = LUNAR[year];
  if (lunar) {
    const [m, d] = lunar[0].split('-').map(Number);
    // Nghỉ Tết: hai ngày cuối tháng Chạp đến hết mùng 5
    for (let i = -2; i <= 4; i++) {
      const x = new Date(year, m - 1, d + i);
      list.set(`${year}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`, 'Nghỉ Tết Nguyên đán');
    }
    add(lunar[1], 'Giỗ Tổ Hùng Vương');
  }
  cache.set(year, list);
  return list;
}

export const holidayName = (day: string) => holidaysOf(Number(day.slice(0, 4))).get(day);

/** Năm học bắt đầu từ khoảng tháng 8 */
export const academicYear = (d: Date) => (d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1);
export const yearLabel = (year: number) => `${year}-${year + 1}`;
export const semesterName = (year: number, term: 1 | 2) => `HK${term} ${yearLabel(year)}`;

export const yearOf = (s?: Semester) => s?.year ?? (s?.start ? academicYear(new Date(s.start)) : undefined);

/** Ngày thuộc tuần 1: đặt tay cho năm học, không thì lấy ngày bắt đầu của học kỳ sớm nhất năm đó */
export function weekOne(semester: Semester | undefined, semesters: Semester[], yearStarts?: Settings['yearStarts']): Date | undefined {
  const year = yearOf(semester);
  if (year === undefined) return undefined;
  const first = yearStarts?.[year] ?? semesters.filter((x) => x.start && yearOf(x) === year).map((x) => x.start!).sort()[0];
  return first ? new Date(first) : undefined;
}

/** Học kỳ chưa lưu trữ đang diễn ra vào ngày `day` (chỉ tính kỳ đã đặt đủ ngày) */
export const semesterAt = (semesters: Semester[], day: string) =>
  semesters.find((x) => !x.archived && x.start && x.end && inSemester(day, x));

/** Ngày nên mở khi xem lịch một học kỳ: hôm nay nếu nằm trong kỳ, không thì ngày có tiết đầu tiên của kỳ */
export function openingDate(semester: Semester | undefined, classes: ClassItem[], semesters: Semester[], settings: Settings) {
  const now = new Date();
  if (!semester?.start || inSemester(dayKey(now), semester)) return now;
  const start = new Date(semester.start);
  for (let i = 0; i < 90; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    if (classes.some((x) => meetsOn(x, d, semester, semesters, settings))) return d;
  }
  return start;
}

/** Số tuần học của ngày `d`, tuần chứa `first` là tuần 1 */
export const weekNo = (d: Date, first: Date) => Math.round((weekStart(d).getTime() - weekStart(first).getTime()) / (7 * 86400_000)) + 1;

/** Tiết học có diễn ra vào ngày `d` không: đúng thứ, trong học kỳ, không phải ngày lễ, đúng tuần đã chọn */
export function meetsOn(cls: ClassItem, d: Date, semester: Semester | undefined, semesters: Semester[], settings: Settings) {
  const day = dayKey(d);
  if (cls.weekday !== d.getDay() + 1 || !inSemester(day, semester)) return false;
  if (settings.skipHolidays && holidayName(day)) return false;
  if (!cls.weeks?.length) return true;
  const first = weekOne(semester, semesters, settings.yearStarts);
  return !first || cls.weeks.includes(weekNo(d, first));
}

/** [1,2,3,5] → "1-3, 5" */
export function fmtWeeks(weeks: number[]) {
  const sorted = [...weeks].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(j > i ? `${sorted[i]}-${sorted[j]}` : `${sorted[i]}`);
    i = j;
  }
  return parts.join(', ');
}
