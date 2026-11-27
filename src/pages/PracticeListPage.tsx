import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  FileText,
  Headphones,
  History,
  LogOut,
  PenTool,
  Play,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SkillType } from '../types/ielts';
import { formatDurationVietnamese, skillLabel } from '../utils/formatters';

export default function PracticeListPage() {
  const navigate = useNavigate();
  const { currentMember, tests, attempts, logoutMember } = useAppState();
  const [skillFilter, setSkillFilter] = useState<'all' | SkillType>('all');

  const publishedTests = useMemo(
    () =>
      tests.filter(
        (t) =>
          t.status === 'published' &&
          (skillFilter === 'all' || t.skill === skillFilter),
      ),
    [tests, skillFilter],
  );

  const memberAttempts = useMemo(
    () =>
      currentMember
        ? attempts.filter((a) => a.memberId === currentMember.id)
        : [],
    [attempts, currentMember],
  );

  if (!currentMember) {
    return <Navigate to="/" replace />;
  }

  const renderSkillIcon = (skill: SkillType) => {
    if (skill === 'reading') return <BookOpen size={15} />;
    if (skill === 'listening') return <Headphones size={15} />;
    return <PenTool size={15} />;
  };

  return (
    <div className="page-shell">
      <div className="mvp-banner">
        Đang xem giao diện học viên với dữ liệu mẫu (Giai đoạn 1).
      </div>

      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/practice" className="brand">
            <span className="brand-icon">
              <BookOpen size={20} />
            </span>
            <span>IELTS Practice</span>
          </Link>

          <div className="topbar-actions">
            <span className="badge badge-neutral">
              <UserCheck size={14} />
              {currentMember.fullName} (Mục tiêu {currentMember.targetBand})
            </span>
            <Link to="/admin/login" className="btn btn-ghost btn-sm">
              <ShieldCheck size={16} />
              Admin
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                logoutMember();
                navigate('/');
              }}
            >
              <LogOut size={15} />
              Thoát mã
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 16,
              flexWrap: 'wrap',
              marginBottom: 22,
            }}
          >
            <div>
              <h1 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>
                Danh sách bài luyện tập
              </h1>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Chọn kỹ năng Reading, Listening hoặc Writing để bắt đầu tính giờ
                làm bài.
              </p>
            </div>

            <div className="filter-tabs">
              {(
                [
                  ['all', 'Tất cả kỹ năng'],
                  ['reading', 'Reading'],
                  ['listening', 'Listening'],
                  ['writing', 'Writing'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-tab ${skillFilter === key ? 'active' : ''}`}
                  onClick={() => setSkillFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {publishedTests.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              Chưa có bài luyện tập nào trong mục này.
            </div>
          ) : (
            <div className="grid-2" style={{ marginBottom: 32 }}>
              {publishedTests.map((test) => (
                <article
                  key={test.id}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 10,
                      }}
                    >
                      <span className={`badge badge-${test.skill}`}>
                        {renderSkillIcon(test.skill)}
                        {skillLabel(test.skill)}
                      </span>
                      <span className="badge badge-neutral">{test.level}</span>
                    </div>

                    <h2 style={{ margin: '0 0 8px', fontSize: '1.12rem' }}>
                      {test.title}
                    </h2>
                    <p
                      style={{
                        margin: 0,
                        color: 'var(--text-muted)',
                        fontSize: '0.92rem',
                      }}
                    >
                      {test.description}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      paddingTop: 14,
                      borderTop: '1px solid var(--border)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        gap: 14,
                        fontSize: '0.86rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <Clock size={15} />
                        {test.durationMinutes} phút
                      </span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <FileText size={15} />
                        {test.skill === 'writing'
                          ? `Tối thiểu ${test.writingPrompt?.minWords ?? 250} từ`
                          : `${test.questions.length} câu hỏi`}
                      </span>
                    </div>

                    <Link
                      to={`/practice/${test.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      <Play size={15} />
                      Làm bài ngay
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <section className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 14,
              }}
            >
              <History size={20} color="var(--primary)" />
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                Lịch sử làm bài của {currentMember.fullName}
              </h2>
            </div>

            {memberAttempts.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Bạn chưa nộp bài nào. Hãy chọn một bài ở trên để bắt đầu.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Bài luyện tập</th>
                      <th>Kỹ năng</th>
                      <th>Thời gian nộp</th>
                      <th>Thời lượng làm</th>
                      <th>Kết quả</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberAttempts.map((att) => (
                      <tr key={att.id}>
                        <td style={{ fontWeight: 600 }}>{att.testTitle}</td>
                        <td>
                          <span className={`badge badge-${att.skill}`}>
                            {skillLabel(att.skill)}
                          </span>
                        </td>
                        <td>{att.submittedAt}</td>
                        <td>{formatDurationVietnamese(att.timeSpentSeconds)}</td>
                        <td>
                          {att.skill === 'writing' ? (
                            att.writingStatus === 'graded' ? (
                              <span className="badge badge-success">
                                Band {att.writingBand}
                              </span>
                            ) : (
                              <span className="badge badge-neutral">
                                Chờ Admin chấm
                              </span>
                            )
                          ) : (
                            <span className="badge badge-success">
                              {att.correctCount}/{att.totalQuestions} câu đúng
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link
                            to={`/result/${att.id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            Xem chi tiết
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
