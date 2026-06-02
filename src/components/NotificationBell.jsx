import { useState, useEffect, useRef } from 'react';
import { Notifications as NotificationsIcon, NotificationsActive as ActiveBellIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import relativeTime from 'dayjs/plugin/relativeTime';
import '../styles/html-ui.css';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const API = 'http://localhost:8081';

const NotificationBell = ({ role, userId }) => {
  const [allNotifs, setAllNotifs] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const pollingRef = useRef(null);
  const initRef = useRef(false);
  const latestSeenIdRef = useRef(null);
  const popoverRef = useRef(null);

  const queryParams = () =>
    role === 'ADMIN'
      ? 'role=ADMIN'
      : `role=STUDENT&userId=${userId}`;

  // Fetch full notification list (used for both badge count and popover)
  const fetchNotifs = async () => {
    if (!role || (role === 'STUDENT' && !userId)) return;
    try {
      const res = await axios.get(`${API}/api/notifications?${queryParams()}`);
      const sorted = (res.data ?? []).sort(
        (a, b) => new Date(b.createDate) - new Date(a.createDate)
      );
      setAllNotifs(sorted);

      // Toast when new notifications arrive (skip first load)
      const newestId = sorted?.[0]?.id ?? null;
      if (!initRef.current) {
        initRef.current = true;
        latestSeenIdRef.current = newestId;
        return;
      }

      if (newestId && latestSeenIdRef.current && newestId !== latestSeenIdRef.current) {
        // Find notifications newer than last seen (by id heuristic)
        const newOnes = sorted
          .filter(n => n?.id && n.id > latestSeenIdRef.current)
          .slice(0, 3);

        newOnes.reverse().forEach((n) => {
          toast((t) => (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ fontWeight: 800, marginTop: 2 }}>🔔</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, marginBottom: 2 }}>{n.title}</div>
                <div style={{ fontSize: 13, opacity: 0.85 }}>{n.content}</div>
                <div style={{ marginTop: 6 }}>
                  <button
                    onClick={() => {
                      toast.dismiss(t.id);
                      navigate(role === 'ADMIN' ? '/admin/notifications' : '/student/notifications');
                    }}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#60a5fa',
                      cursor: 'pointer',
                      padding: 0,
                      fontWeight: 700
                    }}
                  >
                    Xem ngay
                  </button>
                </div>
              </div>
            </div>
          ), { duration: 6000 });
        });
      }

      latestSeenIdRef.current = newestId;
    } catch (e) {
      // silently ignore polling errors
    }
  };

  // Poll every 10 seconds
  useEffect(() => {
    if (!role || (role === 'STUDENT' && !userId)) return;
    fetchNotifs();
    pollingRef.current = setInterval(fetchNotifs, 10000);
    return () => clearInterval(pollingRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, userId]);

  // Handle click outside to close popover
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const unreadCount = allNotifs.filter(n => !n.isRead).length;
  const displayNotifs = allNotifs.slice(0, 7);

  const markAllRead = async () => {
    try {
      await axios.put(`${API}/api/notifications/mark-read?${queryParams()}`);
      setAllNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) {
      // ignore
    }
  };

  const togglePopover = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    // If popover is opening and there are unreads, mark all as read
    if (nextOpen && unreadCount > 0) {
      markAllRead();
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    navigate(role === 'ADMIN' ? '/admin/notifications' : '/student/notifications');
  };

  return (
    <div className="badge-container" ref={popoverRef}>
      <button
        className="icon-btn"
        onClick={togglePopover}
        style={{ color: 'var(--text-primary)', transition: 'transform 0.2s' }}
        title="Thông báo"
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {unreadCount > 0 ? (
          <ActiveBellIcon style={{
            animation: 'ring 1.5s ease-in-out infinite',
            transformOrigin: 'top center'
          }} />
        ) : (
          <NotificationsIcon />
        )}
        
        {unreadCount > 0 && (
          <span className="badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="popover shadow-lg" style={{ right: 0, left: 'auto', minWidth: '360px' }}>
          {/* Header */}
          <div className="flex justify-between items-center px-5 py-4 border-b border-divider">
            <h6 className="mb-0 fw-bold m-0" style={{ fontSize: '1rem' }}>Thông báo</h6>
            {unreadCount > 0 && (
              <span className="text-error font-bold text-xs" style={{ color: 'var(--error-color)' }}>
                {unreadCount} chưa đọc
              </span>
            )}
          </div>
          
          <hr className="m-0 border-divider border-t-1" />

          {/* Body */}
          <div className="overflow-y-auto" style={{ flex: 1, maxHeight: '380px' }}>
            {loadingNotifs ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : displayNotifs.length === 0 ? (
              <div className="text-center py-10 px-5">
                <NotificationsIcon style={{ fontSize: 48, opacity: 0.3, marginBottom: '8px', color: 'var(--text-secondary)' }} />
                <p className="text-secondary text-sm m-0">Không có thông báo nào</p>
              </div>
            ) : (
              <ul className="list-group">
                {displayNotifs.map((n) => (
                  <li 
                    key={n.id} 
                    className={`list-item gap-3 ${!n.isRead ? 'unread' : ''}`}
                  >
                    <div className={`avatar ${n.isRead ? 'avatar-secondary' : ''}`}>
                      <NotificationsIcon fontSize="small" />
                    </div>
                    
                    <div className="flex-1 min-w-0 flex flex-col pt-1">
                      <div className={`text-sm leading-tight ${!n.isRead ? 'fw-bold' : ''}`} style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {n.title}
                      </div>

                      <div>
                        <div className="text-xs text-secondary line-clamp-2" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '4px' }}>
                          {n.content}
                        </div>
                        <span className="text-xs fw-bold" style={{ color: 'var(--primary-color)' }}>
                          {dayjs(n.createDate).fromNow()}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Footer */}
          <hr className="m-0 border-divider border-t-1" />
          <div className="p-2 bg-default flex justify-center">
            <button 
              className="btn btn-text w-full text-sm font-bold justify-center" 
              onClick={handleViewAll}
            >
              Xem tất cả thông báo →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
