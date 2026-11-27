import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Globe, Plus, Save, Trash2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { IeltsTest, Question, QuestionType } from '../types/ielts';
import { questionTypeLabel, skillLabel } from '../utils/formatters';

export default function AdminQuestionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tests, updateTest, toggleTestStatus } = useAppState();

  const initialTestId =
    searchParams.get('testId') ??
    tests.find((t) => t.status === 'draft')?.id ??
    tests[0]?.id ??
    '';

  const [selectedId, setSelectedId] = useState(initialTestId);
  const activeTest = tests.find((t) => t.id === selectedId) ?? tests[0];

  const [draft, setDraft] = useState<IeltsTest | null>(activeTest ?? null);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    const found = tests.find((t) => t.id === selectedId);
    setDraft(found ? structuredClone(found) : null);
  }, [selectedId, tests]);

  if (!draft) {
    return (
      <div className="card">
        Chưa có đề nào trong hệ thống. Hãy vào mục "Tải tài liệu AI" để tạo đề
        mới.
      </div>
    );
  }

  const updateQuestion = (qId: string, patch: Partial<Question>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === qId ? { ...q, ...patch } : q,
        ),
      };
    });
  };

  const addNewQuestion = () => {
    const nextOrder = draft.questions.length + 1;
    const newQ: Question = {
      id: `q-custom-${Date.now()}`,
      order: nextOrder,
      type: 'multiple_choice',
      prompt: 'Nhập nội dung câu hỏi mới...',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 'Option A',
      explanation: 'Nhập giải thích đáp án...',
    };
    setDraft((prev) =>
      prev ? { ...prev, questions: [...prev.questions, newQ] } : prev,
    );
  };

  const removeQuestion = (qId: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const filtered = prev.questions
        .filter((q) => q.id !== qId)
        .map((q, idx) => ({ ...q, order: idx + 1 }));
      return { ...prev, questions: filtered };
    });
  };

  const handleSave = () => {
    updateTest(draft);
    setSavedNotice('Đã lưu chỉnh sửa đề bài và câu hỏi.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 18,
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '1.5rem' }}>
            Kiểm tra & Chỉnh sửa câu hỏi AI
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Rà soát nội dung đề, sửa đáp án hoặc giải thích trước khi xuất bản
            cho học viên.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleSave}>
            <Save size={16} />
            Lưu thay đổi
          </button>
          <button
            type="button"
            className={`btn ${
              draft.status === 'published' ? 'btn-secondary' : 'btn-success'
            }`}
            onClick={() => {
              updateTest(draft);
              toggleTestStatus(draft.id);
            }}
          >
            <Globe size={16} />
            {draft.status === 'published'
              ? 'Chuyển về Nháp'
              : 'Xuất bản cho học viên'}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="grid-3">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Chọn bài cần duyệt / sửa</label>
            <select
              className="select"
              value={draft.id}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setSearchParams({ testId: e.target.value });
              }}
            >
              {tests.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.status === 'draft' ? 'Nháp AI' : 'Đã xuất bản'}]{' '}
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Tên bài luyện tập</label>
            <input
              type="text"
              className="input"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              Thời gian đếm ngược (phút) — {skillLabel(draft.skill)}
            </label>
            <input
              type="number"
              min={1}
              max={120}
              className="input"
              value={draft.durationMinutes}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  durationMinutes: Math.max(1, Number(e.target.value) || 1),
                })
              }
            />
          </div>
        </div>
      </div>

      {draft.skill === 'writing' && draft.writingPrompt ? (
        <div className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.1rem' }}>
            Nội dung đề Writing
          </h2>
          <div className="form-group">
            <label className="form-label">Đề bài</label>
            <textarea
              className="textarea"
              rows={6}
              value={draft.writingPrompt.promptText}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  writingPrompt: {
                    ...draft.writingPrompt!,
                    promptText: e.target.value,
                  },
                })
              }
            />
          </div>
          <div className="form-group" style={{ maxWidth: 240, marginBottom: 0 }}>
            <label className="form-label">Số từ tối thiểu</label>
            <input
              type="number"
              className="input"
              value={draft.writingPrompt.minWords}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  writingPrompt: {
                    ...draft.writingPrompt!,
                    minWords: Number(e.target.value) || 150,
                  },
                })
              }
            />
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {draft.skill === 'reading' && draft.passage && (
            <div className="card">
              <h2 style={{ margin: '0 0 10px', fontSize: '1.1rem' }}>
                Đoạn văn Reading
              </h2>
              <textarea
                className="textarea"
                rows={6}
                value={draft.passage.paragraphs.join('\n\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    passage: {
                      ...draft.passage!,
                      paragraphs: e.target.value
                        .split(/\n\s*\n/)
                        .filter((p) => p.trim().length > 0),
                    },
                  })
                }
              />
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              Danh sách câu hỏi ({draft.questions.length})
            </h2>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={addNewQuestion}
            >
              <Plus size={15} />
              Thêm câu hỏi
            </button>
          </div>

          {draft.questions.map((q) => (
            <div key={q.id} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="badge badge-neutral">Câu {q.order}</span>
                  <select
                    className="select"
                    style={{ width: 'auto', padding: '6px 10px' }}
                    value={q.type}
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        type: e.target.value as QuestionType,
                      })
                    }
                  >
                    {(
                      [
                        'multiple_choice',
                        'true_false_not_given',
                        'fill_blank',
                      ] as const
                    ).map((qt) => (
                      <option key={qt} value={qt}>
                        {questionTypeLabel(qt)}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => removeQuestion(q.id)}
                >
                  <Trash2 size={15} />
                  Xóa câu
                </button>
              </div>

              <div className="form-group">
                <label className="form-label">Nội dung câu hỏi</label>
                <input
                  type="text"
                  className="input"
                  value={q.prompt}
                  onChange={(e) =>
                    updateQuestion(q.id, { prompt: e.target.value })
                  }
                />
              </div>

              {q.type === 'multiple_choice' && (
                <div className="form-group">
                  <label className="form-label">
                    Các lựa chọn (mỗi dòng 1 phương án)
                  </label>
                  <textarea
                    className="textarea"
                    rows={4}
                    value={(q.options ?? []).join('\n')}
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        options: e.target.value.split('\n'),
                      })
                    }
                  />
                </div>
              )}

              <div className="grid-2">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Đáp án đúng</label>
                  <input
                    type="text"
                    className="input"
                    value={q.correctAnswer}
                    onChange={(e) =>
                      updateQuestion(q.id, { correctAnswer: e.target.value })
                    }
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Giải thích cho học viên</label>
                  <input
                    type="text"
                    className="input"
                    value={q.explanation}
                    onChange={(e) =>
                      updateQuestion(q.id, { explanation: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
