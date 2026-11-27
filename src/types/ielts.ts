export type SkillType = 'reading' | 'listening' | 'writing';

export type QuestionType =
  | 'multiple_choice'
  | 'true_false_not_given'
  | 'fill_blank';

export type MemberStatus = 'active' | 'locked';

export interface Member {
  id: string;
  fullName: string;
  /**
   * Giai đoạn 1 (dữ liệu mẫu): giữ mã mẫu để bạn thử đăng nhập.
   * Giai đoạn 2 (Supabase): xóa trường này, chỉ lưu mã đã băm (hash) ở bảng access_codes trên server.
   */
  mockCode: string;
  codeLength: number;
  status: MemberStatus;
  targetBand: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface Question {
  id: string;
  order: number;
  type: QuestionType;
  prompt: string;
  options?: string[];
  wordLimitNote?: string;
  /**
   * Giai đoạn 1 (dữ liệu mẫu): đặt cùng cấu trúc để chấm thử trên giao diện.
   * Giai đoạn 2 (Supabase): tách sang bảng answer_keys và chỉ trả về sau khi nộp bài.
   */
  correctAnswer: string;
  explanation: string;
}

export interface Passage {
  id: string;
  title: string;
  subtitle?: string;
  paragraphs: string[];
  audioDurationSeconds?: number;
  transcript?: string;
}

export interface WritingPrompt {
  taskLabel: string;
  promptText: string;
  minWords: number;
  instructions: string;
}

export interface IeltsTest {
  id: string;
  title: string;
  skill: SkillType;
  level: string;
  durationMinutes: number;
  description: string;
  status: 'published' | 'draft';
  createdAt: string;
  passage?: Passage;
  questions: Question[];
  writingPrompt?: WritingPrompt;
}

export interface AttemptRecord {
  id: string;
  testId: string;
  testTitle: string;
  skill: SkillType;
  memberId: string;
  memberName: string;
  submittedAt: string;
  timeSpentSeconds: number;
  totalQuestions: number;
  correctCount: number;
  answers: Record<string, string>;
  writingText?: string;
  writingWordCount?: number;
  writingStatus?: 'pending_review' | 'graded';
  writingBand?: string;
  adminFeedback?: string;
}

export interface MaterialItem {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'IMAGE';
  fileSizeLabel: string;
  skill: SkillType;
  uploadedAt: string;
  aiStatus: 'extracted' | 'needs_review' | 'published';
  linkedTestId?: string;
}
