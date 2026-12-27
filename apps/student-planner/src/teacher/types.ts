import type { NoteFile } from '../types';
import { WEIGHT_PRESETS } from '../utils';

export type Learner = { id: string; name: string; inactive?: boolean };

export type TeachingClass = {
  id: string;
  name: string;
  subject: string;
  semesterId?: string;
  grade?: string; // khối, VD "11"; bỏ trống thì lấy số đầu tên lớp
  learners: Learner[];
  weights?: [number, number, number]; // quá trình, giữa kỳ, cuối kỳ
};

export type LessonTime = { day: string; start: string; end: string; room: string };

export type LessonPlan = LessonTime & {
  id: string;
  classId: string;
  weekly: boolean;
  endsBefore?: string;
  changes: Record<string, LessonTime | null>;
};

export type Lesson = LessonTime & { planId: string; originalDay: string; classId: string };

export const ATTENDANCE = {
  present: 'Có mặt',
  absent: 'Vắng',
  excused: 'Có phép',
  late: 'Đi muộn',
} as const;

export type AttendanceMark = keyof typeof ATTENDANCE;

export type LessonLog = {
  lesson: Lesson;
  topic: string;
  nextStep: string;
  attendance: Record<string, AttendanceMark>;
};

export const SUBMISSIONS = {
  pending: 'Chưa nộp',
  received: 'Đã nộp',
  graded: 'Đã chấm',
} as const;

export type Review = { status: keyof typeof SUBMISSIONS; score?: number; comment: string };

export type GradingTask = {
  id: string;
  classId: string;
  title: string;
  due: string;
  instructions: string;
  reviews: Record<string, Review>;
};

/** Giáo án / bài giảng: nội dung soạn trực tiếp và/hoặc tệp đính kèm (PDF, Word, slide...) */
export type Material = {
  id: string;
  semesterId?: string;
  classId?: string;
  grade?: string; // khối (dùng khi không gắn lớp cụ thể)
  subject?: string; // môn (dùng khi không gắn lớp cụ thể)
  title: string;
  body: string;
  files: NoteFile[];
  updatedAt: string;
};

/** Khối của lớp: nhập tay, hoặc suy từ số đầu tên lớp (11A2 → 11) */
export const gradeOf = (group?: Pick<TeachingClass, 'name' | 'grade'>) =>
  group?.grade?.trim() || group?.name.trim().match(/^\d{1,2}/)?.[0] || undefined;

export type TeacherProfile = { name: string; school: string; department: string };

/** Điểm một sinh viên: quá trình (nhiều cột, lấy trung bình), giữa kỳ, cuối kỳ */
export type GradeEntry = { regular: number[]; mid?: number; final?: number };
export type GradeSheet = Record<string, GradeEntry>; // theo mã sinh viên

export const weightsOf = (group?: Pick<TeachingClass, 'weights'>) => group?.weights ?? WEIGHT_PRESETS[0].w;

/** Tính theo trọng số trên các cột đã nhập */
export function averageOf(entry: GradeEntry | undefined, weights: [number, number, number]): number | undefined {
  if (!entry) return;
  const process = entry.regular.length ? entry.regular.reduce((a, b) => a + b, 0) / entry.regular.length : undefined;
  let sum = 0, total = 0;
  [process, entry.mid, entry.final].forEach((score, i) => {
    if (score !== undefined) { sum += score * weights[i]; total += weights[i]; }
  });
  return total ? Math.round((sum / total) * 10) / 10 : undefined;
}

export const EVENT_KINDS = {
  invigilate: { label: 'Coi thi', icon: 'eye-outline' },
  exam: { label: 'Ra đề / chấm thi', icon: 'document-text-outline' },
  meeting: { label: 'Họp', icon: 'people-outline' },
  pd: { label: 'Sinh hoạt chuyên môn', icon: 'school-outline' },
  other: { label: 'Việc khác', icon: 'flag-outline' },
} as const;
export type EventKind = keyof typeof EVENT_KINDS;

/** Lịch công tác: coi thi, họp, sinh hoạt chuyên môn... */
export type TeacherEvent = {
  id: string;
  semesterId?: string;
  kind: EventKind;
  title: string;
  day: string;
  start: string;
  end: string;
  room: string;
  note: string;
  remind: boolean;
};

export type TeacherSemester = { id: string; name: string; archived?: boolean };
