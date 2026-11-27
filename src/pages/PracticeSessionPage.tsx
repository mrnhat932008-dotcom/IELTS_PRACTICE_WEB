import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  countWords,
  formatCountdown,
  questionTypeLabel,
  skillLabel,
} from '../utils/formatters';

export default function PracticeSessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    currentMember,
    tests,
    submitObjectiveAttempt,
    submitWritingAttempt,
  } = useAppState();

  const test = useMemo(() => tests.find((t) => t.id === id), [tests, id]);

  const totalSeconds = (test?.durationMinutes ?? 20) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writingText, setWritingText] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // State cho trình phát Audio mô phỏng (Listening)
  const audioTotal = test?.passage?.audioDurationSeconds ?? 90;
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrent, setAudioCurrent] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  const submittedRef = useRef(false);

  useEffect(() => {
    setSecondsLeft(totalSeconds);
    setAnswers({});
    setWritingText('');
    setAudioCurrent(0);
    setIsPlayingAudio(false);
    setHasSubmitted(false);
    submittedRef.current = false;
  }, [test?.id, totalSeconds]);

  const handleFinalSubmit = useCallback(() => {
    if (!test || submittedRef.current) return;
    submittedRef.current = true;
    setHasSubmitted(true);

    const timeSpent = Math.max(1, totalSeconds - secondsLeft);
    const attempt =
      test.skill === 'writing'
        ? submitWritingAttempt(test.id, writingText, timeSpent)
        : submitObjectiveAttempt(test.id, answers, timeSpent);

    if (attempt) {
      navigate(`/result/${attempt.id}`, { replace: true });
    } else {
      navigate('/practice', { replace: true });
    }
  }, [
    test,
    totalSeconds,
    secondsLeft,
    writingText,
    answers,
    submitWritingAttempt,
    submitObjectiveAttempt,
    navigate,
  ]);

  // Đồng hồ đếm ngược chính
  useEffect(() => {
    if (!test || hasSubmitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [test, hasSubmitted]);

  // Tự động nộp khi đồng hồ về 00:00
  useEffect(() => {
    if (secondsLeft === 0 && test && !submittedRef.current) {
      handleFinalSubmit();
    }
  }, [secondsLeft, test, handleFinalSubmit]);

  // Mô phỏng tiến trình Audio cho Listening
  useEffect(() => {
    if (!isPlayingAudio) return;
    const timer = window.setInterval(() => {
      setAudioCurrent((prev) => {
        if (prev + 1 >= audioTotal) {
          setIsPlayingAudio(false);
          return audioTotal;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlayingAudio, audioTotal]);

  if (!currentMember) {
    return <Navigate to="/" replace />;
  }

  if (!test) {
    return (
      <div className="container" style={{ padding: '48px 20px' }}>
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <h2>Không tìm thấy bài luyện tập</h2>
          <Link to="/practice" className="btn btn-primary">
            Quay lại danh sách bài
          </Link>
        </div>
      </div>
    );
  }

  const answeredCount = test.questions.filter(
    (q) => (answers[q.id] ?? '').trim().length > 0,
  ).length;
  const wordCount = countWords(writingText);
  const isUrgent = secondsLeft <= 300;

  return (
    <div className="page-shell">
      <header className="practice-header">
        <div className="container practice-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link to="/practice" className="btn btn-ghost btn-sm">
              <ArrowLeft size={16} />
              Danh sách
            </Link>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`badge badge-${test.skill}`}>
                  {skillLabel(test.skill)}
                </span>
                <strong style={{ fontSize: '0.98rem' }}>{test.title}</strong>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
                Thí sinh: {currentMember.fullName}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              className={`timer-pill ${isUrgent ? 'urgent' : ''}`}
              title="Đồng hồ đếm ngược"
            >
              <Clock size={17} />
              <span>{formatCountdown(secondsLeft)}</span>
            </div>

            <button
              type="button"
              className="btn btn-success"
              onClick={() => setConfirmOpen(true)}
            >
              <Send size={16} />
              Nộp bài
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {test.skill === 'reading' && (
            <div className="practice-split">
              <section className="passage-pane">
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'var(--primary)',
                    marginBottom: 6,
                  }}
                >
                  Reading Passage
                </div>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.25rem' }}>
                  {test.passage?.title}
                </h2>
                {test.passage?.subtitle && (
                  <p
                    style={{
                      margin: '0 0 18px',
                      color: 'var(--text-muted)',
                      fontStyle: 'italic',
                    }}
                  >
                    {test.passage.subtitle}
                  </p>
                )}
                {test.passage?.paragraphs.map((p, idx) => (
                  <p key={idx} className="passage-paragraph">
                    {p}
                  </p>
                ))}
              </section>

              <section className="questions-pane">
                <div className="card" style={{ padding: 16 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 10,
                      fontSize: '0.88rem',
                    }}
                  >
                    <strong>
                      Tiến độ: {answeredCount}/{test.questions.length} câu đã
                      trả lời
                    </strong>
                    <span style={{ color: 'var(--text-light)' }}>
                      Bấm số câu để cuộn nhanh
                    </span>
                  </div>
                  <div className="question-nav-dots">
                    {test.questions.map((q) => {
                      const isDone = (answers[q.id] ?? '').trim().length > 0;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          className={`q-dot ${isDone ? 'answered' : ''}`}
                          onClick={() => {
                            document
                              .getElementById(`question-${q.id}`)
                              ?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              });
                          }}
                        >
                          {q.order}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {test.questions.map((q) => (
                  <div
                    key={q.id}
                    id={`question-${q.id}`}
                    className="question-card"
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        marginBottom: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span className="badge badge-neutral">
                        Câu {q.order}
                      </span>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-light)',
                        }}
                      >
                        {questionTypeLabel(q.type)}
                      </span>
                    </div>

                    <p style={{ margin: '0 0 10px', fontWeight: 600 }}>
                      {q.prompt}
                    </p>

                    {q.type === 'multiple_choice' &&
                      q.options?.map((opt) => {
                        const selected = answers[q.id] === opt;
                        return (
                          <label
                            key={opt}
                            className={`option-label ${selected ? 'selected' : ''}`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selected}
                              onChange={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt,
                                }))
                              }
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}

                    {q.type === 'true_false_not_given' &&
                      ['TRUE', 'FALSE', 'NOT GIVEN'].map((choice) => {
                        const selected = answers[q.id] === choice;
                        return (
                          <label
                            key={choice}
                            className={`option-label ${selected ? 'selected' : ''}`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selected}
                              onChange={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: choice,
                                }))
                              }
                            />
                            <span style={{ fontWeight: 600 }}>{choice}</span>
                          </label>
                        );
                      })}

                    {q.type === 'fill_blank' && (
                      <div>
                        {q.wordLimitNote && (
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--warning)',
                              fontWeight: 600,
                              marginBottom: 6,
                            }}
                          >
                            {q.wordLimitNote}
                          </div>
                        )}
                        <input
                          type="text"
                          className="input"
                          placeholder="Nhập đáp án của bạn..."
                          value={answers[q.id] ?? ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                        />
                      </div>
                    )}
                  </div>
                ))}
              </section>
            </div>
          )}

          {test.skill === 'listening' && (
            <div style={{ maxWidth: 860, margin: '0 auto' }}>
              <div className="audio-player-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                    marginBottom: 14,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Headphones size={22} />
                    <div>
                      <div style={{ fontWeight: 700 }}>
                        {test.passage?.title ?? 'File nghe IELTS'}
                      </div>
                      <div style={{ fontSize: '0.84rem', opacity: 0.85 }}>
                        {test.passage?.subtitle}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {formatCountdown(audioCurrent)} /{' '}
                    {formatCountdown(audioTotal)}
                  </span>
                </div>

                <div
                  className="audio-progress-track"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.min(
                      1,
                      Math.max(0, (e.clientX - rect.left) / rect.width),
                    );
                    setAudioCurrent(Math.round(ratio * audioTotal));
                  }}
                >
                  <div
                    className="audio-progress-fill"
                    style={{
                      width: `${Math.min(100, (audioCurrent / audioTotal) * 100)}%`,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 14,
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setIsPlayingAudio((p) => !p)}
                    >
                      {isPlayingAudio ? <Pause size={15} /> : <Play size={15} />}
                      {isPlayingAudio ? 'Tạm dừng' : 'Phát audio (Mô phỏng)'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setIsPlayingAudio(false);
                        setAudioCurrent(0);
                      }}
                    >
                      <RotateCcw size={15} />
                      Nghe lại từ đầu
                    </button>
                  </div>

                  {test.passage?.transcript && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowTranscript((s) => !s)}
                    >
                      <FileText size={15} />
                      {showTranscript
                        ? 'Ẩn lời thoại mẫu'
                        : 'Xem lời thoại (để test GĐ1)'}
                    </button>
                  )}
                </div>

                {showTranscript && test.passage?.transcript && (
                  <pre
                    style={{
                      marginTop: 14,
                      padding: 12,
                      borderRadius: 8,
                      background: 'rgba(15, 23, 42, 0.55)',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'inherit',
                      fontSize: '0.88rem',
                      lineHeight: 1.6,
                    }}
                  >
                    {test.passage.transcript}
                  </pre>
                )}
              </div>

              <div className="questions-pane">
                {test.questions.map((q) => (
                  <div key={q.id} className="question-card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 8,
                      }}
                    >
                      <span className="badge badge-neutral">Câu {q.order}</span>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-light)',
                        }}
                      >
                        {questionTypeLabel(q.type)}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px', fontWeight: 600 }}>
                      {q.prompt}
                    </p>

                    {q.type === 'multiple_choice' &&
                      q.options?.map((opt) => {
                        const selected = answers[q.id] === opt;
                        return (
                          <label
                            key={opt}
                            className={`option-label ${selected ? 'selected' : ''}`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selected}
                              onChange={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt,
                                }))
                              }
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}

                    {q.type === 'fill_blank' && (
                      <div>
                        {q.wordLimitNote && (
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--warning)',
                              fontWeight: 600,
                              marginBottom: 6,
                            }}
                          >
                            {q.wordLimitNote}
                          </div>
                        )}
                        <input
                          type="text"
                          className="input"
                          placeholder="Nhập từ bạn nghe được..."
                          value={answers[q.id] ?? ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {test.skill === 'writing' && test.writingPrompt && (
            <div className="practice-split">
              <section className="passage-pane">
                <span className="badge badge-writing" style={{ marginBottom: 10 }}>
                  {test.writingPrompt.taskLabel}
                </span>
                <h2 style={{ margin: '0 0 12px', fontSize: '1.2rem' }}>
                  Đề bài viết
                </h2>
                <div
                  style={{
                    background: 'var(--surface-muted)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 16,
                    whiteSpace: 'pre-line',
                    fontWeight: 500,
                    lineHeight: 1.7,
                  }}
                >
                  {test.writingPrompt.promptText}
                </div>
                <p
                  style={{
                    marginTop: 14,
                    fontSize: '0.9rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  {test.writingPrompt.instructions}
                </p>
              </section>

              <section className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  <strong>Bài viết của bạn</strong>
                  <span
                    className={`badge ${
                      wordCount >= test.writingPrompt.minWords
                        ? 'badge-success'
                        : 'badge-neutral'
                    }`}
                  >
                    {wordCount} / {test.writingPrompt.minWords} từ tối thiểu
                  </span>
                </div>

                <textarea
                  className="textarea"
                  rows={16}
                  placeholder="Viết bài luận tiếng Anh của bạn tại đây..."
                  value={writingText}
                  onChange={(e) => setWritingText(e.target.value)}
                  style={{ lineHeight: 1.65, resize: 'vertical' }}
                />

                <div
                  style={{
                    marginTop: 12,
                    fontSize: '0.84rem',
                    color: 'var(--text-light)',
                  }}
                >
                  Writing không dùng AI chấm tự động — bài sau khi nộp sẽ chuyển
                  cho Admin đọc và chấm điểm trực tiếp.
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      {confirmOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 10,
              }}
            >
              {test.skill === 'writing' ? (
                <CheckCircle2 size={22} color="var(--success)" />
              ) : (
                <AlertTriangle size={22} color="var(--warning)" />
              )}
              <h3 style={{ margin: 0 }}>Xác nhận nộp bài?</h3>
            </div>

            {test.skill === 'writing' ? (
              <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
                Bạn đã viết <strong>{wordCount} từ</strong> (còn{' '}
                <strong>{formatCountdown(secondsLeft)}</strong>). Sau khi nộp,
                bài sẽ được lưu để Admin chấm thủ công.
              </p>
            ) : (
              <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
                Bạn đã trả lời{' '}
                <strong>
                  {answeredCount}/{test.questions.length} câu
                </strong>{' '}
                (còn <strong>{formatCountdown(secondsLeft)}</strong>). Sau khi
                nộp, hệ thống sẽ chấm điểm và hiển thị các câu sai kèm giải
                thích.
              </p>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 10,
                marginTop: 20,
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmOpen(false)}
              >
                Làm tiếp
              </button>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => {
                  setConfirmOpen(false);
                  handleFinalSubmit();
                }}
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
