import { useState, useEffect } from 'react';
import {
  Add as AddIcon, Search as SearchIcon, Edit as EditIcon,
  Delete as DeleteIcon, Lock as LockIcon, LockOpen as UnlockIcon,
  MeetingRoom as BuildingIcon, People as UsersIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { roomsAPI } from '../services/api';
import { formatCurrency } from '../utils/format';
import ConfirmDialog from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import '../styles/html-ui.css';

const DEFAULT_FORM = { roomCode: '', building: '', maxCapacity: 4, currentCapacity: 0, price: '' };

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const [showLockModal, setShowLockModal] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [lockReason, setLockReason] = useState('');

  const [unlockConfirm, setUnlockConfirm] = useState({ open: false, id: null });
  const [deleteConfirmRoom, setDeleteConfirmRoom] = useState({ open: false, id: null });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await roomsAPI.getAll();
      setRooms(res.data);
    } catch {
      toast.error('Lỗi khi tải dữ liệu phòng');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (room = null) => {
    if (room) {
      setEditingRoom(room);
      setFormData({
        roomCode: room.roomCode,
        building: room.building,
        maxCapacity: room.maxCapacity,
        currentCapacity: room.currentCapacity,
        price: room.price || 0,
      });
    } else {
      setEditingRoom(null);
      setFormData(DEFAULT_FORM);
    }
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = { ...formData, maxCapacity: +formData.maxCapacity, price: +formData.price };
      if (editingRoom) {
        await roomsAPI.update(editingRoom.id, submitData);
        toast.success('Cập nhật phòng thành công!');
      } else {
        await roomsAPI.create(submitData);
        toast.success('Thêm phòng mới thành công!');
      }
      closeModal();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data || 'Lỗi khi lưu phòng');
    }
  };

  const handleDelete = (id) => {
    setDeleteConfirmRoom({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await roomsAPI.delete(deleteConfirmRoom.id);
      toast.success('Xóa phòng thành công');
      fetchData();
    } catch {
      toast.error('Không thể xóa phòng đang có sinh viên');
    }
    setDeleteConfirmRoom({ open: false, id: null });
  };

  const openLockModal = (id) => {
    setSelectedRoomId(id);
    setLockReason('');
    setShowLockModal(true);
  };

  const handleLock = async (e) => {
    e.preventDefault();
    try {
      await roomsAPI.lock(selectedRoomId, lockReason);
      toast.success('Đã khóa phòng thành công');
      setShowLockModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data || 'Lỗi khi khóa phòng');
    }
  };

  const handleUnlock = async () => {
    try {
      await roomsAPI.unlock(unlockConfirm.id);
      toast.success('Đã mở khóa phòng');
      setUnlockConfirm({ open: false, id: null });
      fetchData();
    } catch {
      toast.error('Lỗi khi mở khóa phòng');
    }
  };

  const filtered = rooms.filter(r =>
    r.roomCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.building.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="html-ui">
      <PageHeader
        title="Quản lý Phòng"
        subtitle="Thêm, sửa, xóa danh sách các phòng trong ký túc xá"
        action={{ label: 'Thêm Phòng Mới', props: { className: 'btn btn-primary', onClick: () => openModal(), children: <><AddIcon fontSize="small" /> + Thêm Phòng Mới</> } }}
      />

      <div className="glass-card neon-top-primary p-0">
        <div className="p-6 pb-0 mb-4">
          <div className="relative max-w-400">
            <SearchIcon className="absolute left-14 top-50 translate-y-50 text-secondary" fontSize="small" />
            <input
              type="text"
              className="form-input pl-40"
              placeholder="Tìm kiếm theo số phòng, tòa nhà..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container border-0 rounded-0 bg-transparent">
          <table className="data-table">
            <thead>
              <tr>
                <th>Phòng</th>
                <th>Tòa nhà</th>
                <th>Sức chứa &amp; Giá</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-4"><div className="spinner"></div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4 text-secondary">Không tìm thấy phòng nào</td></tr>
              ) : filtered.map(r => (
                <tr key={r.id}>
                  <td>
                    <div className="flex items-center gap-2 fw-bold">
                      <div className="bg-light-primary p-2 rounded-md text-primary flex">
                        <BuildingIcon fontSize="small" />
                      </div>
                      {r.roomCode}
                    </div>
                  </td>

                  <td>{r.building}</td>

                  <td>
                    <div className="flex items-center gap-1 mb-1">
                      <UsersIcon fontSize="small" style={{ color: 'var(--text-secondary)' }} />
                      <span className="fw-bold" style={{ fontSize: '0.875rem' }}>{r.currentCapacity}/{r.maxCapacity} người</span>
                    </div>
                    <div className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
                      {formatCurrency(r.price)}/tháng
                    </div>
                  </td>

                  <td>
                    {r.locked ? (
                      <span className="table-status-chip error" title={r.lockReason || 'Đang bảo trì'}>
                        <LockIcon fontSize="small" className="mr-1 fs-sm" /> Bảo trì
                      </span>
                    ) : (
                      <span className="table-status-chip active">
                        <UnlockIcon fontSize="small" className="mr-1 fs-sm" /> Hoạt động
                      </span>
                    )}
                  </td>

                  <td align="right">
                    <div className="flex gap-2 justify-end">
                      {r.locked ? (
                        <button className="action-btn action-btn-success" title="Mở khóa" onClick={() => setUnlockConfirm({ open: true, id: r.id })}>
                          <UnlockIcon fontSize="small" />
                        </button>
                      ) : (
                        <button className="action-btn action-btn-warning" title="Khóa bảo trì" onClick={() => openLockModal(r.id)}>
                          <LockIcon fontSize="small" />
                        </button>
                      )}
                      <button className="action-btn action-btn-primary" title="Chỉnh sửa" onClick={() => openModal(r)}>
                        <EditIcon fontSize="small" />
                      </button>
                      <button className="action-btn action-btn-error" title="Xóa" onClick={() => handleDelete(r.id)}>
                        <DeleteIcon fontSize="small" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-md">
            <div className="modal-header">
              {editingRoom ? 'Sửa thông tin phòng' : 'Thêm phòng mới'}
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="flex gap-4 mb-4">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Số phòng *</label>
                    <input type="text" required className="form-input" value={formData.roomCode} onChange={e => setFormData({ ...formData, roomCode: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Tòa nhà *</label>
                    <input type="text" required className="form-input" value={formData.building} onChange={e => setFormData({ ...formData, building: e.target.value })} />
                  </div>
                </div>
                <div className="flex gap-4 mb-4">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Sức chứa tối đa *</label>
                    <input type="number" required min="1" className="form-input" value={formData.maxCapacity} onChange={e => setFormData({ ...formData, maxCapacity: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Đang ở (người) *</label>
                    <input type="number" min="0" max={formData.maxCapacity} disabled={!editingRoom} className="form-input" value={formData.currentCapacity} onChange={e => setFormData({ ...formData, currentCapacity: e.target.value })} />
                  </div>
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Giá phòng /tháng (VND) *</label>
                  <input type="number" required min="0" className="form-input" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={closeModal}>Hủy</button>
                <button type="submit" className="btn btn-primary">{editingRoom ? 'Lưu cập nhật' : 'Thêm phòng'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLockModal && (
        <div className="modal-overlay">
          <div className="modal modal-sm">
            <div className="modal-header" style={{ color: 'var(--warning-color)' }}>
              <LockIcon style={{ marginRight: '8px' }} /> Tạm khóa phòng
            </div>
            <form onSubmit={handleLock}>
              <div className="modal-body">
                <div className="form-group mb-0">
                  <label className="form-label">Lý do khóa / bảo trì *</label>
                  <textarea
                    required className="form-input" rows="3"
                    placeholder="VD: Đang sửa đường ống nước..."
                    value={lockReason} onChange={e => setLockReason(e.target.value)}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={() => setShowLockModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-warning">Khóa phòng</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={unlockConfirm.open}
        onClose={() => setUnlockConfirm({ open: false, id: null })}
        onConfirm={handleUnlock}
        title="Mở khóa phòng"
        message="Bạn có chắc chắn muốn mở khóa phòng này?"
        confirmLabel="Mở khóa"
        confirmColor="success"
      />

      <ConfirmDialog
        open={deleteConfirmRoom.open}
        onClose={() => setDeleteConfirmRoom({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Xóa phòng"
        message="Xác nhận xóa phòng này?"
        confirmLabel="Xóa"
        confirmColor="error"
      />
    </div>
  );
};

export default Rooms;
