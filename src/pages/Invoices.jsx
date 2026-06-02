import { useState, useEffect } from 'react';
import { 
  Add as AddIcon, CheckCircle as PaidIcon, 
  Schedule as UnpaidIcon, Warning as OverdueIcon,
  Search as SearchIcon, HourglassEmpty as PendingIcon,
  Check as AcceptIcon, Close as RejectIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { invoicesAPI, studentsAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import '../styles/html-ui.css';

const statusConfig = {
  PAID: { label: 'Đã thanh toán', color: 'success', icon: <PaidIcon fontSize="small" /> },
  UNPAID: { label: 'Chưa thanh toán', color: 'warning', icon: <UnpaidIcon fontSize="small" /> },
  OVERDUE: { label: 'Quá hạn', color: 'error', icon: <OverdueIcon fontSize="small" /> },
  PENDING: { label: 'Chờ duyệt', color: 'info', icon: <PendingIcon fontSize="small" /> },
};

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [approveModal, setApproveModal] = useState({ show: false, invoice: null, action: '' });
  const [formData, setFormData] = useState({
    studentId: '',
    description: '',
    amount: '',
    createDate: new Date().toISOString().substring(0, 10),
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10)
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, stuRes] = await Promise.all([
        invoicesAPI.getAll(),
        studentsAPI.getAll()
      ]);
      setInvoices(invRes.data);
      setStudents(stuRes.data);
    } catch {
      toast.error('Lỗi khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await invoicesAPI.createForStudent(formData.studentId, { ...formData, amount: +formData.amount });
      toast.success('Tạo hóa đơn thành công!');
      setShowModal(false);
      fetchData();
    } catch (e) {
      toast.error(e.response?.data || 'Lỗi khi tạo hóa đơn');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      if (!window.confirm('Chắc chắn thu tiền hóa đơn này?')) return;
      await invoicesAPI.updateStatus(id, 'PAID');
      toast.success('Đã đánh dấu thanh toán thành công!');
      fetchData();
    } catch {
      toast.error('Lỗi khi cập nhật trạng thái');
    }
  };

  const handleConfirmAction = async () => {
    if (!approveModal.invoice) return;
    try {
      if (approveModal.action === 'APPROVE') {
        await invoicesAPI.updateStatus(approveModal.invoice.id, 'PAID');
        toast.success('Đã duyệt hóa đơn thành công!');
      } else {
        await invoicesAPI.updateStatus(approveModal.invoice.id, 'UNPAID');
        toast.success('Đã từ chối thanh toán!');
      }
      setApproveModal({ show: false, invoice: null, action: '' });
      fetchData();
    } catch {
      toast.error('Lỗi khi thực hiện thao tác');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = invoices.filter(inv => {
    const matchFilter = filter === 'ALL' || inv.status === filter;
    const matchSearch = !q ||
      inv.student?.fullName?.toLowerCase().includes(q) ||
      inv.student?.studentCode?.toLowerCase().includes(q) ||
      inv.description?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="html-ui">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h4 className="mb-2">Quản lý Hóa Đơn</h4>
          <p className="text-secondary">
            Quản lý phí ký túc xá và theo dõi thanh toán
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="search-bar-wrapper">
            <span className="search-icon"><SearchIcon fontSize="small" /></span>
            <input
              className="search-input"
              placeholder="Tìm theo tên, mã SV, nội dung..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button 
            className="btn btn-primary" 
            onClick={() => setShowModal(true)}
          >
            <AddIcon fontSize="small" style={{ marginRight: '8px' }} />
            Tạo Hóa Đơn
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {(['UNPAID', 'PENDING', 'PAID', 'OVERDUE']).map(s => {
          const count = invoices.filter(i => i.status === s).length;
          const total = invoices.filter(i => i.status === s).reduce((sum, i) => sum + (i.amount || 0), 0);
          const sc = statusConfig[s];
          return (
            <div key={s} className={`glass-card hover-lift neon-top-${sc.color}`}>
              <div className="card-content">
                <div className={`flex items-center gap-2 text-${sc.color} mb-3`}>
                  {sc.icon}
                  <div className="fw-bold" style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>
                    {sc.label}
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mb-1">
                  <h3 style={{ margin: 0 }}>{count}</h3>
                  <span className="text-secondary">hóa đơn</span>
                </div>
                <div className="text-secondary fw-bold" style={{ fontSize: '1.125rem' }}>
                  {total.toLocaleString('vi-VN')} ₫
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-outlined-primary'} !py-2 !px-4`}
          onClick={() => setFilter('ALL')}
          style={{ textTransform: 'none', fontWeight: filter === 'ALL' ? 600 : 500 }}
        >
          Tất cả
        </button>
        {(['UNPAID', 'PENDING', 'PAID', 'OVERDUE']).map(f => {
          const sc = statusConfig[f];
          return (
            <button
              key={f}
              className={`btn ${filter === f ? `btn-${sc.color}` : `btn-outlined-${sc.color}`} !py-2 !px-4`}
              onClick={() => setFilter(f)}
              style={{ textTransform: 'none', fontWeight: filter === f ? 600 : 500 }}
            >
              {sc.label}
            </button>
          )
        })}
      </div>

      <div className="glass-card neon-top-primary p-0">
        <div className="table-container border-0 rounded-0 bg-transparent">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã HĐ</th>
                <th>Sinh viên</th>
                <th>Nội dung</th>
                <th>Thời gian</th>
                <th>Số tiền</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="text-center py-4"><div className="spinner"></div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-4 text-secondary">{search ? 'Không tìm thấy kết quả' : 'Không có hóa đơn nào'}</td></tr>
              ) : filtered.map(inv => {
                const sc = statusConfig[inv.status] || statusConfig.UNPAID;
                return (
                  <tr key={inv.id}>
                    <td><span className="fw-bold" style={{ color: '#94a3b8' }}>#{inv.id}</span></td>
                    <td>
                      <div className="fw-bold" style={{ fontSize: '0.875rem' }}>
                        {inv.student?.fullName || 'Không rõ'}
                      </div>
                      <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                        {inv.student?.studentCode}
                      </div>
                    </td>
                    <td>
                      <div title={inv.description} style={{ maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.875rem' }}>
                        {inv.description}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '4px' }}>
                        Tạo: <span className="fw-bold">{inv.createDate ? new Date(inv.createDate).toLocaleDateString('vi-VN') : '—'}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#f87171' }}>
                        Hạn: <span className="fw-bold">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('vi-VN') : '—'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
                        {(inv.amount || 0).toLocaleString('vi-VN')} ₫
                      </div>
                    </td>
                    <td>
                      <span className={`table-status-chip ${sc.color === 'success' ? 'active' : sc.color === 'info' ? 'primary' : sc.color}`}>
                        <span className="flex mr-1">{sc.icon}</span> {sc.label}
                      </span>
                    </td>
                    <td align="right">
                      {inv.status === 'UNPAID' ? (
                        <button 
                          className="btn btn-success" 
                          style={{ padding: '4px 12px', fontSize: '0.8125rem' }}
                          onClick={() => handleMarkPaid(inv.id)}
                        >
                          <PaidIcon fontSize="small" sx={{ mr: 0.5 }} /> Thu tiền
                        </button>
                      ) : inv.status === 'PENDING' ? (
                        <div className="flex gap-2 justify-end">
                          <button 
                            className="btn btn-success" 
                            style={{ padding: '4px 12px', fontSize: '0.8125rem' }}
                            onClick={() => setApproveModal({ show: true, invoice: inv, action: 'APPROVE' })}
                            title="Duyệt"
                          >
                            <AcceptIcon fontSize="small" /> Duyệt
                          </button>
                          <button 
                            className="btn btn-error" 
                            style={{ padding: '4px 12px', fontSize: '0.8125rem' }}
                            onClick={() => setApproveModal({ show: true, invoice: inv, action: 'REJECT' })}
                            title="Từ chối"
                          >
                            <RejectIcon fontSize="small" />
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

      {/* Create Invoice Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-md">
            <div className="modal-header">
              Tạo Hóa Đơn Mới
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
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.fullName} ({s.studentCode})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Nội dung hóa đơn *</label>
                  <input 
                    type="text" required className="form-input" placeholder="VD: Tiền phòng tháng 3/2026"
                    value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Số tiền (₫) *</label>
                  <input 
                    type="number" required min="0" className="form-input" 
                    value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} 
                  />
                </div>

                <div className="flex gap-4">
                  <div className="form-group mb-0" style={{ flex: 1 }}>
                    <label className="form-label">Ngày tạo *</label>
                    <input 
                      type="date" required className="form-input" 
                      value={formData.createDate} onChange={e => setFormData({ ...formData, createDate: e.target.value })} 
                    />
                  </div>
                  <div className="form-group mb-0" style={{ flex: 1 }}>
                    <label className="form-label">Ngày quá hạn *</label>
                    <input 
                      type="date" required className="form-input" 
                      value={formData.dueDate} onChange={e => setFormData({ ...formData, dueDate: e.target.value })} 
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Tạo hóa đơn</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approve/Reject Modal */}
      {approveModal.show && approveModal.invoice && (
        <div className="modal-overlay">
          <div className="modal modal-sm" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              {approveModal.action === 'APPROVE' ? 'Duyệt Thanh Toán' : 'Từ Chối Thanh Toán'}
            </div>
            <div className="modal-body text-center" style={{ padding: '24px 20px' }}>
              <div className="mb-4">
                {approveModal.action === 'APPROVE' ? (
                  <AcceptIcon color="success" style={{ fontSize: 64 }} />
                ) : (
                  <RejectIcon color="error" style={{ fontSize: 64 }} />
                )}
              </div>
              <h4 className="mb-2">Hóa đơn #{approveModal.invoice.id}</h4>
              <p className="text-secondary mb-4">
                Sinh viên: <span className="fw-bold text-primary">{approveModal.invoice.student?.fullName}</span>
              </p>
              <div className="p-4 rounded mb-4" style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <p className="mb-2 text-secondary" style={{ fontSize: '0.875rem' }}>Nội dung: <span className="font-medium text-text">{approveModal.invoice.description}</span></p>
                <div className="fw-bold" style={{ fontSize: '1.25rem', color: approveModal.action === 'APPROVE' ? 'var(--success-color)' : 'var(--error-color)' }}>
                  {(approveModal.invoice.amount || 0).toLocaleString('vi-VN')} ₫
                </div>
              </div>
              <p className="mb-0 text-secondary" style={{ fontSize: '0.875rem' }}>
                {approveModal.action === 'APPROVE' 
                  ? 'Bạn xác nhận hóa đơn này đã được thanh toán đầy đủ?' 
                  : 'Hóa đơn này sẽ bị từ chối và chuyển về trạng thái Chưa thanh toán.'}
              </p>
            </div>
            <div className="modal-footer flex gap-3 justify-end" style={{ borderTop: '1px solid var(--border-color)', padding: '16px 20px' }}>
              <button 
                className="btn btn-outlined-primary flex-1" 
                onClick={() => setApproveModal({ show: false, invoice: null, action: '' })}
              >
                Hủy
              </button>
              <button 
                className={`btn btn-${approveModal.action === 'APPROVE' ? 'success' : 'error'} flex-1`}
                onClick={handleConfirmAction}
              >
                {approveModal.action === 'APPROVE' ? 'Xác nhận Duyệt' : 'Xác nhận Từ chối'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;
