import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  PenTool,
  Upload,
  Users,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { formatDurationVietnamese, skillLabel } from '../utils/formatters';

export default function AdminDashboardPage() {
  const { members, tests, attempts } = useAppState();

  const activeMembers = members.filter((m) => m.status === 'active').length;
  const publishedTests = tests.filter((t) => t.status === 'published').length;
  const draftTests = tests.filter((t) => t.status === 'draft').length;
  const pendingWriting = attempts.filter(
    (a) => a.skill === 'writing' && a.writingStatus === 'pending_review',
  ).length;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 22,
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '1.5rem' }}>
            Tổng quan hệ thống
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Theo dõi hoạt động luyện tập của học viên và các tài liệu chờ xử lý
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/members" className="btn btn-secondary btn-sm">
            <Users size={16} />
            Cấp mã học viên
          </Link>
          <Link to="/admin/upload" className="btn btn-primary btn-sm">
            <Upload size={16} />
            Tải đề mới
          </Link>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="stat-label">Học viên đang hoạt động</span>
            <Users size={18} color="var(--primary)" />
          </div>
          <div className="stat-value">
            {activeMembers} / {members.length}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
            Mỗi người có 1 mã truy cập riêng
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="stat-label">Bài luyện đã xuất bản</span>
            <BookOpen size={18} color="var(--success)" />
          </div>
          <div className="stat-value">{publishedTests}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
            {draftTests} bản nháp AI đang chờ duyệt
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="stat-label">Tổng lượt nộp bài</span>
            <ClipboardCheck size={18} color="var(--purple)" />
          </div>
          <div className="stat-value">{attempts.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
            Gắn theo hồ sơ từng học viên
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="stat-label">Bài Writing chờ chấm</span>
            <PenTool size={18} color="var(--warning)" />
          </div>
          <div
            className="stat-value"
            style={{ color: pendingWriting > 0 ? 'var(--warning)' : 'var(--success)' }}
          >
            {pendingWriting}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
            <Link
              to="/admin/materials?tab=writing"
              style={{ color: 'var(--primary)', fontWeight: 600 }}
            >
              Mở danh sách chấm bài →
            </Link>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>
            Lượt nộp bài gần đây
          </h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Học viên</th>
                  <th>Bài làm</th>
                  <th>Kỹ năng</th>
                  <th>Kết quả</th>
                </tr>
              </thead>
              <tbody>
                {attempts.slice(0, 6).map((att) => (
                  <tr key={att.id}>
                    <td style={{ fontWeight: 600 }}>{att.memberName}</td>
                    <td>
                      <div>{att.testTitle}</div>
                      <div
                        style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}
                      >
                        {att.submittedAt} •{' '}
                        {formatDurationVietnamese(att.timeSpentSeconds)}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${att.skill}`}>
                        {skillLabel(att.skill)}
                      </span>
                    </td>
                    <td>
                      {att.skill === 'writing' ? (
                        att.writingStatus === 'graded' ? (
                          <span className="badge badge-success">
                            Band {att.writingBand}
                          </span>
                        ) : (
                          <span className="badge badge-writing">Chờ chấm</span>
                        )
                      ) : (
                        <span className="badge badge-success">
                          {att.correctCount}/{att.totalQuestions}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>
            Tiến độ theo học viên
          </h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Học viên</th>
                  <th>Số bài đã làm</th>
                  <th>Tỷ lệ đúng TB</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {members.map((mem) => {
                  const memAttempts = attempts.filter(
                    (a) => a.memberId === mem.id,
                  );
                  const objAttempts = memAttempts.filter(
                    (a) => a.skill !== 'writing' && a.totalQuestions > 0,
                  );
                  const avgPct =
                    objAttempts.length > 0
                      ? Math.round(
                          (objAttempts.reduce(
                            (acc, a) => acc + a.correctCount / a.totalQuestions,
                            0,
                          ) /
                            objAttempts.length) *
                            100,
                        )
                      : null;

                  return (
                    <tr key={mem.id}>
                      <td style={{ fontWeight: 600 }}>{mem.fullName}</td>
                      <td>{memAttempts.length} lượt</td>
                      <td>
                        {avgPct !== null ? `${avgPct}%` : 'Chưa có bài trắc nghiệm'}
                      </td>
                      <td>
                        {mem.status === 'active' ? (
                          <span className="badge badge-success">
                            <CheckCircle2 size={13} /> Hoạt động
                          </span>
                        ) : (
                          <span className="badge badge-danger">Đang khóa</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
