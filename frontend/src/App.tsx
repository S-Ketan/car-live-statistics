
import { Routes, Route, } from 'react-router-dom';
import './App.css';

import DrivePage from './Pages/DrivePage/DrivePage';
import ProtocolOverviewPage from './Pages/ProtocolOverviewPage/ProtocolOverviewPage';
import UserProfile from './Pages/ProfileEditPage/ProfileEditPage';
import Dashboard from './Pages/DashboardPage/Dashboard';
import ProtocolPage from './Pages/ProtocolPage/ProtocolPage';
import Layout from './Layout';

const VehiclePage = () => <div><h1>Vehicle Page</h1></div>; //import wenn page da


function App() {


  return (
    <div className="App">
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/drive" element={<DrivePage />} />
          <Route path="/protocol" element={<ProtocolOverviewPage />} />
          <Route path="/protocol/:id" element={<ProtocolPage />} />
          <Route path="/vehicle" element={<VehiclePage />} />
          <Route path="/profile-edit" element={<UserProfile />} />
        </Routes>
      </Layout>
    </div>
  );
}

export default App;