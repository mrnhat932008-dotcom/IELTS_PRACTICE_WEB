import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileCheck2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  formatDurationVietnamese,
  normalizeAnswer,
  skillLabel,
} from '../utils/formatters';

export default function ResultPage() {
  const { id } = useParams();
  const { currentMember, attempts, tests } = useAppState();
  const [filterMode, setFilterMode] = useState<'all' | 'wrong'>('wrong');

  const attempt = useMemo(
    () => attempts.find((a) => a.id === id),
    [attempts, id],
  );
  const test = useMemo(
    () => tests.find((t) => t.id === attempt?.testId),
    [tests, attempt?.testId],
  );

  if (!currentMember) {
    return <Navigate to="/" replace />;
  }

  if (!attempt || !test) {
    return (
      <div className="container" style={{ padding: '48px 20px' }}>
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <h2>Không tìm thấy kết quả bài làm</h2>
          <Link to="/practice" className="btn btn-primary">
            Về danh sách bài luyện
          </Link>
        </div>
      </div>
    );
  }

  const accuracy =
    attempt.totalQuestions > 0
      ? Math.round((attempt.correctCount / attempt.totalQuestions) * 100)
      : 0;
  const wrongCount = Math.max(0, attempt.totalQuestions - attempt.correctCount);

  const visibleQuestions = test.questions.filter((q) => {
    if (filterMode === 'all') return true;
    const userAns = attempt.answers[q.id] ?? '';
    return normalizeAnswer(userAns) !== normalizeAnswer(q.correctAnswer);
  });

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/practice" className="btn btn-ghost btn-sm">
            <ArrowLeft size={16} />
            Quay lại danh sách bài
          </Link>
          <span className="badge badge-neutral">
            Học viên: {attempt.memberName}
          </span>
        </div>
      </header>

      <main className="main-content">
        <div className="container" style={{ maxWidth: 920 }}>
          <div className="card card-lg" style={{ marginBottom: 22 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <span
                  className={`badge badge-${attempt.skill}`}
                  style={{ marginBottom: 8 }}
                >
                  {skillLabel(attempt.skill)}
                </span>
                <h1 style={{ margin: '0 0 6px', fontSize: '1.4rem' }}>
                  {attempt.testTitle}
                </h1>
                <div
                  style={{
                    display: 'flex',
                    gap: 16,
                    fontSize: '0.88rem',
                    color: 'var(--text-muted)',
                    flexWrap: 'wrap',
                  }}
                >
                  <span>Nộp lúc: {attempt.submittedAt}</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Clock size={14} />
                    Thời gian làm:{' '}
                    {formatDurationVietnamese(attempt.timeSpentSeconds)}
                  </span>
                </div>
              </div>

              <Link
                to={`/practice/${attempt.testId}`}
                className="btn btn-secondary btn-sm"
              >
                <RotateCcw size={15} />
                Làm lại bài này
              </Link>
            </div>

            {attempt.skill === 'writing' ? (
              <div className="grid-3" style={{ marginTop: 20 }}>
                <div className="card" style={{ background: 'var(--surface-muted)' }}>
                  <div className="stat-label">Trạng thái chấm</div>
                  <div style={{ marginTop: 8 }}>
                    {attempt.writingStatus === 'graded' ? (
                      <span className="badge badge-success">
                        Admin đã chấm điểm
                      </span>
                    ) : (
                      <span className="badge badge-writing">
                        Đang chờ Admin đọc & chấm
                      </span>
                    )}
                  </div>
                </div>
                <div className="card" style={{ background: 'var(--surface-muted)' }}>
                  <div className="stat-label">Số từ đã viết</div>
                  <div className="stat-value">
                    {attempt.writingWordCount ?? 0} từ
                  </div>
                </div>
                <div className="card" style={{ background: 'var(--surface-muted)' }}>
                  <div className="stat-label">Điểm Band từ Admin</div>
                  <div className="stat-value" style={{ color: 'var(--primary)' }}>
                    {attempt.writingBand ?? 'Chưa có'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid-3" style={{ marginTop: 20 }}>
                <div className="card" style={{ background: 'var(--success-soft)' }}>
                  <div className="stat-label">Số câu đúng</div>
                  <div className="stat-value" style={{ color: 'var(--success)' }}>
                    {attempt.correctCount} / {attempt.totalQuestions}
                  </div>
                </div>
                <div className="card" style={{ background: 'var(--danger-soft)' }}>
                  <div className="stat-label">Số câu sai / bỏ trống</div>
                  <div className="stat-value" style={{ color: 'var(--danger)' }}>
                    {wrongCount} câu
                  </div>
                </div>
                <div className="card" style={{ background: 'var(--primary-soft)' }}>
                  <div className="stat-label">Tỷ lệ chính xác</div>
                  <div className="stat-value" style={{ color: 'var(--primary)' }}>
                    {accuracy}%
                  </div>
                </div>
              </div>
            )}
          </div>

          {attempt.skill === 'writing' ? (
            <div className="card card-lg">
              {attempt.adminFeedback && (
                <div className="alert alert-success" style={{ marginBottom: 18 }}>
                  <FileCheck2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Nhận xét của Admin:</strong>
                    <div style={{ marginTop: 4 }}>{attempt.adminFeedback}</div>
                  </div>
                </div>
              )}

              <h2 style={{ margin: '0 0 12px', fontSize: '1.12rem' }}>
                Nội dung bài viết bạn đã nộp
              </h2>
              <div
                style={{
                  background: 'var(--surface-muted)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 18,
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.72,
                }}
              >
                {attempt.writingText || '(Bài nộp trống)'}
              </div>
            </div>
          ) : (
            <div className="card card-lg">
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
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                  Chi tiết đáp án & giải thích
                </h2>
                <div className="filter-tabs">
                  <button
                    type="button"
                    className={`filter-tab ${
                      filterMode === 'wrong' ? 'active' : ''
                    }`}
                    onClick={() => setFilterMode('wrong')}
                  >
                    Chỉ xem câu sai ({wrongCount})
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${
                      filterMode === 'all' ? 'active' : ''
                    }`}
                    onClick={() => setFilterMode('all')}
                  >
                    Tất cả câu ({attempt.totalQuestions})
                  </button>
                </div>
              </div>

              {visibleQuestions.length === 0 ? (
                <div className="alert alert-success" style={{ marginBottom: 0 }}>
                  <CheckCircle2 size={18} />
                  <span>
                    Xuất sắc! Bạn không có câu nào sai trong bài này. Bấm "Tất
                    cả câu" nếu muốn xem lại giải thích từng câu.
                  </span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {visibleQuestions.map((q) => {
                    const userAns = (attempt.answers[q.id] ?? '').trim();
                    const isCorrect =
                      normalizeAnswer(userAns) ===
                      normalizeAnswer(q.correctAnswer);

                    return (
                      <div
                        key={q.id}
                        style={{
                          border: `1px solid ${
                            isCorrect ? '#a7f3d0' : '#fecaca'
                          }`,
                          background: isCorrect ? '#f0fdf4' : '#fef2f2',
                          borderRadius: 10,
                          padding: 16,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                            marginBottom: 8,
                          }}
                        >
                          <strong style={{ fontSize: '0.96rem' }}>
                            Câu {q.order}: {q.prompt}
                          </strong>
                          {isCorrect ? (
                            <span className="badge badge-success">
                              <CheckCircle2 size={14} /> Đúng
                            </span>
                          ) : (
                            <span className="badge badge-danger">
                              <XCircle size={14} /> Sai
                            </span>
                          )}
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gap: 6,
                            fontSize: '0.92rem',
                            marginBottom: 10,
                          }}
                        >
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>
                              Bạn trả lời:{' '}
                            </span>
                            <strong
                              style={{
                                color: isCorrect
                                  ? 'var(--success)'
                                  : 'var(--danger)',
                              }}
                            >
                              {userAns || '(Bỏ trống)'}
                            </strong>
                          </div>
                          {!isCorrect && (
                            <div>
                              <span style={{ color: 'var(--text-muted)' }}>
                                Đáp án đúng:{' '}
                              </span>
                              <strong style={{ color: 'var(--success)' }}>
                                {q.correctAnswer}
                              </strong>
                            </div>
                          )}
                        </div>

                        <div
                          style={{
                            background: '#fff',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            padding: '10px 12px',
                            fontSize: '0.89rem',
                            color: '#334155',
                          }}
                        >
                          <strong>Giải thích: </strong>
                          {q.explanation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
