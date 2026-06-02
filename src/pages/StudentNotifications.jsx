import { useState, useEffect } from 'react';
import { NotificationsActive as BellIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';

import { notificationsAPI } from '../services/api';
import '../styles/html-ui.css';

const StudentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) { setLoading(false); return; }
    const user = JSON.parse(userStr);
    notificationsAPI.get({ role: 'STUDENT', userId: user.id })
      .then(res => setNotifications(res.data))
      .catch(() => toast.error('Lỗi khi tải thông báo'))
      .finally(() => setLoading(false));
    // Đánh dấu đã đọc
    notificationsAPI.markRead({ userId: user.id }).catch(() => {});
  }, []);

  return (
    <div className="html-ui relative h-full">
      <div className="mb-6">
        <h4 className="mb-2">Thông Báo</h4>
        <p className="text-secondary">
          Các thông báo từ Ban Quản lý Ký Túc Xá
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="spinner"></div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="empty-state-hero primary-theme">
          <div className="rounded-full flex items-center justify-center mb-6 w-100px h-100px">
            <div className="icon-circle-primary rounded-full flex items-center justify-center w-100px h-100px">
              <BellIcon className="text-50px drop-shadow-primary" />
            </div>
          </div>
          <h4 className="fw-bold mb-4 gradient-text-primary tracking-wide">Chưa có thông báo nào</h4>
          <p className="text-secondary mb-0 max-w-lg mx-auto leading-17 fs-095" style={{ color: '#94a3b8' }}>
            Ban Quản lý chưa đăng tải thông báo nào. Các thông báo quan trọng sẽ xuất hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {notifications.map(n => (
            <div key={n.id} className="glass-card hover-lift neon-top-primary p-6 relative">
              <div className="flex items-center justify-between mb-4 border-b pb-4 border-b-dim">
                <div className="flex items-center gap-4">
                  <div className="rounded-full p-3 flex-center bg-primary-glow">
                    <BellIcon fontSize="medium" />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-1 mb-0 flex-grow gradient-text-primary tracking-wide" style={{ fontSize: '1.125rem' }}>
                      {n.title}
                    </h5>
                    <div className="text-secondary fs-085">
                      Ngày đăng: <span className="text-cbd5e1">{n.createDate ? new Date(n.createDate).toLocaleString('vi-VN') : ''}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-secondary mb-0 pre-wrap leading-17 fs-095 text-e2e8f0">
                {n.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentNotifications;
