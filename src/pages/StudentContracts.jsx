import { useState, useEffect } from 'react';
import {
  Description as ContractIcon,
  Event as CalendarIcon,
  MeetingRoom as BuildingIcon,
  CheckCircle as ActiveIcon,
  Schedule as PendingIcon,
  Cancel as CancelIcon,
  ErrorOutline as TerminatedIcon,
  Download as DownloadIcon,
  SwapHoriz as TransferIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { contractsAPI, roomsAPI, transfersAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import '../styles/html-ui.css';

// ── Helpers ─────────────────────────────────────────────────────────────────
const getStatusBadge = (status) => {
  const cfg = {
    ACTIVE:              { icon: <ActiveIcon fontSize="small" />,     label: 'Đang hiệu lực',  color: '#34d399', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)' },
    TERMINATED:          { icon: <TerminatedIcon fontSize="small" />, label: 'Đã chấm dứt',    color: '#f87171', bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.3)' },
    EXPIRED:             { icon: <TerminatedIcon fontSize="small" />, label: 'Hết hạn',         color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.15)', border: 'rgba(148, 163, 184, 0.3)' },
    PENDING_STUDENT:     { icon: <PendingIcon fontSize="small" />,    label: 'Chờ xác nhận',   color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.3)' },
    REJECTED_BY_STUDENT: { icon: <CancelIcon fontSize="small" />,     label: 'Đã từ chối',     color: '#f87171', bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.3)' },
  };
  const c = cfg[status] || cfg.EXPIRED;
  return (
    <span style={{ 
      padding: '6px 14px', 
      borderRadius: '20px', 
      fontSize: '0.75rem', 
      fontWeight: 600,
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      display: 'flex', alignItems: 'center', gap: '6px',
      boxShadow: `0 0 10px ${c.bg}`
    }}>
      {c.icon} {c.label}
    </span>
  );
};

// ── Component ────────────────────────────────────────────────────────────────
const StudentContracts = () => {
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [transferModal, setTransferModal] = useState({ open: false, contractId: null });
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [transferReason, setTransferReason] = useState('');

  const [rejectModal, setRejectModal] = useState({ open: false, contractId: null, reason: '' });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    if (user?.id) { fetchContracts(); fetchRooms(); }
  }, [user?.id]);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchContracts = async () => {
    try {
      const res = await contractsAPI.getByStudent(user.id);
      setContracts(res.data);
    } catch { toast.error('Không thể tải danh sách hợp đồng'); }
    finally { setLoading(false); }
  };

  const fetchRooms = async () => {
    try {
      const res = await roomsAPI.getAll();
      setRooms(res.data);
    } catch { /* silently fail */ }
  };

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleAccept = async (id) => {
    try {
      await contractsAPI.accept(id);
      toast.success('Đã xác nhận hợp đồng!');
      fetchContracts();
    } catch (e) { toast.error(e.response?.data || 'Lỗi khi xác nhận hợp đồng'); }
  };

  const handleReject = (id) => {
    setRejectModal({ open: true, contractId: id, reason: '' });
  };

  const confirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModal.reason.trim()) { toast.error('Vui lòng nhập lý do'); return; }
    try {
      await contractsAPI.reject(rejectModal.contractId, rejectModal.reason);
      toast.success('Đã từ chối hợp đồng!');
      fetchContracts();
    } catch (e) { toast.error(e.response?.data || 'Lỗi khi từ chối hợp đồng'); }
    setRejectModal({ open: false, contractId: null, reason: '' });
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await contractsAPI.delete(deleteConfirm.id);
      toast.success('Đã xóa hợp đồng');
      fetchContracts();
    } catch { toast.error('Lỗi khi xóa hợp đồng'); }
    setDeleteConfirm({ open: false, id: null });
  };

  const handleTransferRequest = async () => {
    if (!selectedRoomId) { toast.error('Vui lòng chọn phòng muốn chuyển đến'); return; }
    if (!transferReason.trim()) { toast.error('Vui lòng nhập lý do'); return; }
    try {
      await transfersAPI.create({
        studentId: user.id,
        requestedRoomId: Number(selectedRoomId),
        reason: transferReason
      });
      toast.success('Đã gửi yêu cầu đổi phòng. Admin sẽ xét duyệt sớm.');
      setTransferModal({ open: false, contractId: null });
      setSelectedRoomId('');
      setTransferReason('');
    } catch (e) { toast.error(e.response?.data || 'Lỗi khi gửi yêu cầu'); }
  };

  const handleDownloadPdf = async (id) => {
    try {
      const response = await contractsAPI.getPdf(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `hop_dong_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Đang tải file PDF...');
    } catch { toast.error('Lỗi khi tải file PDF'); }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex justify-center items-center h-full min-h-[50vh]">
      <div className="spinner"></div>
    </div>
  );

  return (
    <div className="html-ui relative h-full">
      <div className="mb-6">
        <div className="flex justify-between items-end">
          <div>
            <h4 className="mb-2">Hợp đồng của tôi</h4>
            <p className="text-secondary">Xem thông tin chi tiết các hợp đồng thuê phòng</p>
          </div>
          <div className="search-bar-wrapper">
            <span className="search-icon"><SearchIcon fontSize="small" /></span>
            <input
              className="search-input"
              placeholder="Tìm theo phòng, tòa..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {(() => {
        const q = search.trim().toLowerCase();
        const displayed = q
          ? contracts.filter(c =>
              c.room?.roomCode?.toLowerCase().includes(q) ||
              c.room?.building?.toLowerCase().includes(q) ||
              String(c.id).includes(q)
            )
          : contracts;
        return displayed.length === 0 ? (
        <div className="empty-state-hero primary-theme">
          <div className="rounded-full flex items-center justify-center mb-6" style={{ width: '100px', height: '100px' }}
               >
            <div className="icon-circle-primary rounded-full flex items-center justify-center" style={{ width: '100px', height: '100px' }}>
              <ContractIcon style={{ fontSize: '50px', filter: 'drop-shadow(0 0 10px rgba(129, 140, 248, 0.6))' }} />
            </div>
          </div>
          <h4 className="fw-bold mb-4 gradient-text-primary" style={{ letterSpacing: '0.5px' }}>Chưa có hợp đồng nào</h4>
          <p className="text-secondary mb-0 max-w-lg mx-auto" style={{ lineHeight: '1.7', fontSize: '1.05rem', color: '#94a3b8' }}>
            Hiện tại bạn chưa ký kết hợp đồng thuê phòng nào. Hãy đến mục "Đăng Ký Phòng" để gửi yêu cầu mới.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {displayed.map(contract => (
            <div key={contract.id} className={`glass-card p-6 h-full flex flex-col ${
                contract.status === 'ACTIVE' ? 'neon-top-success' :
                contract.status === 'PENDING_STUDENT' ? 'neon-top-warning' : 'neon-top-error'
              }`}>
              {/* Header: icon + tên HĐ + badge trạng thái */}
              <div className="flex justify-between items-start mb-6 border-b pb-6" style={{ borderBottomColor: 'rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-4">
                  <div className="rounded-full p-3 flex-center" 
                       style={{ 
                         background: contract.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)', 
                         color: contract.status === 'ACTIVE' ? '#34d399' : '#818cf8',
                         boxShadow: contract.status === 'ACTIVE' ? '0 0 20px rgba(16, 185, 129, 0.2)' : '0 0 20px rgba(99, 102, 241, 0.2)'
                       }}>
                    <ContractIcon fontSize="medium" />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-1 flex items-center gap-2" style={{ color: '#f8fafc', letterSpacing: '0.5px' }}>
                      Hợp đồng #{contract.id}
                    </h5>
                    <div className="text-secondary" style={{ fontSize: '0.85rem' }}>Ngày tạo: <span style={{ color: '#cbd5e1' }}>{contract.startDate.split('-').reverse().join('/')}</span></div>
                  </div>
                </div>
                <div>{getStatusBadge(contract.status)}</div>
              </div>

              {/* Info: phòng + thời hạn */}
              <div className="stat-panel flex gap-4 p-4 mb-6 mt-2">
                <div className="stat-panel-divider flex-1 pl-1">
                  <div className="text-secondary fw-bold uppercase tracking-wider mb-2" style={{ color: '#94a3b8', fontSize: '0.7rem' }}>Phòng ở</div>
                  <div className="flex items-center gap-2">
                    <BuildingIcon fontSize="small" style={{ color: '#818cf8' }} />
                    <span className="fw-bold text-sm" style={{ color: '#e2e8f0' }}>P.{contract.room?.roomCode} ({contract.room?.building})</span>
                  </div>
                </div>
                <div className="flex-1 pl-3">
                  <div className="text-secondary fw-bold uppercase tracking-wider mb-2" style={{ color: '#94a3b8', fontSize: '0.7rem' }}>Thời hạn</div>
                  <div className="flex items-center gap-2">
                    <CalendarIcon fontSize="small" style={{ color: '#34d399' }} />
                    <span className="fw-bold text-sm" style={{ color: '#e2e8f0' }}>6 tháng</span>
                  </div>
                </div>
              </div>

              {/* Chi tiết: ngày bắt đầu / kết thúc / giá trị / lý do */}
              <div className="flex flex-col gap-3 mb-8 text-sm flex-grow px-2">
                <div className="flex justify-between items-center py-2 border-b border-dashed" style={{ borderBottomColor: 'rgba(255,255,255,0.05)' }}>
                  <span className="text-secondary" style={{ color: '#94a3b8' }}>Ngày bắt đầu:</span>
                  <span className="fw-bold" style={{ color: '#cbd5e1' }}>{contract.startDate}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-dashed" style={{ borderBottomColor: 'rgba(255,255,255,0.05)' }}>
                  <span className="text-secondary" style={{ color: '#94a3b8' }}>Ngày kết thúc:</span>
                  <span className="fw-bold" style={{ color: '#cbd5e1' }}>{contract.endDate}</span>
                </div>
                {contract.amount != null && (
                  <div className="flex justify-between items-center py-2 border-b border-dashed" style={{ borderBottomColor: 'rgba(255,255,255,0.05)' }}>
                    <span className="text-secondary" style={{ color: '#94a3b8' }}>Giá trị:</span>
                    <span className="fw-bold text-lg gradient-text-price">
                      {contract.amount.toLocaleString('vi-VN')} ₫
                    </span>
                  </div>
                )}
                {contract.rejectReason && (
                  <div className="flex justify-between items-start py-2 gap-3 mt-2 p-3 rounded-lg" style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                    <span className="text-error whitespace-nowrap opacity-80" style={{ fontSize: '0.8rem', marginTop: '2px' }}>Lý do từ chối:</span>
                    <span className="fw-bold text-error text-right" style={{ fontSize: '0.85rem' }}>{contract.rejectReason}</span>
                  </div>
                )}
              </div>

              {/* Footer: nút hành động */}
              <div className="mt-auto pt-6 border-t" style={{ borderTopColor: 'rgba(255,255,255,0.05)' }}>
                {contract.status === 'PENDING_STUDENT' ? (
                  <div className="flex gap-4">
                    <button className="action-btn action-btn-success flex-1" onClick={() => handleAccept(contract.id)}>
                      <ActiveIcon fontSize="small" /> Xác nhận
                    </button>
                    <button className="action-btn action-btn-ghost-error flex-1" onClick={() => handleReject(contract.id)}>
                      <CancelIcon fontSize="small" /> Từ chối
                    </button>
                  </div>
                ) : contract.status === 'ACTIVE' ? (
                  <div className="flex gap-4">
                    <button className="action-btn action-btn-ghost-primary flex-1" onClick={() => setTransferModal({ open: true, contractId: contract.id })}>
                      <TransferIcon fontSize="small" /> Đổi phòng
                    </button>
                    <button className="action-btn action-btn-primary flex-1" onClick={() => handleDownloadPdf(contract.id)}>
                      <DownloadIcon fontSize="small" /> Tải PDF
                    </button>
                  </div>
                ) : (
                  <button className="action-btn action-btn-dashed-error w-full" onClick={() => handleDelete(contract.id)}>
                    <DeleteIcon fontSize="small" /> Xóa khoản mục này
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        );
      })()}

      {/* ── Modal yêu cầu đổi phòng ── */}
      {transferModal.open && (
        <div className="modal-overlay">
          <div className="modal modal-sm" style={{ maxWidth: '450px' }}>
            <div className="modal-header justify-between">
              <h5 className="mb-0 flex items-center text-primary">
                <TransferIcon className="mr-2" /> Yêu cầu đổi phòng
              </h5>
              <button 
                className="icon-btn" 
                onClick={() => setTransferModal({ open: false, contractId: null })}
              >
                <CloseIcon />
              </button>
            </div>
            
            <div className="modal-body">
              <p className="text-secondary text-sm mb-4">
                Bạn đang yêu cầu chuyển sang phòng khác. Ban quản lý sẽ xem xét và phản hồi.
              </p>
              
              <div className="form-group mb-4">
                <label className="form-label" htmlFor="room-select">Chọn phòng muốn chuyển đến <span className="text-error">*</span></label>
                <select 
                  id="room-select"
                  className="form-control form-select"
                  value={selectedRoomId}
                  onChange={e => setSelectedRoomId(e.target.value)}
                  required
                >
                  <option value="" disabled>-- Chọn phòng --</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id} disabled={r.locked || r.currentCapacity >= r.maxCapacity}>
                      Phòng {r.roomCode} ({r.currentCapacity}/{r.maxCapacity} người)
                      {r.locked ? ' - Khóa' : r.currentCapacity >= r.maxCapacity ? ' - Đầy' : ''}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group mb-2">
                <label className="form-label" htmlFor="transfer-reason">Lý do đổi phòng <span className="text-error">*</span></label>
                <textarea 
                  id="transfer-reason"
                  className="form-control form-textarea" 
                  rows="3" 
                  placeholder="Ví dụ: Không hợp với bạn cùng phòng..."
                  value={transferReason} 
                  onChange={e => setTransferReason(e.target.value)}
                  required
                ></textarea>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-text border-color" onClick={() => setTransferModal({ open: false, contractId: null })}>
                Hủy
              </button>
              <button className="btn btn-primary" onClick={handleTransferRequest}>
                Gửi yêu cầu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal từ chối hợp đồng ── */}
      {rejectModal.open && (
        <div className="modal-overlay">
          <div className="modal modal-sm" style={{ maxWidth: '400px' }}>
            <div className="modal-header justify-between">
              <h5 className="mb-0 flex items-center text-error">
                <CancelIcon style={{ marginRight: '8px' }} /> Từ chối hợp đồng
              </h5>
              <button 
                className="icon-btn" 
                onClick={() => setRejectModal({ open: false, contractId: null, reason: '' })}
              >
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={confirmReject}>
              <div className="modal-body">
                <div className="form-group mb-0">
                  <label className="form-label">Nhập lý do từ chối *</label>
                  <textarea 
                    className="form-control form-textarea" 
                    rows="3" 
                    placeholder="Ví dụ: Đã tìm được chỗ ở khác..."
                    value={rejectModal.reason} 
                    onChange={e => setRejectModal({ ...rejectModal, reason: e.target.value })}
                    required
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text border-color" onClick={() => setRejectModal({ open: false, contractId: null, reason: '' })}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-error">
                  Từ chối
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Xóa hợp đồng"
        message="Xóa hợp đồng này khỏi danh sách của bạn?"
        confirmLabel="Xóa"
        confirmColor="error"
      />
    </div>
  );
};

export default StudentContracts;
