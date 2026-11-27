import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export default function AccessCodePage() {
  const navigate = useNavigate();
  const { currentMember, members, loginWithAccessCode } = useAppState();

  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentMember) {
      navigate('/practice', { replace: true });
    }
  }, [currentMember, navigate]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!code.trim()) {
      setError('Vui lòng nhập mã truy cập do Admin cấp.');
      return;
    }

    setLoading(true);
    // Mô phỏng độ trễ kiểm tra phía máy chủ ở Giai đoạn 1
    setTimeout(() => {
      const result = loginWithAccessCode(code);
      setLoading(false);
      if (!result.ok) {
        setError(result.error ?? 'Đăng nhập không thành công.');
        return;
      }
      navigate('/practice');
    }, 350);
  };

  return (
    <div className="auth-page">
      <div className="mvp-banner">
        Giai đoạn 1 (Dữ liệu mẫu) — Mã truy cập đang kiểm tra cục bộ, sẽ nối
        Supabase Edge Function ở Giai đoạn 2.
      </div>

      <main className="auth-center">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <BookOpen size={26} />
            </div>
            <h1 className="auth-title">IELTS Practice</h1>
            <p className="auth-subtitle">
              Nhập mã truy cập cá nhân để vào làm bài và lưu kết quả học tập
            </p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="access-code-input" className="form-label">
                Mã truy cập thành viên
              </label>
              <div className="input-password-wrap">
                <input
                  id="access-code-input"
                  type={showCode ? 'text' : 'password'}
                  className="input"
                  placeholder="Ví dụ: NAM2026"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (error) setError('');
                  }}
                  autoComplete="off"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  onClick={() => setShowCode((prev) => !prev)}
                  aria-label={showCode ? 'Ẩn mã' : 'Hiện mã'}
                  title={showCode ? 'Ẩn mã' : 'Hiện mã'}
                >
                  {showCode ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" />
                  Đang kiểm tra mã...
                </>
              ) : (
                <>
                  <KeyRound size={18} />
                  Vào phòng luyện tập
                </>
              )}
            </button>
          </form>

          <div className="demo-box">
            <div style={{ fontWeight: 600, color: '#0f172a' }}>
              Mã dùng thử nhanh (Giai đoạn 1):
            </div>
            <div className="demo-chips">
              {members.slice(0, 4).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="demo-chip"
                  onClick={() => {
                    setCode(m.mockCode);
                    setError('');
                  }}
                >
                  {m.mockCode} ({m.fullName.split(' ').slice(-1)[0]}
                  {m.status === 'locked' ? ' - Bị khóa' : ''})
                </button>
              ))}
            </div>
          </div>

          <div className="auth-footer-link">
            <span>Bạn là quản trị viên?</span>
            <Link
              to="/admin/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: 'var(--primary)',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={16} />
              Đăng nhập Admin
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
