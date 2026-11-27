import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileCheck,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export default function AdminLayout() {
  const navigate = useNavigate();
  const { isAdminLoggedIn, logoutAdmin, resetDemoData, attempts } =
    useAppState();

  if (!isAdminLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  const pendingWritingCount = attempts.filter(
    (a) => a.skill === 'writing' && a.writingStatus === 'pending_review',
  ).length;

  const navItems = [
    { to: '/admin/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { to: '/admin/members', label: 'Học viên & Mã', icon: Users },
    { to: '/admin/upload', label: 'Tải tài liệu AI', icon: Upload },
    { to: '/admin/questions', label: 'Duyệt câu hỏi', icon: FileCheck },
    {
      to: '/admin/materials',
      label: `Kho đề & Chấm bài${
        pendingWritingCount > 0 ? ` (${pendingWritingCount})` : ''
      }`,
      icon: FolderKanban,
    },
  ];

  return (
    <div>
      <div className="mvp-banner">
        Khu vực Admin (Giai đoạn 1 — Dữ liệu mẫu lưu cục bộ trên trình duyệt).
      </div>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 8px 14px',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              marginBottom: 6,
            }}
          >
            <span className="brand-icon" style={{ width: 34, height: 34 }}>
              <ShieldCheck size={19} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#fff' }}>
                IELTS Admin
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Quản trị duy nhất
              </div>
            </div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div
            style={{
              marginTop: 'auto',
              paddingTop: 16,
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <NavLink to="/" className="admin-nav-link">
              <BookOpen size={17} />
              <span>Trang học viên</span>
            </NavLink>

            <button
              type="button"
              className="admin-nav-link"
              style={{ border: 'none', background: 'transparent', textAlign: 'left' }}
              onClick={() => {
                if (
                  window.confirm(
                    'Khôi phục toàn bộ dữ liệu mẫu về trạng thái ban đầu?',
                  )
                ) {
                  resetDemoData();
                }
              }}
            >
              <RotateCcw size={17} />
              <span>Khôi phục dữ liệu mẫu</span>
            </button>

            <button
              type="button"
              className="admin-nav-link"
              style={{
                border: 'none',
                background: 'transparent',
                color: '#fca5a5',
                textAlign: 'left',
              }}
              onClick={() => {
                logoutAdmin();
                navigate('/admin/login');
              }}
            >
              <LogOut size={17} />
              <span>Đăng xuất Admin</span>
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
