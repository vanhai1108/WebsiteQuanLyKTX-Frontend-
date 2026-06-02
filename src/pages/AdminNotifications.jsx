import { useState, useEffect } from 'react';
import { NotificationsActive as BellIcon, Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';

import { notificationsAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import '../styles/html-ui.css';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '' });

  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    fetchNotifs();
    notificationsAPI.markRead({ role: 'ADMIN' }).catch(() => {});
  }, []);

  const fetchNotifs = async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.get({ role: 'ADMIN' });
      setNotifications(res.data);
    } catch { toast.error('Lỗi khi tải danh sách thông báo'); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await notificationsAPI.create({ ...formData, targetRole: 'ALL' });
      toast.success('Đăng thông báo thành công!');
      setShowModal(false);
      setFormData({ title: '', content: '' });
      fetchNotifs();
    } catch (e) { toast.error(e.response?.data || 'Lỗi khi đăng thông báo'); }
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await notificationsAPI.delete(deleteConfirm.id);
      toast.success('Đã xóa thông báo');
      fetchNotifs();
    } catch { toast.error('Lỗi khi xóa thông báo'); }
    setDeleteConfirm({ open: false, id: null });
  };

  return (
    <div className="html-ui">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h4 className="mb-2">Quản lý Thông Báo</h4>
          <p className="text-secondary">Đăng thông báo đến toàn bộ sinh viên ký túc xá</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <AddIcon fontSize="small" /> Đăng Thông Báo
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center mt-4"><div className="spinner"></div></div>
      ) : notifications.length === 0 ? (
        <div className="empty-state-hero primary-theme">
          <div className="rounded-full flex items-center justify-center mb-6 w-100px h-100px">
            <div className="icon-circle-primary rounded-full flex items-center justify-center w-100px h-100px">
              <BellIcon className="text-50px drop-shadow-primary" />
            </div>
          </div>
          <h4 className="fw-bold mb-4 gradient-text-primary tracking-wide">Chưa có thông báo nào</h4>
          <p className="text-secondary mb-0 max-w-lg mx-auto leading-17 fs-095" style={{ color: '#94a3b8' }}>
            Hiện tại không có thông báo nào được đăng tải trên hệ thống. Truy cập nút Đăng Thông Báo để tạo mới.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {notifications.map(n => (
            <div key={n.id} className="glass-card neon-top-primary p-6 relative">
              <div className="flex justify-between items-start mb-4 border-b pb-4 border-b-dim">
                <div className="flex items-center gap-4">
                  <div className="rounded-full p-3 flex-center bg-primary-glow">
                    <BellIcon fontSize="medium" />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-1 gradient-text-primary tracking-wide">
                      {n.title}
                    </h5>
                    <div className="text-secondary fs-085">
                      Ngày đăng: <span className="text-cbd5e1">{n.createDate ? new Date(n.createDate).toLocaleString('vi-VN') : ''}</span>
                    </div>
                  </div>
                </div>
                <button 
                  className="action-btn action-btn-ghost-error" 
                  onClick={() => handleDelete(n.id)}
                  title="Xóa thông báo"
                >
                  <DeleteIcon fontSize="small" /> Xóa
                </button>
              </div>
              <p className="text-secondary mb-0 pre-wrap leading-17 fs-095 text-e2e8f0">
                {n.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal tạo thông báo ── */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-sm">
            <div className="modal-header">Đăng Thông Báo Mới</div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Tiêu đề *</label>
                  <input 
                    type="text" required className="form-input" placeholder="Tiêu đề thông báo"
                    value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} 
                  />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Nội dung *</label>
                  <textarea 
                    required className="form-textarea" rows="5" placeholder="Nội dung thông báo..."
                    value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} 
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Đăng ngay</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Xóa thông báo"
        message="Xóa thông báo này khỏi hệ thống?"
        confirmLabel="Xóa"
        confirmColor="error"
      />
    </div>
  );
};

export default AdminNotifications;
