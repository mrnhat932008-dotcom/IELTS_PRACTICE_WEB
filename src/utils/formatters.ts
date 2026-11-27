import { QuestionType, SkillType } from '../types/ielts';

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationVietnamese(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} giây`;
  if (secs === 0) return `${mins} phút`;
  return `${mins} phút ${secs} giây`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function skillLabel(skill: SkillType): string {
  switch (skill) {
    case 'reading':
      return 'Reading';
    case 'listening':
      return 'Listening';
    case 'writing':
      return 'Writing';
  }
}

export function questionTypeLabel(type: QuestionType): string {
  switch (type) {
    case 'multiple_choice':
      return 'Trắc nghiệm (Multiple Choice)';
    case 'true_false_not_given':
      return 'True / False / Not Given';
    case 'fill_blank':
      return 'Điền từ (Fill in the blank)';
  }
}

export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function nowFormatted(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}
