import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import NotificationBell from '../components/NotificationBell';
import { useEffect, useState, useRef } from 'react';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  MeetingRoom as RoomIcon,
  Assignment as RequestIcon,
  CompareArrows as TransferIcon,
  Description as ContractIcon,
  Receipt as InvoiceIcon,
  Notifications as NotifIcon,
  BarChart as ReportIcon,
  Menu as MenuIcon,
  Logout
} from '@mui/icons-material';
import '../styles/html-ui.css';

const drawerWidth = 280;

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (!userJson || userJson === 'undefined') {
      navigate('/login');
      return;
    }
    try {
      const parsed = JSON.parse(userJson);
      if (parsed?.role !== 'ADMIN') {
        navigate('/student');
      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(parsed);
      }
    } catch {
      localStorage.removeItem('user');
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  // Handle route change to close mobile menu
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const menuItems = [
    { path: '/admin', icon: <DashboardIcon />, label: 'Tổng quan' },
    { path: '/admin/students', icon: <PeopleIcon />, label: 'Sinh viên' },
    { path: '/admin/rooms', icon: <RoomIcon />, label: 'Phòng ở' },
    { path: '/admin/registrations', icon: <RequestIcon />, label: 'Đơn đăng ký' },
    { path: '/admin/transfer-requests', icon: <TransferIcon />, label: 'Đổi phòng' },
    { path: '/admin/contracts', icon: <ContractIcon />, label: 'Hợp đồng' },
    { path: '/admin/invoices', icon: <InvoiceIcon />, label: 'Hóa đơn' },
    { path: '/admin/notifications', icon: <NotifIcon />, label: 'Thông báo' },
    { path: '/admin/reports', icon: <ReportIcon />, label: 'Báo cáo' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    toast.success('Đã đăng xuất');
    navigate('/login');
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  if (!user) return null;

  const renderSidebar = () => (
    <div className="flex flex-col h-full bg-paper border-r border-divider">
      {/* Brand logo area */}
      <div className="flex items-center gap-3 px-6 h-20 shrink-0">
        <img src="/logo.png" alt="Logo" style={{ width: 40, height: 40, objectFit: 'contain' }} />
        <div>
          <h6 className="fw-bold text-primary m-0 leading-tight">KTX MANAGER</h6>
          <span className="text-xs text-secondary font-bold tracking-widest block">ADMIN</span>
        </div>
      </div>
      
      <hr className="m-0 mb-4 border-divider border-t-1" />
      
      {/* Menu Area */}
      <div className="overflow-y-auto px-4 flex-1 pb-4">
        <ul className="list-group gap-2">
          {menuItems.map((item) => {
            const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            
            return (
              <li key={item.path} className="mb-1">
                <Link
                  to={item.path}
                  className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 ${
                    active 
                      ? 'bg-primary text-white shadow-[0_4px_12px_rgba(99,102,241,0.3)]' 
                      : 'text-secondary hover:bg-[rgba(255,255,255,0.04)] hover:text-primary'
                  }`}
                  style={{ textDecoration: 'none' }}
                >
                  <span style={{ display: 'flex', color: active ? 'inherit' : 'var(--text-secondary)' }}>
                    {item.icon}
                  </span>
                  <span className={`text-[15px] ${active ? 'font-semibold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="html-ui flex min-h-screen bg-default">
      
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={handleDrawerToggle}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`fixed top-0 left-0 bottom-0 z-50 w-[280px] bg-paper transform transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {renderSidebar()}
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ml-[280px]">
        
        {/* Top Header navbar */}
        <header className="fixed top-0 right-0 z-30 bg-default/95 backdrop-blur border-b border-divider h-20 flex items-center px-4 md:px-6 w-full lg:w-[calc(100%-280px)]">
          
          {/* Mobile Menu Icon */}
          <button 
            className="icon-btn mr-4 lg:hidden"
            onClick={handleDrawerToggle}
          >
            <MenuIcon />
          </button>
          
          <div className="flex-1" />

          {/* User Navbar Area */}
          <div className="flex items-center gap-4">
            <NotificationBell role="ADMIN" />
            
            <div className="relative" ref={menuRef}>
              <button 
                className="flex items-center justify-center p-1 rounded-full border-2 border-divider hover:border-primary transition-colors cursor-pointer"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <div className="avatar font-bold">AD</div>
              </button>
              
              {/* User Dropdown Menu */}
              {menuOpen && (
                <div className="popover shadow-lg mt-2 min-w-[220px]" style={{ right: 0, left: 'auto', width: 'auto' }}>
                  <div className="px-5 py-4 border-b border-divider">
                    <p className="font-bold m-0 text-base">{user.fullName || user.username}</p>
                    <p className="text-secondary text-sm m-0">Quản trị viên</p>
                  </div>
                  
                  <ul className="list-group p-2">
                    <li className="list-item cursor-pointer text-error rounded-md hover:bg-error-light px-4" onClick={handleLogout}>
                      <span className="flex items-center gap-3 w-full">
                        <Logout fontSize="small" /> Đăng xuất
                      </span>
                    </li>
                  </ul>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 mt-20 p-4 md:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
        
      </div>
    </div>
  );
};

export default AdminLayout;
