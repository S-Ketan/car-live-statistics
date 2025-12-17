import { Link } from 'react-router-dom';
import './Dashboard.css'; 

const Dashboard = () => {
  return (
    <div className="dashboard-container">
      <div className="grid-wrapper">
        <Link to="/drive" className="tile">
          Drive
        </Link>
        <Link to="/protocol" className="tile">
          Protocol
        </Link>
        <Link to="/vehicle" className="tile">
          Vehicle
        </Link>
        <Link to="/profile-edit" className="tile">
          Profile Edit
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;