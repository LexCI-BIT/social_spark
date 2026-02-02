import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ProjectProvider } from './contexts/ProjectContext';
import Login from './pages/Login';
import Layout from './components/common/Layout';
import Settings from './pages/Settings';
import ManagerDashboard from './pages/Manager/Dashboard';
import ManagerProjectDetail from './pages/Manager/ProjectDetail';
import VideoEditorDashboard from './pages/Editor/VideoEditor/Dashboard';
import VideoEditorProjectDetail from './pages/Editor/VideoEditor/ProjectDetail';
import ThumbnailEditorDashboard from './pages/Editor/ThumbnailEditor/Dashboard';
import ThumbnailEditorProjectDetail from './pages/Editor/ThumbnailEditor/ProjectDetail';
import ContentEditorDashboard from './pages/Editor/ContentEditor/Dashboard';
import ContentEditorProjectDetail from './pages/Editor/ContentEditor/ProjectDetail';
import Help from './pages/Help';
import { UserRole } from './models/Constants';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', background: '#0f172a' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ marginBottom: '16px', letterSpacing: '2px' }}>SOCIAL SPARK</h2>
        <div style={{ width: '40px', height: '2px', background: 'var(--primary)', margin: '0 auto', animation: 'widthChange 1s infinite alternate' }}></div>
      </div>
      <style>{`
                @keyframes widthChange { from { width: 10px; } to { width: 60px; } }
            `}</style>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const DashboardSwitcher = () => {
  const { user } = useAuth();
  if (user.role === UserRole.MANAGER) return <ManagerDashboard />;
  if (user.role === UserRole.VIDEO_EDITOR) return <VideoEditorDashboard />;
  if (user.role === UserRole.THUMBNAIL_EDITOR) return <ThumbnailEditorDashboard />;
  if (user.role === UserRole.CONTENT_EDITOR) return <ContentEditorDashboard />;
  return <Navigate to="/login" replace />;
};

const ProjectDetailWrapper = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  if (user.role === UserRole.MANAGER) {
    return <ManagerProjectDetail onBack={() => navigate('/dashboard')} />;
  }
  if (user.role === UserRole.VIDEO_EDITOR) {
    return <VideoEditorProjectDetail onBack={() => navigate('/dashboard')} />;
  }
  if (user.role === UserRole.THUMBNAIL_EDITOR) {
    return <ThumbnailEditorProjectDetail onBack={() => navigate('/dashboard')} />;
  }
  if (user.role === UserRole.CONTENT_EDITOR) {
    return <ContentEditorProjectDetail onBack={() => navigate('/dashboard')} />;
  }
  return <Navigate to="/dashboard" replace />;
};

const AppContent = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/*" element={
          <ProtectedRoute>
            <ProjectProvider>
              <Layout>
                <Routes>
                  <Route path="/settings" element={
                    <ProtectedRoute allowedRoles={[UserRole.MANAGER]}>
                      <Settings />
                    </ProtectedRoute>
                  } />
                  <Route path="/help" element={<Help />} />
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<DashboardSwitcher />} />
                  <Route path="/projects/:id" element={<ProjectDetailWrapper />} />
                </Routes>
              </Layout>
            </ProjectProvider>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppContent;
