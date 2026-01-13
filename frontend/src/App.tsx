
import { Routes, Route, } from 'react-router-dom';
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
import { ContextProvider } from './Contexts/ContextProvider';





function App() {


  return (
    <div className="App">
      <ContextProvider>

        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/drive" element={<DrivePage />} />
            <Route path="/protocol" element={<ProtocolOverviewPage />} />
            <Route path="/protocol/:id" element={<ProtocolPage />} />
            <Route path="/vehicle" element={<VehiclePage />} />
            <Route path="/profile-edit" element={<UserProfile />} />
            <Route path='/login' element={<LoginPage />} />
            <Route path='/register' element={<RegisterPage />} />
          </Routes>
        </Layout>
      </ContextProvider>
    </div>
  );
}

export default App;