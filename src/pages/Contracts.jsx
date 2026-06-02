import { useState, useEffect } from 'react';
import { 
  CheckCircle as ActiveIcon, 
  Cancel as TerminatedIcon, 
  Schedule as PendingIcon, 
  Download as DownloadIcon,
  Refresh as RenewIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Description as ContractIcon,
  Cancel as CancelIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { contractsAPI, studentsAPI, roomsAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import ConfirmDialog from '../components/ConfirmDialog';
import '../styles/html-ui.css';

const Contracts = () => {
  const [contracts, setContracts] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ studentId: '', roomId: '', startDate: '', endDate: '' });
  
  const [renewModal, setRenewModal] = useState({ open: false, contractId: null });
  const [renewMonths, setRenewMonths] = useState(6);

  const [terminateConfirm, setTerminateConfirm] = useState({ open: false, id: null });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });
  const [search, setSearch] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, rRes] = await Promise.all([
        contractsAPI.getAll(),
        studentsAPI.getAll(),
        roomsAPI.getAll()
      ]);
      setContracts(cRes.data);
      setStudents(sRes.data);
      setRooms(rRes.data);
    } catch { 
      toast.error('Lỗi khi tải dữ liệu'); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await contractsAPI.create({ ...formData, studentId: +formData.studentId, roomId: +formData.roomId });
      toast.success('Tạo hợp đồng thành công!');
      setShowModal(false);
      fetchData();
    } catch (e) { 
      toast.error(e.response?.data || 'Lỗi khi tạo hợp đồng'); 
    }
  };

  const handleTerminate = (id) => {
    setTerminateConfirm({ open: true, id });
  };

  const confirmTerminate = async () => {
    try {
      await contractsAPI.terminate(terminateConfirm.id);
      toast.success('Đã chấm dứt hợp đồng');
      fetchData();
    } catch { 
      toast.error('Lỗi khi chấm dứt hợp đồng'); 
    }
    setTerminateConfirm({ open: false, id: null });
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await contractsAPI.delete(deleteConfirm.id);
      toast.success('Đã xóa hợp đồng');
      fetchData();
    } catch { 
      toast.error('Lỗi khi xóa hợp đồng'); 
    }
    setDeleteConfirm({ open: false, id: null });
  };

  const handleRenew = async () => {
    if (!renewModal.contractId) return;
    try {
      await contractsAPI.renew(renewModal.contractId, renewMonths);
      toast.success(`Đã gia hạn hợp đồng thêm ${renewMonths} tháng!`);
      setRenewModal({ open: false, contractId: null });
      fetchData();
    } catch (e) { 
      toast.error(e.response?.data || 'Lỗi khi gia hạn'); 
    }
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
    } catch {
      toast.error('Lỗi khi tải file PDF');
    }
  };

  const getStatusStyle = (s) => {
    switch (s) {
      case 'ACTIVE':              return { klass: 'active',  label: 'Hiệu lực',      icon: <ActiveIcon fontSize="small" /> };
      case 'PENDING_STUDENT':     return { klass: 'warning', label: 'Chờ xác nhận', icon: <PendingIcon fontSize="small" /> };
      case 'REJECTED_BY_STUDENT': return { klass: 'error',   label: 'Bị từ chối',   icon: <CancelIcon fontSize="small" /> };
      default:                    return { klass: 'error',   label: 'Đã chấm dứt',   icon: <TerminatedIcon fontSize="small" /> };
    }
  };

  const q = search.trim().toLowerCase();
  const displayed = q
    ? contracts.filter(c =>
        c.student?.fullName?.toLowerCase().includes(q) ||
        c.student?.studentCode?.toLowerCase().includes(q) ||
        c.room?.roomCode?.toLowerCase().includes(q) ||
        c.room?.building?.toLowerCase().includes(q)
      )
    : contracts;

  return (
    <div className="html-ui">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h4 className="mb-2">Quản lý Hợp Đồng</h4>
          <p className="text-secondary">
            Hợp đồng ở ký túc xá giữa sinh viên và nhà trường
          </p>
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
          <button 
            className="btn btn-primary" 
            onClick={() => setShowModal(true)}
          >
            <AddIcon fontSize="small" className="mr-2" />
            Tạo Hợp Đồng
          </button>
        </div>
      </div>

      <div className="glass-card neon-top-primary p-0">
        <div className="table-container border-0 rounded-0 bg-transparent">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sinh viên</th>
                <th>Phòng</th>
                <th>Thời gian</th>
                <th>Giá trị</th>
                <th>Trạng thái</th>
                <th className="text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-4"><div className="spinner"></div></td></tr>
              ) : displayed.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-4 text-secondary">{search ? 'Không tìm thấy kết quả' : 'Không có hợp đồng nào'}</td></tr>
              ) : displayed.map(c => {
                const ss = getStatusStyle(c.status);
                return (
                  <tr key={c.id}>
                    <td>
                      <div className="fw-bold fs-sm text-e2e8f0">{c.student?.fullName}</div>
                      <div className="text-secondary fs-xs">{c.student?.studentCode}</div>
                    </td>
                    <td>
                      <div className="fw-bold fs-sm text-primary">
                        Phòng {c.room?.roomCode}
                      </div>
                      <div className="text-secondary fs-xs">Tòa {c.room?.building}</div>
                    </td>
                    <td>
                      <div className="fs-sm fw-600 text-cbd5e1">
                        Từ: {c.startDate ? new Date(c.startDate).toLocaleDateString('vi-VN') : '—'}
                      </div>
                      <div className="fs-sm fw-600 text-cbd5e1">
                        Đến: {c.endDate ? new Date(c.endDate).toLocaleDateString('vi-VN') : '—'}
                      </div>
                    </td>
                    <td>
                      <div className="fw-bold gradient-text-price fs-sm">
                        {c.amount !== undefined && c.amount !== null ? `${c.amount.toLocaleString('vi-VN')} ₫` : '—'}
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`table-status-chip ${ss.klass}`}>
                          {ss.icon} {ss.label}
                        </span>
                        {c.rejectReason && (
                          <div className="text-error fs-xs" title={c.rejectReason}>
                            Lý do: {c.rejectReason}
                          </div>
                        )}
                      </div>
                    </td>
                    <td align="right">
                      <div className="flex gap-2 justify-end items-center">
                        <button className="icon-action-btn download" title="Tải PDF" onClick={() => handleDownloadPdf(c.id)}>
                          <DownloadIcon fontSize="small" />
                        </button>
                        {c.status === 'ACTIVE' && (
                          <>
                            <button className="icon-action-btn renew" title="Gia hạn hợp đồng" onClick={() => { setRenewModal({ open: true, contractId: c.id }); setRenewMonths(6); }}>
                              <RenewIcon fontSize="small" />
                            </button>
                            <button className="terminate-btn" onClick={() => handleTerminate(c.id)}>
                              Chấm dứt
                            </button>
                          </>
                        )}
                        {(c.status === 'TERMINATED' || c.status === 'REJECTED_BY_STUDENT') && (
                          <button className="icon-action-btn delete" title="Xóa hợp đồng" onClick={() => handleDelete(c.id)}>
                            <DeleteIcon fontSize="small" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Create Contract Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-md">
            <div className="modal-header">
              <ContractIcon className="text-primary mr-2" /> Tạo Hợp Đồng Mới
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Sinh viên *</label>
                  <select 
                    required className="form-select" 
                    value={formData.studentId} 
                    onChange={e => setFormData({ ...formData, studentId: e.target.value })}
                  >
                    <option value="" disabled>-- Chọn sinh viên --</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.fullName} ({s.studentCode})</option>)}
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Phòng *</label>
                  <select 
                    required className="form-select" 
                    value={formData.roomId} 
                    onChange={e => setFormData({ ...formData, roomId: e.target.value })}
                  >
                    <option value="" disabled>-- Chọn phòng --</option>
                    {rooms.map(r => <option key={r.id} value={r.id}>Phòng {r.roomCode} - Tòa {r.building}</option>)}
                  </select>
                </div>
                
                <div className="flex gap-4">
                  <div className="form-group mb-0 flex-1">
                    <label className="form-label">Ngày bắt đầu *</label>
                    <input type="date" required className="form-input" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
                  </div>
                  <div className="form-group mb-0 flex-1">
                    <label className="form-label">Ngày kết thúc *</label>
                    <input type="date" required className="form-input" value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Tạo hợp đồng</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Renew Modal */}
      {renewModal.open && (
        <div className="modal-overlay">
          <div className="modal modal-sm">
            <div className="modal-header">
              <RenewIcon className="text-primary mr-2" /> Gia hạn hợp đồng
            </div>
            <div className="modal-body">
              <div className="form-group mb-0">
                <label className="form-label">Chọn thời gian gia hạn</label>
                <select 
                  className="form-select" 
                  value={renewMonths} 
                  onChange={e => setRenewMonths(Number(e.target.value))}
                >
                  <option value={3}>3 tháng</option>
                  <option value={6}>6 tháng</option>
                  <option value={12}>12 tháng</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-text border-color" onClick={() => setRenewModal({ open: false, contractId: null })}>Hủy</button>
              <button type="button" className="btn btn-primary" onClick={handleRenew}>Gia hạn ngay</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={terminateConfirm.open}
        onClose={() => setTerminateConfirm({ open: false, id: null })}
        onConfirm={confirmTerminate}
        title="Chấm dứt hợp đồng"
        message="Trạng thái hợp đồng sẽ chuyển sang đã chấm dứt. Xác nhận?"
        confirmLabel="Chấm dứt"
        confirmColor="error"
      />

      <ConfirmDialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Xóa hợp đồng"
        message="Xác nhận xóa hợp đồng này khỏi hệ thống?"
        confirmLabel="Xóa"
        confirmColor="error"
      />
    </div>
  );
};

export default Contracts;
