
import { Routes, Route } from 'react-router-dom';
import './App.css';

import DrivePage from './Pages/DrivePage/DrivePage';
import ProtocolOverviewPage from './Pages/ProtocolOverviewPage/ProtocolOverviewPage';
import UserProfile from './Pages/ProfileEditPage/ProfileEditPage';
import Dashboard from './Pages/DashboardPage/Dashboard';
import ProtocolPage from './Pages/ProtocolPage/ProtocolPage';
import Layout from './Layout';
import VehiclePage from './Pages/VehiclePage/VehiclePage';
import LoginPage from './Pages/LoginRegister/LoginPage';
import RegisterPage from './Pages/LoginRegister/RegisterPage';
import UserProfilePage from './Pages/UserProfilePage/UserProfilePage';
import { ContextProvider } from './Contexts/ContextProvider';
import { ProtectedRoute } from './Components/ProtectedRoute';
import { useStateContext } from './Contexts/ContextProvider';
import { ProtocolMetaPage } from './Pages/ProtocolMetaPage/ProtocolMetaPage';

function AppContent() {
  const { isLoading } = useStateContext();

  if (isLoading) {
    return (
      <Layout>
        <div className="loading-container" style={{ padding: '2rem', textAlign: 'center' }}>
          <p>Loading...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/drive"
          element={
            <ProtectedRoute>
              <DrivePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/protocol"
          element={
            <ProtectedRoute>
              <ProtocolOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/protocol/:id"
          element={
            <ProtectedRoute>
              <ProtocolPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/protocol/:id/meta"
          element={
            <ProtectedRoute>
              <ProtocolMetaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vehicle"
          element={
            <ProtectedRoute>
              <VehiclePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile-edit"
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/:id"
          element={
            <ProtectedRoute>
              <UserProfilePage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <div className="App">
      <ContextProvider>
        <AppContent />
      </ContextProvider>
    </div>
  );
}

export default App;
