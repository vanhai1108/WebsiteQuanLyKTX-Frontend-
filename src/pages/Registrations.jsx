import { useState, useEffect } from 'react';
import {
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  Schedule as PendingIcon,
  Refresh as RefreshIcon,
  Assignment as ContractIcon,
  PostAdd as CreateContractIcon,
  Delete as DeleteIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { registrationsAPI, contractsAPI } from '../services/api';
import { formatDate } from '../utils/format';
import ConfirmDialog from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import '../styles/html-ui.css';

const STATUS_CONFIG = {
  PENDING:          { label: 'Chờ duyệt',   color: 'warning', icon: <PendingIcon fontSize="small" /> },
  CONTRACT_CREATED: { label: 'Đã tạo HĐ',   color: 'info',    icon: <ContractIcon fontSize="small" /> },
  APPROVED:         { label: 'Đã duyệt',    color: 'success', icon: <ApprovedIcon fontSize="small" /> },
  REJECTED:         { label: 'Từ chối',     color: 'error',   icon: <RejectedIcon fontSize="small" /> },
};

const FILTERS = ['ALL', 'PENDING', 'CONTRACT_CREATED', 'APPROVED', 'REJECTED'];

const Registrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const [showContractModal, setShowContractModal] = useState(false);
  const [selectedReg, setSelectedReg] = useState(null);
  const [contractForm, setContractForm] = useState({ startDate: '', endDate: '', amount: '' });

  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });
  const [rejectConfirm, setRejectConfirm] = useState({ open: false, id: null });

  useEffect(() => { fetchRegistrations(); }, []);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const res = await registrationsAPI.getAll();
      setRegistrations(res.data);
    } catch {
      toast.error('Lỗi khi tải danh sách đơn đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const openContractModal = (reg) => {
    const today = new Date();
    const sixMonthsLater = new Date(today);
    sixMonthsLater.setMonth(today.getMonth() + 6);
    setSelectedReg(reg);
    setContractForm({
      startDate: today.toISOString().split('T')[0],
      endDate: sixMonthsLater.toISOString().split('T')[0],
      amount: '',
    });
    setShowContractModal(true);
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      await contractsAPI.create({
        ...contractForm,
        studentId: selectedReg.student.id,
        roomId: selectedReg.room.id,
        registrationId: selectedReg.id,
        amount: +contractForm.amount,
      });
      toast.success('Đã tạo hợp đồng, chờ sinh viên xác nhận!');
      setShowContractModal(false);
      fetchRegistrations();
    } catch (err) {
      toast.error(err.response?.data || 'Lỗi khi tạo hợp đồng');
    }
  };

  const handleReject = async () => {
    try {
      await registrationsAPI.reject(rejectConfirm.id);
      toast.success('Đã từ chối đơn đăng ký');
      setRejectConfirm({ open: false, id: null });
      fetchRegistrations();
    } catch (err) {
      toast.error(err.response?.data || 'Lỗi khi từ chối đơn');
    }
  };

  const handleDelete = async () => {
    try {
      await registrationsAPI.delete(deleteConfirm.id);
      toast.success('Đã xóa đơn đăng ký');
      setDeleteConfirm({ open: false, id: null });
      fetchRegistrations();
    } catch (err) {
      toast.error(err.response?.data || 'Lỗi khi xóa đơn');
      setDeleteConfirm({ open: false, id: null });
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = registrations.filter(r => {
    const matchFilter = filter === 'ALL' || r.status === filter;
    const matchSearch = !q ||
      r.student?.fullName?.toLowerCase().includes(q) ||
      r.student?.studentCode?.toLowerCase().includes(q) ||
      r.room?.roomCode?.toLowerCase().includes(q) ||
      r.room?.building?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="html-ui">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h4 className="mb-2">Đơn Đăng Ký Phòng</h4>
          <p className="text-secondary">Xét duyệt yêu cầu đăng ký phòng của sinh viên</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="search-bar-wrapper">
            <span className="search-icon"><SearchIcon fontSize="small" /></span>
            <input
              className="search-input"
              placeholder="Tìm theo tên, mã SV, phòng..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-outlined-primary" onClick={fetchRegistrations}>
            <RefreshIcon fontSize="small"/> Làm mới
          </button>
        </div>
      </div>

      {/* Tabs filter trạng thái */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {FILTERS.map(f => {
          const count = f === 'ALL' ? registrations.length : registrations.filter(r => r.status === f).length;
          const cfg = STATUS_CONFIG[f];
          const isSelected = filter === f;
          
          let btnClass = 'btn ';
          if (f === 'ALL') btnClass += isSelected ? 'btn-primary' : 'btn-outlined-primary';
          else if (cfg.color === 'warning') btnClass += isSelected ? 'btn-warning' : 'btn-outlined-warning';
          else if (cfg.color === 'success') btnClass += isSelected ? 'btn-success' : 'btn-outlined-success';
          else if (cfg.color === 'error') btnClass += isSelected ? 'btn-error' : 'btn-outlined-error';
          else btnClass += isSelected ? 'btn-primary' : 'btn-outlined-primary'; // fallback cho info

          return (
            <button
              key={f}
              className={btnClass}
              onClick={() => setFilter(f)}
              style={{ whiteSpace: 'nowrap' }}
            >
              {f === 'ALL' ? 'Tất cả' : cfg.label}
              <span className={`badge ml-2 ${isSelected ? 'filter-badge-active' : 'filter-badge-inactive'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bảng đơn đăng ký */}
      <div className="glass-card neon-top-primary p-0">
        <div className="table-container border-0 rounded-0 bg-transparent">
          <table className="data-table">
          <thead>
            <tr>
              <th>Sinh viên</th>
              <th>Phòng yêu cầu</th>
              <th>Ngày gửi</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="text-center py-4"><div className="spinner"></div></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-4 text-secondary">{search ? 'Không tìm thấy kết quả' : 'Không có đơn nào'}</td></tr>
            ) : filtered.map(reg => {
              const cfg = STATUS_CONFIG[reg.status] || { label: reg.status, color: 'default', icon: null };
              return (
                <tr key={reg.id}>
                  <td>
                    <div className="fw-bold" style={{ fontSize: '0.875rem' }}>{reg.student?.fullName}</div>
                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                      {reg.student?.studentCode} • {reg.student?.phone}
                    </div>
                  </td>

                  <td>
                    <div className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
                      Phòng {reg.room?.roomCode}
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>Tòa {reg.room?.building}</div>
                  </td>

                  <td>{formatDate(reg.requestDate)}</td>

                  <td>
                    <span className={`table-status-chip ${cfg.color === 'success' ? 'active' : cfg.color === 'info' ? 'primary' : cfg.color}`}>
                      <span className="flex mr-1">{cfg.icon}</span> {cfg.label}
                    </span>
                  </td>

                  <td align="right">
                    {reg.status === 'PENDING' && (
                      <div className="flex gap-2 justify-end">
                        <button className="btn btn-success btn-sm" onClick={() => openContractModal(reg)}>
                          <CreateContractIcon fontSize="small" /> Tạo HĐ
                        </button>
                        <button className="btn btn-outlined-error btn-sm" onClick={() => setRejectConfirm({ open: true, id: reg.id })}>
                          Từ chối
                        </button>
                      </div>
                    )}
                    {(reg.status === 'APPROVED' || reg.status === 'REJECTED') && (
                      <button className="btn btn-outlined-error btn-sm" onClick={() => setDeleteConfirm({ open: true, id: reg.id })}>
                        <DeleteIcon fontSize="small" /> Xóa
                      </button>
                    )}
                    {!['PENDING', 'APPROVED', 'REJECTED'].includes(reg.status) && (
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

      {/* ── Modal tạo hợp đồng ── */}
      {showContractModal && (
        <div className="modal-overlay">
          <div className="modal modal-sm">
            <div className="modal-header">
              <CreateContractIcon htmlColor="var(--primary-color)" /> Tạo Hợp Đồng
            </div>
            <form onSubmit={handleCreateContract}>
              <div className="modal-body">
                  <p className="text-secondary mb-4">
                    Gửi hợp đồng cho sinh viên{' '}
                    <span className="fw-bold" style={{ color: 'var(--text-primary)' }}>
                      {selectedReg?.student.fullName}
                    </span>{' '}
                    — Phòng{' '}
                    <span className="fw-bold" style={{ color: 'var(--text-primary)' }}>
                      {selectedReg?.room.roomCode}
                    </span>.
                  </p>
                  
                  <div className="form-group">
                    <label className="form-label">Số tiền (VNĐ) *</label>
                    <input type="number" required className="form-input" min="0" placeholder="VD: 5000000"
                      value={contractForm.amount}
                      onChange={e => setContractForm({ ...contractForm, amount: e.target.value })} 
                    />
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Ngày bắt đầu *</label>
                      <input type="date" required className="form-input"
                        value={contractForm.startDate}
                        onChange={e => setContractForm({ ...contractForm, startDate: e.target.value })} 
                      />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Ngày kết thúc *</label>
                      <input type="date" required className="form-input"
                        value={contractForm.endDate}
                        onChange={e => setContractForm({ ...contractForm, endDate: e.target.value })} 
                      />
                    </div>
                  </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={() => setShowContractModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Tạo hợp đồng</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={rejectConfirm.open}
        onClose={() => setRejectConfirm({ open: false, id: null })}
        onConfirm={handleReject}
        title="Từ chối đơn đăng ký"
        message="Bạn có chắc chắn muốn từ chối đơn đăng ký này?"
        confirmLabel="Từ chối"
        confirmColor="error"
      />

      <ConfirmDialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        title="Xóa đơn đăng ký"
        message="Bạn có chắc chắn muốn xóa vĩnh viễn đơn đăng ký này? Hành động này không thể hoàn tác."
        confirmLabel="Xóa đơn"
        confirmColor="error"
      />
    </div>
  );
};

export default Registrations;

