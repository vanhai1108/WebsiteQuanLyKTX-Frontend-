import { useState, useEffect } from 'react';
import {
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  Schedule as PendingIcon,
  MeetingRoom as RoomIcon,
  ArrowForward as ArrowIcon,
  Refresh as RefreshIcon,
  DoNotDisturb as RejectIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { transfersAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import '../styles/html-ui.css';
import StatusChip from '../components/StatusChip';

const statusConfig = {
  PENDING: { label: 'Chờ duyệt', color: 'warning', icon: <PendingIcon fontSize="small" /> },
  APPROVED: { label: 'Đã duyệt', color: 'success', icon: <ApprovedIcon fontSize="small" /> },
  REJECTED: { label: 'Từ chối', color: 'error', icon: <RejectedIcon fontSize="small" /> },
};

const TransferRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const [rejectModal, setRejectModal] = useState({ open: false, id: null });
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await transfersAPI.getAll();
      setRequests(res.data);
    } catch {
      toast.error('Lỗi khi tải danh sách yêu cầu');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await transfersAPI.approve(id);
      toast.success('Đã duyệt yêu cầu đổi phòng!');
      fetchData();
    } catch (e) {
      toast.error(e.response?.data || 'Lỗi khi duyệt');
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Vui lòng nhập lý do từ chối'); return; }
    try {
      await transfersAPI.reject(rejectModal.id, rejectReason);
      toast.success('Đã từ chối yêu cầu đổi phòng');
      setRejectModal({ open: false, id: null });
      fetchData();
    } catch (e) {
      toast.error(e.response?.data || 'Lỗi khi từ chối');
    }
  };

  const filtered = filter === 'ALL' ? requests : requests.filter(r => r.status === filter);

  return (
    <div className="html-ui">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h4 className="mb-2">Yêu Cầu Đổi Phòng</h4>
          <p className="text-secondary">
            Quản lý các yêu cầu chuyển phòng của sinh viên
          </p>
        </div>
        <button
          className="btn btn-outlined-primary flex items-center gap-2"
          onClick={fetchData}
        >
          <RefreshIcon fontSize="small" /> Làm mới
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED']).map(f => {
          const count = f === 'ALL' ? requests.length : requests.filter(r => r.status === f).length;
          const sc = f === 'ALL' ? { color: 'primary', label: 'Tất cả' } : statusConfig[f];

          return (
            <button
              key={f}
              className={`btn ${filter === f ? `btn-${sc.color}` : `btn-outlined-${sc.color}`} !py-2 !px-4 flex items-center justify-between gap-3 filter-btn ${filter === f ? 'fw-600' : 'fw-500'}`}
              onClick={() => setFilter(f)}
            >
              <span>{sc.label}</span>
              <span className={`badge ${filter === f ? 'filter-badge-active' : 'filter-badge-inactive'}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <div className="glass-card neon-top-primary p-0">
        <div className="table-container border-0 rounded-0" style={{ background: 'transparent' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Sinh viên</th>
                <th>Yêu cầu đổi</th>
                <th>Lý do</th>
                <th>Ngày tạo</th>
                <th>Trạng thái</th>
                <th className="text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-4"><div className="spinner"></div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-4 text-secondary">Không có yêu cầu nào</td></tr>
              ) : filtered.map(r => {
                const sc = statusConfig[r.status];
                return (
                  <tr key={r.id}>
                    <td>
                      <div className="fw-bold fs-sm">{r.student?.fullName}</div>
                      <div className="text-secondary fs-sm">{r.student?.studentCode}</div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="glass-chip-default py-1 px-2 flex items-center">
                          <RoomIcon className="mr-1 text-secondary" style={{ fontSize: '1rem' }} /> {r.currentRoom?.roomCode}
                        </span>
                        <ArrowIcon className="text-secondary opacity-70" style={{ fontSize: '1rem' }} />
                        <span className="glass-chip-primary py-1 px-2 flex items-center">
                          <RoomIcon className="mr-1 text-primary" style={{ fontSize: '1rem' }} /> {r.requestedRoom?.roomCode}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div title={r.reason} className="max-w-200 text-truncate fs-sm">
                        {r.reason || '—'}
                      </div>
                      {r.rejectReason && (
                        <div className="text-error mt-1 fs-xs">
                          Từ chối: {r.rejectReason}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="text-secondary fs-sm">
                        {r.requestDate ? new Date(r.requestDate).toLocaleDateString('vi-VN') : '—'}
                      </div>
                    </td>
                    <td>
                      <StatusChip status={r.status} />
                    </td>
                    <td align="right">
                      {r.status === 'PENDING' ? (
                        <div className="flex gap-2 justify-end">
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleApprove(r.id)}
                          >
                            Duyệt
                          </button>
                          <button
                            className="btn btn-outlined-error btn-sm"
                            onClick={() => { setRejectModal({ open: true, id: r.id }); setRejectReason(''); }}
                          >
                            Từ chối
                          </button>
                        </div>
                      ) : (
                        <span className="text-disabled">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="modal-overlay">
          <div className="modal modal-sm">
            <div className="modal-header flex items-center text-error mb-2 border-b-0">
              <RejectIcon className="mr-2" /> Từ chối yêu cầu
            </div>
            <div className="modal-body pt-0">
              <div className="form-group mb-0">
                <label className="form-label">Lý do từ chối *</label>
                <textarea
                  autoFocus className="form-input" rows="3"
                  placeholder="Nhập lý do phản hồi cho sinh viên..."
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                ></textarea>
              </div>
            </div>
            <div className="modal-footer mt-2 pt-3 border-t">
              <button type="button" className="btn btn-text" onClick={() => setRejectModal({ open: false, id: null })}>Hủy</button>
              <button type="button" className="btn btn-error" onClick={handleReject}>Xác nhận từ chối</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransferRequests;
