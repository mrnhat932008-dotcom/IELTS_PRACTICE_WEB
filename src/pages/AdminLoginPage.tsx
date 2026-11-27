import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { isAdminLoggedIn, loginAdmin } = useAppState();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAdminLoggedIn) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAdminLoggedIn, navigate]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const result = loginAdmin(email, password);
    if (!result.ok) {
      setError(result.error ?? 'Đăng nhập thất bại.');
      return;
    }
    navigate('/admin/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="mvp-banner">
        Giai đoạn 1 (Dữ liệu mẫu) — Giai đoạn 2 sẽ dùng Supabase Auth cho tài
        khoản Admin duy nhất.
      </div>

      <main className="auth-center">
        <div className="auth-card">
          <div className="auth-header">
            <div
              className="auth-logo"
              style={{ background: '#0f172a' }}
            >
              <ShieldCheck size={26} />
            </div>
            <h1 className="auth-title">Đăng nhập Admin</h1>
            <p className="auth-subtitle">
              Quản lý tài liệu, đề thi, mã thành viên và chấm bài Writing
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
              <label htmlFor="admin-email" className="form-label">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                className="input"
                placeholder="admin@ielts.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-password" className="form-label">
                Mật khẩu
              </label>
              <div className="input-password-wrap">
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Nhập mật khẩu..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              <LogIn size={18} />
              Vào bảng điều khiển Admin
            </button>
          </form>

          <div className="demo-box">
            <div style={{ fontWeight: 600 }}>Tài khoản mẫu (Giai đoạn 1):</div>
            <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>
              Email: <code>admin@ielts.local</code> — Mật khẩu:{' '}
              <code>admin123</code>
            </div>
            <div className="demo-chips">
              <button
                type="button"
                className="demo-chip"
                onClick={() => {
                  setEmail('admin@ielts.local');
                  setPassword('admin123');
                  setError('');
                }}
              >
                Điền nhanh thông tin mẫu
              </button>
            </div>
          </div>

          <div className="auth-footer-link">
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: 'var(--primary)',
                fontWeight: 600,
              }}
            >
              <ArrowLeft size={16} />
              Về trang nhập mã học viên
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
