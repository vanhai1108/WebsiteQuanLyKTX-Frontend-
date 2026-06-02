import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import StudentDashboard from './StudentDashboard';

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (!userJson || userJson === 'undefined') {
      navigate('/login');
      return;
    }
    try {
      const user = JSON.parse(userJson);
      if (user?.role === 'STUDENT') {
        navigate('/student');
      }
    } catch {
      localStorage.removeItem('user');
      navigate('/login');
    }
  }, [navigate]);

  return <AdminDashboard />;
};

export default Dashboard;
