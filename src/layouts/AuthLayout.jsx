import { Outlet } from 'react-router-dom';
import '../styles/html-ui.css';

const AuthLayout = () => {
  return (
    <div className="html-ui" style={{ minHeight: '100vh', background: 'var(--bg-default)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Outlet />
    </div>
  );
};

export default AuthLayout;
