import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import { AppStateProvider } from './context/AppStateContext';
import AccessCodePage from './pages/AccessCodePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminMaterialsPage from './pages/AdminMaterialsPage';
import AdminMembersPage from './pages/AdminMembersPage';
import AdminQuestionsPage from './pages/AdminQuestionsPage';
import AdminUploadPage from './pages/AdminUploadPage';
import PracticeListPage from './pages/PracticeListPage';
import PracticeSessionPage from './pages/PracticeSessionPage';
import ResultPage from './pages/ResultPage';

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AccessCodePage />} />
          <Route path="/practice" element={<PracticeListPage />} />
          <Route path="/reading" element={<PracticeListPage />} />
          <Route path="/practice/:id" element={<PracticeSessionPage />} />
          <Route path="/reading/:id" element={<PracticeSessionPage />} />
          <Route path="/result/:id" element={<ResultPage />} />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<Navigate to="/admin/dashboard" replace />}
            />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="members" element={<AdminMembersPage />} />
            <Route path="upload" element={<AdminUploadPage />} />
            <Route path="questions" element={<AdminQuestionsPage />} />
            <Route path="materials" element={<AdminMaterialsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppStateProvider>
  );
}
