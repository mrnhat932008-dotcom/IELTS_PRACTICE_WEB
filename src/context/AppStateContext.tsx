import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ATTEMPTS,
  INITIAL_MATERIALS,
  INITIAL_MEMBERS,
  INITIAL_TESTS,
} from '../data/mockData';
import {
  AttemptRecord,
  IeltsTest,
  MaterialItem,
  Member,
  SkillType,
} from '../types/ielts';
import { countWords, normalizeAnswer, nowFormatted } from '../utils/formatters';

const STORAGE_KEY = 'ielts_practice_mvp_state_v1';

interface PersistedState {
  members: Member[];
  tests: IeltsTest[];
  attempts: AttemptRecord[];
  materials: MaterialItem[];
  currentMemberId: string | null;
  isAdminLoggedIn: boolean;
}

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface AppStateContextValue {
  members: Member[];
  tests: IeltsTest[];
  attempts: AttemptRecord[];
  materials: MaterialItem[];
  currentMember: Member | null;
  isAdminLoggedIn: boolean;
  loginWithAccessCode: (rawCode: string) => ActionResult<Member>;
  logoutMember: () => void;
  loginAdmin: (email: string, password: string) => ActionResult;
  logoutAdmin: () => void;
  submitObjectiveAttempt: (
    testId: string,
    answers: Record<string, string>,
    timeSpentSeconds: number,
  ) => AttemptRecord | null;
  submitWritingAttempt: (
    testId: string,
    writingText: string,
    timeSpentSeconds: number,
  ) => AttemptRecord | null;
  createMember: (input: {
    fullName: string;
    customCode: string;
    targetBand: string;
  }) => ActionResult<Member>;
  updateMemberCode: (memberId: string, newCode: string) => ActionResult;
  toggleMemberStatus: (memberId: string) => void;
  simulateAiUpload: (input: {
    fileName: string;
    fileType: 'PDF' | 'DOCX' | 'IMAGE';
    fileSizeLabel: string;
    skill: SkillType;
  }) => { material: MaterialItem; draftTest: IeltsTest };
  updateTest: (updated: IeltsTest) => void;
  toggleTestStatus: (testId: string) => void;
  deleteTest: (testId: string) => void;
  gradeWritingAttempt: (
    attemptId: string,
    band: string,
    feedback: string,
  ) => void;
  resetDemoData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(
  undefined,
);

function getDefaultState(): PersistedState {
  return {
    members: INITIAL_MEMBERS,
    tests: INITIAL_TESTS,
    attempts: INITIAL_ATTEMPTS,
    materials: INITIAL_MATERIALS,
    currentMemberId: null,
    isAdminLoggedIn: false,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      members: parsed.members ?? INITIAL_MEMBERS,
      tests: parsed.tests ?? INITIAL_TESTS,
      attempts: parsed.attempts ?? INITIAL_ATTEMPTS,
      materials: parsed.materials ?? INITIAL_MATERIALS,
      currentMemberId: parsed.currentMemberId ?? null,
      isAdminLoggedIn: Boolean(parsed.isAdminLoggedIn),
    };
  } catch {
    return getDefaultState();
  }
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [state]);

  const currentMember =
    state.members.find((m) => m.id === state.currentMemberId) ?? null;

  const loginWithAccessCode = (rawCode: string): ActionResult<Member> => {
    const code = rawCode.trim();
    if (!code) {
      return { ok: false, error: 'Vui lòng nhập mã truy cập.' };
    }

    const found = state.members.find(
      (m) => m.mockCode.toLowerCase() === code.toLowerCase(),
    );

    if (!found) {
      return {
        ok: false,
        error:
          'Mã truy cập không đúng. Vui lòng kiểm tra lại hoặc liên hệ Admin.',
      };
    }

    if (found.status === 'locked') {
      return {
        ok: false,
        error:
          'Mã truy cập này hiện đang bị khóa. Vui lòng liên hệ Admin để được mở lại.',
      };
    }

    const timestamp = nowFormatted();
    setState((prev) => ({
      ...prev,
      currentMemberId: found.id,
      members: prev.members.map((m) =>
        m.id === found.id ? { ...m, lastActiveAt: timestamp } : m,
      ),
    }));

    return { ok: true, data: found };
  };

  const logoutMember = () => {
    setState((prev) => ({ ...prev, currentMemberId: null }));
  };

  const loginAdmin = (email: string, password: string): ActionResult => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ email và mật khẩu.' };
    }
    if (
      email.trim().toLowerCase() !== 'admin@ielts.local' ||
      password !== 'admin123'
    ) {
      return {
        ok: false,
        error:
          'Email hoặc mật khẩu chưa đúng (Giai đoạn 1 dùng tài khoản mẫu bên dưới).',
      };
    }
    setState((prev) => ({ ...prev, isAdminLoggedIn: true }));
    return { ok: true };
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, isAdminLoggedIn: false }));
  };

  const submitObjectiveAttempt = (
    testId: string,
    answers: Record<string, string>,
    timeSpentSeconds: number,
  ): AttemptRecord | null => {
    const test = state.tests.find((t) => t.id === testId);
    if (!test || !currentMember) return null;

    let correctCount = 0;
    for (const q of test.questions) {
      const userAns = answers[q.id] ?? '';
      if (normalizeAnswer(userAns) === normalizeAnswer(q.correctAnswer)) {
        correctCount += 1;
      }
    }

    const record: AttemptRecord = {
      id: `att-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      skill: test.skill,
      memberId: currentMember.id,
      memberName: currentMember.fullName,
      submittedAt: nowFormatted(),
      timeSpentSeconds,
      totalQuestions: test.questions.length,
      correctCount,
      answers,
    };

    setState((prev) => ({
      ...prev,
      attempts: [record, ...prev.attempts],
    }));

    return record;
  };

  const submitWritingAttempt = (
    testId: string,
    writingText: string,
    timeSpentSeconds: number,
  ): AttemptRecord | null => {
    const test = state.tests.find((t) => t.id === testId);
    if (!test || !currentMember) return null;

    const record: AttemptRecord = {
      id: `att-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      skill: 'writing',
      memberId: currentMember.id,
      memberName: currentMember.fullName,
      submittedAt: nowFormatted(),
      timeSpentSeconds,
      totalQuestions: 0,
      correctCount: 0,
      answers: {},
      writingText,
      writingWordCount: countWords(writingText),
      writingStatus: 'pending_review',
    };

    setState((prev) => ({
      ...prev,
      attempts: [record, ...prev.attempts],
    }));

    return record;
  };

  const createMember = (input: {
    fullName: string;
    customCode: string;
    targetBand: string;
  }): ActionResult<Member> => {
    const fullName = input.fullName.trim();
    const customCode = input.customCode.trim();
    if (!fullName) {
      return { ok: false, error: 'Vui lòng nhập họ tên học viên.' };
    }
    if (customCode.length < 6) {
      return {
        ok: false,
        error: 'Mã truy cập phải có tối thiểu 6 ký tự để bảo mật.',
      };
    }
    if (/\s/.test(customCode)) {
      return { ok: false, error: 'Mã truy cập không nên chứa khoảng trắng.' };
    }
    const duplicated = state.members.some(
      (m) => m.mockCode.toLowerCase() === customCode.toLowerCase(),
    );
    if (duplicated) {
      return {
        ok: false,
        error: 'Mã này đã được cấp cho một học viên khác. Hãy chọn mã khác.',
      };
    }

    const newMember: Member = {
      id: `mem-${Date.now()}`,
      fullName,
      mockCode: customCode,
      codeLength: customCode.length,
      status: 'active',
      targetBand: input.targetBand || '6.5',
      createdAt: nowFormatted().slice(0, 10),
      lastActiveAt: 'Chưa đăng nhập',
    };

    setState((prev) => ({
      ...prev,
      members: [newMember, ...prev.members],
    }));

    return { ok: true, data: newMember };
  };

  const updateMemberCode = (memberId: string, newCode: string): ActionResult => {
    const trimmed = newCode.trim();
    if (trimmed.length < 6) {
      return { ok: false, error: 'Mã mới phải có tối thiểu 6 ký tự.' };
    }
    if (/\s/.test(trimmed)) {
      return { ok: false, error: 'Mã mới không được chứa khoảng trắng.' };
    }
    const duplicated = state.members.some(
      (m) =>
        m.id !== memberId &&
        m.mockCode.toLowerCase() === trimmed.toLowerCase(),
    );
    if (duplicated) {
      return { ok: false, error: 'Mã này đã trùng với học viên khác.' };
    }

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId
          ? { ...m, mockCode: trimmed, codeLength: trimmed.length }
          : m,
      ),
    }));

    return { ok: true };
  };

  const toggleMemberStatus = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId
          ? { ...m, status: m.status === 'active' ? 'locked' : 'active' }
          : m,
      ),
    }));
  };

  const simulateAiUpload = (input: {
    fileName: string;
    fileType: 'PDF' | 'DOCX' | 'IMAGE';
    fileSizeLabel: string;
    skill: SkillType;
  }) => {
    const testId = `test-ai-${Date.now()}`;
    const materialId = `mat-${Date.now()}`;
    const baseName = input.fileName.replace(/\.[^/.]+$/, '');

    const draftTest: IeltsTest =
      input.skill === 'writing'
        ? {
            id: testId,
            title: `Writing (AI trích xuất): ${baseName}`,
            skill: 'writing',
            level: 'Band 6.5 – 7.5',
            durationMinutes: 40,
            description: `Đề Writing được AI trích xuất từ tài liệu ${input.fileName}.`,
            status: 'draft',
            createdAt: nowFormatted().slice(0, 10),
            questions: [],
            writingPrompt: {
              taskLabel: 'IELTS Writing Task 2',
              promptText: `Nội dung đề bài mẫu được AI nhận diện từ file "${input.fileName}". Admin có thể chỉnh sửa lại đề bài chính xác tại mục Duyệt câu hỏi trước khi xuất bản.`,
              minWords: 250,
              instructions:
                'Viết tối thiểu 250 từ trong 40 phút. Bài làm sẽ gửi tới Admin chấm thủ công.',
            },
          }
        : {
            id: testId,
            title: `${
              input.skill === 'reading' ? 'Reading' : 'Listening'
            } (AI trích xuất): ${baseName}`,
            skill: input.skill,
            level: 'Band 6.0 – 7.0',
            durationMinutes: input.skill === 'reading' ? 20 : 12,
            description: `Bài luyện tập được AI phân tích từ ${input.fileName}. Đang ở trạng thái Nháp chờ Admin duyệt.`,
            status: 'draft',
            createdAt: nowFormatted().slice(0, 10),
            passage: {
              id: `pas-${Date.now()}`,
              title: `Nội dung trích xuất từ ${input.fileName}`,
              subtitle: 'Admin có thể chỉnh sửa đoạn văn và câu hỏi trước khi xuất bản',
              paragraphs:
                input.skill === 'reading'
                  ? [
                      `A. Đây là đoạn văn mẫu được AI mô phỏng trích xuất từ tài liệu "${input.fileName}". Ở Giai đoạn 3, Gemini API sẽ đọc nội dung thật của PDF/DOCX/ảnh và điền chính xác toàn bộ bài đọc vào đây.`,
                      'B. Bạn có thể bấm sang mục "Duyệt câu hỏi AI" để thử sửa nội dung câu hỏi, đáp án đúng và giải thích.',
                    ]
                  : [],
              audioDurationSeconds: input.skill === 'listening' ? 120 : undefined,
              transcript:
                input.skill === 'listening'
                  ? `Transcript mô phỏng từ tài liệu "${input.fileName}".`
                  : undefined,
            },
            questions: [
              {
                id: `q-ai-${Date.now()}-1`,
                order: 1,
                type: 'multiple_choice',
                prompt: `Sample AI-extracted question 1 from ${input.fileName}?`,
                options: ['Option A', 'Option B', 'Option C', 'Option D'],
                correctAnswer: 'Option A',
                explanation:
                  'Giải thích mẫu do AI gợi ý — Admin có thể sửa lại cho chuẩn xác.',
              },
              {
                id: `q-ai-${Date.now()}-2`,
                order: 2,
                type: 'fill_blank',
                prompt: 'AI detected gap-fill item: The study lasted ______ months.',
                wordLimitNote: 'ONE WORD AND/OR A NUMBER',
                correctAnswer: '6',
                explanation: 'Thông tin mẫu trong đoạn văn gốc.',
              },
            ],
          };

    const material: MaterialItem = {
      id: materialId,
      fileName: input.fileName,
      fileType: input.fileType,
      fileSizeLabel: input.fileSizeLabel,
      skill: input.skill,
      uploadedAt: nowFormatted(),
      aiStatus: 'needs_review',
      linkedTestId: testId,
    };

    setState((prev) => ({
      ...prev,
      materials: [material, ...prev.materials],
      tests: [draftTest, ...prev.tests],
    }));

    return { material, draftTest };
  };

  const updateTest = (updated: IeltsTest) => {
    setState((prev) => ({
      ...prev,
      tests: prev.tests.map((t) => (t.id === updated.id ? updated : t)),
    }));
  };

  const toggleTestStatus = (testId: string) => {
    setState((prev) => {
      const nextTests = prev.tests.map((t) =>
        t.id === testId
          ? {
              ...t,
              status:
                t.status === 'published'
                  ? ('draft' as const)
                  : ('published' as const),
            }
          : t,
      );
      const target = nextTests.find((t) => t.id === testId);
      const nextMaterials = prev.materials.map((m) =>
        m.linkedTestId === testId && target
          ? {
              ...m,
              aiStatus:
                target.status === 'published'
                  ? ('published' as const)
                  : ('needs_review' as const),
            }
          : m,
      );
      return { ...prev, tests: nextTests, materials: nextMaterials };
    });
  };

  const deleteTest = (testId: string) => {
    setState((prev) => ({
      ...prev,
      tests: prev.tests.filter((t) => t.id !== testId),
      materials: prev.materials.filter((m) => m.linkedTestId !== testId),
    }));
  };

  const gradeWritingAttempt = (
    attemptId: string,
    band: string,
    feedback: string,
  ) => {
    setState((prev) => ({
      ...prev,
      attempts: prev.attempts.map((a) =>
        a.id === attemptId
          ? {
              ...a,
              writingStatus: 'graded',
              writingBand: band,
              adminFeedback: feedback,
            }
          : a,
      ),
    }));
  };

  const resetDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
  };

  return (
    <AppStateContext.Provider
      value={{
        members: state.members,
        tests: state.tests,
        attempts: state.attempts,
        materials: state.materials,
        currentMember,
        isAdminLoggedIn: state.isAdminLoggedIn,
        loginWithAccessCode,
        logoutMember,
        loginAdmin,
        logoutAdmin,
        submitObjectiveAttempt,
        submitWritingAttempt,
        createMember,
        updateMemberCode,
        toggleMemberStatus,
        simulateAiUpload,
        updateTest,
        toggleTestStatus,
        deleteTest,
        gradeWritingAttempt,
        resetDemoData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState phải được dùng bên trong AppStateProvider');
  }
  return ctx;
}
