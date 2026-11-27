import { FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  PenTool,
  Trash2,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { formatDurationVietnamese, skillLabel } from '../utils/formatters';

export default function AdminMaterialsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab =
    searchParams.get('tab') === 'writing' ? 'writing' : 'materials';

  const [tab, setTab] = useState<'materials' | 'writing'>(initialTab);
  const {
    tests,
    materials,
    attempts,
    toggleTestStatus,
    deleteTest,
    gradeWritingAttempt,
  } = useAppState();

  const [gradingId, setGradingId] = useState<string | null>(null);
  const [bandInput, setBandInput] = useState('6.5');
  const [feedbackInput, setFeedbackInput] = useState('');

  const writingAttempts = attempts.filter((a) => a.skill === 'writing');
  const gradingAttempt = writingAttempts.find((a) => a.id === gradingId);

  const handleGradeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!gradingId) return;
    gradeWritingAttempt(gradingId, bandInput, feedbackInput);
    setGradingId(null);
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
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '1.5rem' }}>
            Kho tài liệu & Chấm bài Writing
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Quản lý tài liệu đã tải lên, trạng thái bài luyện tập và chấm bài
            Writing thủ công cho học viên.
          </p>
        </div>

        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${tab === 'materials' ? 'active' : ''}`}
            onClick={() => {
              setTab('materials');
              setSearchParams({});
            }}
          >
            <FileText size={14} style={{ marginRight: 6 }} />
            Bài luyện & Tài liệu ({tests.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${tab === 'writing' ? 'active' : ''}`}
            onClick={() => {
              setTab('writing');
              setSearchParams({ tab: 'writing' });
            }}
          >
            <PenTool size={14} style={{ marginRight: 6 }} />
            Chấm bài Writing ({writingAttempts.length})
          </button>
        </div>
      </div>

      {tab === 'materials' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>
              Danh sách bài luyện tập ({tests.length})
            </h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tên bài luyện tập</th>
                    <th>Kỹ năng</th>
                    <th>Thời lượng</th>
                    <th>Trạng thái</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {tests.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{t.title}</div>
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-light)',
                          }}
                        >
                          {t.skill === 'writing'
                            ? `Tối thiểu ${t.writingPrompt?.minWords ?? 250} từ`
                            : `${t.questions.length} câu hỏi`}{' '}
                          • Tạo ngày {t.createdAt}
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${t.skill}`}>
                          {skillLabel(t.skill)}
                        </span>
                      </td>
                      <td>{t.durationMinutes} phút</td>
                      <td>
                        {t.status === 'published' ? (
                          <span className="badge badge-success">
                            Đã xuất bản
                          </span>
                        ) : (
                          <span className="badge badge-neutral">Bản nháp</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            display: 'inline-flex',
                            gap: 8,
                            justifyContent: 'flex-end',
                          }}
                        >
                          <Link
                            to={`/admin/questions?testId=${t.id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            <Edit3 size={14} />
                            Sửa câu hỏi
                          </Link>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => toggleTestStatus(t.id)}
                          >
                            {t.status === 'published' ? (
                              <>
                                <EyeOff size={14} /> Ẩn bài
                              </>
                            ) : (
                              <>
                                <Eye size={14} /> Xuất bản
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--danger)' }}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Xóa bài "${t.title}" khỏi dữ liệu mẫu?`,
                                )
                              ) {
                                deleteTest(t.id);
                              }
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>
              Tài liệu nguồn đã tải lên ({materials.length})
            </h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tên file</th>
                    <th>Định dạng</th>
                    <th>Dung lượng</th>
                    <th>Kỹ năng</th>
                    <th>Ngày tải</th>
                    <th>Trạng thái AI</th>
                  </tr>
                </thead>
                <tbody>
                  {materials.map((mat) => (
                    <tr key={mat.id}>
                      <td style={{ fontWeight: 600 }}>{mat.fileName}</td>
                      <td>
                        <span className="badge badge-neutral">
                          {mat.fileType}
                        </span>
                      </td>
                      <td>{mat.fileSizeLabel}</td>
                      <td>
                        <span className={`badge badge-${mat.skill}`}>
                          {skillLabel(mat.skill)}
                        </span>
                      </td>
                      <td>{mat.uploadedAt}</td>
                      <td>
                        {mat.aiStatus === 'published' ? (
                          <span className="badge badge-success">
                            Đã xuất bản
                          </span>
                        ) : (
                          <span className="badge badge-writing">
                            Chờ Admin duyệt
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>
            Bài viết Writing học viên đã nộp
          </h2>
          {writingAttempts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>
              Chưa có bài Writing nào được nộp.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {writingAttempts.map((att) => (
                <div
                  key={att.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 16,
                    background: 'var(--surface-muted)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      flexWrap: 'wrap',
                      marginBottom: 10,
                    }}
                  >
                    <div>
                      <strong>{att.memberName}</strong> — {att.testTitle}
                      <div
                        style={{
                          fontSize: '0.82rem',
                          color: 'var(--text-light)',
                        }}
                      >
                        Nộp lúc {att.submittedAt} •{' '}
                        {att.writingWordCount ?? 0} từ • Làm trong{' '}
                        {formatDurationVietnamese(att.timeSpentSeconds)}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {att.writingStatus === 'graded' ? (
                        <span className="badge badge-success">
                          <CheckCircle2 size={14} /> Đã chấm: Band{' '}
                          {att.writingBand}
                        </span>
                      ) : (
                        <span className="badge badge-writing">
                          Chờ Admin chấm
                        </span>
                      )}

                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setGradingId(att.id);
                          setBandInput(att.writingBand ?? '6.5');
                          setFeedbackInput(att.adminFeedback ?? '');
                        }}
                      >
                        <PenTool size={14} />
                        {att.writingStatus === 'graded'
                          ? 'Sửa điểm & nhận xét'
                          : 'Đọc & Chấm điểm'}
                      </button>
                    </div>
                  </div>

                  {att.adminFeedback && (
                    <div
                      style={{
                        background: '#fff',
                        border: '1px solid #a7f3d0',
                        borderRadius: 8,
                        padding: '8px 12px',
                        fontSize: '0.88rem',
                      }}
                    >
                      <strong>Nhận xét đã lưu:</strong> {att.adminFeedback}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {gradingAttempt && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 680 }}>
            <h3 style={{ margin: '0 0 6px' }}>
              Chấm bài Writing — {gradingAttempt.memberName}
            </h3>
            <p
              style={{
                margin: '0 0 12px',
                fontSize: '0.86rem',
                color: 'var(--text-muted)',
              }}
            >
              {gradingAttempt.testTitle} • {gradingAttempt.writingWordCount ?? 0}{' '}
              từ
            </p>

            <div
              style={{
                maxHeight: 240,
                overflowY: 'auto',
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: 14,
                whiteSpace: 'pre-wrap',
                lineHeight: 1.65,
                fontSize: '0.92rem',
                marginBottom: 16,
              }}
            >
              {gradingAttempt.writingText}
            </div>

            <form onSubmit={handleGradeSubmit}>
              <div className="form-group">
                <label className="form-label">Điểm Band (Chấm tay)</label>
                <select
                  className="select"
                  value={bandInput}
                  onChange={(e) => setBandInput(e.target.value)}
                >
                  {[
                    '5.0',
                    '5.5',
                    '6.0',
                    '6.5',
                    '7.0',
                    '7.5',
                    '8.0',
                    '8.5',
                    '9.0',
                  ].map((b) => (
                    <option key={b} value={b}>
                      Band {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Nhận xét gửi học viên</label>
                <textarea
                  className="textarea"
                  rows={4}
                  placeholder="Nhận xét về Task Response, Coherence, Từ vựng, Ngữ pháp..."
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setGradingId(null)}
                >
                  Đóng
                </button>
                <button type="submit" className="btn btn-success">
                  Lưu điểm & Nhận xét
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
