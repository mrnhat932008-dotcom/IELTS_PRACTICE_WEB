import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Unlock,
  UserPlus,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export default function AdminMembersPage() {
  const {
    members,
    attempts,
    createMember,
    updateMemberCode,
    toggleMemberStatus,
  } = useAppState();

  const [fullName, setFullName] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [targetBand, setTargetBand] = useState('6.5');
  const [showNewCode, setShowNewCode] = useState(true);
  const [formMsg, setFormMsg] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const [visibleCodes, setVisibleCodes] = useState<Record<string, boolean>>({});
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [newResetCode, setNewResetCode] = useState('');
  const [resetError, setResetError] = useState('');

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setFormMsg(null);
    const res = createMember({ fullName, customCode, targetBand });
    if (!res.ok) {
      setFormMsg({ type: 'error', text: res.error ?? 'Không thể tạo học viên.' });
      return;
    }
    setFormMsg({
      type: 'success',
      text: `Đã tạo học viên "${res.data?.fullName}" với mã truy cập "${res.data?.mockCode}".`,
    });
    setFullName('');
    setCustomCode('');
  };

  const handleResetSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingMemberId) return;
    setResetError('');
    const res = updateMemberCode(editingMemberId, newResetCode);
    if (!res.ok) {
      setResetError(res.error ?? 'Không thể đổi mã.');
      return;
    }
    setEditingMemberId(null);
    setNewResetCode('');
  };

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: '0 0 4px', fontSize: '1.5rem' }}>
          Quản lý học viên & Mã truy cập
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Admin tự gõ mã tùy chọn cho từng học viên, khóa hoặc đặt lại mã khi
          cần.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>
          Thêm học viên mới & Cấp mã riêng
        </h2>

        {formMsg && (
          <div
            className={`alert ${
              formMsg.type === 'error' ? 'alert-error' : 'alert-success'
            }`}
          >
            {formMsg.type === 'error' ? (
              <AlertCircle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            <span>{formMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleCreate}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Họ và tên học viên</label>
              <input
                type="text"
                className="input"
                placeholder="Ví dụ: Đỗ Gia Huy"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Mã truy cập tùy chọn (tối thiểu 6 ký tự)
              </label>
              <div className="input-password-wrap">
                <input
                  type={showNewCode ? 'text' : 'password'}
                  className="input"
                  placeholder="Ví dụ: HUY2026"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  onClick={() => setShowNewCode((s) => !s)}
                >
                  {showNewCode ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mục tiêu Band</label>
              <select
                className="select"
                value={targetBand}
                onChange={(e) => setTargetBand(e.target.value)}
              >
                {['5.5', '6.0', '6.5', '7.0', '7.5', '8.0'].map((b) => (
                  <option key={b} value={b}>
                    Band {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            <UserPlus size={17} />
            Tạo học viên & Lưu mã
          </button>
        </form>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 14,
            flexWrap: 'wrap',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            Danh sách học viên ({members.length})
          </h2>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-light)' }}>
            Lưu ý: Khi nối Supabase ở GĐ2, mã sẽ được băm một chiều (không hiển
            thị lại mã cũ).
          </span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Học viên</th>
                <th>Mã truy cập (Mẫu GĐ1)</th>
                <th>Mục tiêu</th>
                <th>Số lượt làm</th>
                <th>Hoạt động cuối</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const count = attempts.filter((a) => a.memberId === m.id).length;
                const isShown = Boolean(visibleCodes[m.id]);

                return (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.fullName}</td>
                    <td>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <code>
                          {isShown ? m.mockCode : '•'.repeat(m.codeLength)}
                        </code>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: 4 }}
                          onClick={() =>
                            setVisibleCodes((prev) => ({
                              ...prev,
                              [m.id]: !prev[m.id],
                            }))
                          }
                          title={isShown ? 'Ẩn mã' : 'Hiện mã'}
                        >
                          {isShown ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </td>
                    <td>Band {m.targetBand}</td>
                    <td>{count} lượt</td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {m.lastActiveAt}
                    </td>
                    <td>
                      {m.status === 'active' ? (
                        <span className="badge badge-success">Hoạt động</span>
                      ) : (
                        <span className="badge badge-danger">Đã khóa</span>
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
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setEditingMemberId(m.id);
                            setNewResetCode('');
                            setResetError('');
                          }}
                        >
                          <KeyRound size={14} />
                          Đổi mã
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            m.status === 'active'
                              ? 'btn-danger'
                              : 'btn-success'
                          }`}
                          onClick={() => toggleMemberStatus(m.id)}
                        >
                          {m.status === 'active' ? (
                            <>
                              <Lock size={14} /> Khóa
                            </>
                          ) : (
                            <>
                              <Unlock size={14} /> Mở khóa
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editingMemberId && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ margin: '0 0 8px' }}>Đặt lại mã truy cập mới</h3>
            <p style={{ margin: '0 0 14px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Nhập mã mới tùy chọn cho học viên{' '}
              <strong>
                {members.find((x) => x.id === editingMemberId)?.fullName}
              </strong>
              . Mã cũ sẽ bị vô hiệu hóa ngay.
            </p>

            {resetError && (
              <div className="alert alert-error">
                <AlertCircle size={17} />
                <span>{resetError}</span>
              </div>
            )}

            <form onSubmit={handleResetSubmit}>
              <div className="form-group">
                <label className="form-label">Mã truy cập mới (tối thiểu 6 ký tự)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Ví dụ: NAM_NEW01"
                  value={newResetCode}
                  onChange={(e) => setNewResetCode(e.target.value)}
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingMemberId(null)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  Lưu mã mới
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
