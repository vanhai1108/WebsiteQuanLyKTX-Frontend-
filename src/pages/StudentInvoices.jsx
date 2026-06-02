import { useState, useEffect } from 'react';
import {
  CheckCircle as PaidIcon,
  Schedule as UnpaidIcon,
  CreditCard as OverdueIcon,
  HourglassEmpty as PendingIcon,
  QrCode as QrCodeIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { invoicesAPI } from '../services/api';
import { formatCurrency } from '../utils/format';
import '../styles/html-ui.css';

// ── Config trạng thái ─────────────────────────────────────────────────────
const statusConfig = {
  PAID:    { label: 'Đã thanh toán',    color: 'success', icon: <PaidIcon fontSize="small" /> },
  UNPAID:  { label: 'Chưa thanh toán',  color: 'warning', icon: <UnpaidIcon fontSize="small" /> },
  OVERDUE: { label: 'Quá hạn',          color: 'error',   icon: <OverdueIcon fontSize="small" /> },
  PENDING: { label: 'Chờ duyệt',        color: 'info',    icon: <PendingIcon fontSize="small" /> },
};

// ── VietQR helper ─────────────────────────────────────────────────────────
const generateQR = (amount, desc) => {
  const bank = 'MB';
  const account = '0987654321';
  const info = encodeURIComponent(`Thanh toan ${desc}`.slice(0, 25));
  return `https://img.vietqr.io/image/${bank}-${account}-compact2.jpg?amount=${Math.round(amount)}&addInfo=${info}&accountName=KY%20TUC%20XA`;
};

// ── Component ─────────────────────────────────────────────────────────────
const StudentInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingInvoice, setPayingInvoice] = useState(null);
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [paidAt, setPaidAt] = useState('');
  const [search, setSearch] = useState('');

  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  const fetchInvoices = () => {
    if (!user?.id) return;
    invoicesAPI.getByStudent(user.id)
      .then(res => setInvoices(res.data))
      .catch(() => toast.error('Lỗi khi tải hóa đơn'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchInvoices(); }, []);

  // ── Actions ────────────────────────────────────────────────────────────
  const handleConfirmPayment = async () => {
    if (!payingInvoice) return;
    setPaying(true);
    try {
      await invoicesAPI.updateStatus(payingInvoice.id, 'PENDING');
      const now = new Date().toLocaleString('vi-VN');
      setPaidAt(now);
      setReceipt(payingInvoice);
      setPayingInvoice(null);
      toast.success('Đã gửi yêu cầu duyệt thanh toán!');
      fetchInvoices();
    } catch {
      toast.error('Lỗi khi xác nhận thanh toán');
    } finally {
      setPaying(false);
    }
  };

  const totalUnpaid = invoices.filter(i => i.status === 'UNPAID').reduce((s, i) => s + (i.amount || 0), 0);
  const q = search.trim().toLowerCase();
  const filteredInvoices = q
    ? invoices.filter(inv =>
        inv.description?.toLowerCase().includes(q)
      )
    : invoices;

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="html-ui">
      <div className="mb-6">
        <div className="flex justify-between items-end">
          <div>
            <h4 className="mb-2">Hóa Đơn Của Tôi</h4>
            <p className="text-secondary">Theo dõi các khoản phí ký túc xá của bạn</p>
          </div>
          <div className="search-bar-wrapper">
            <span className="search-icon"><SearchIcon fontSize="small" /></span>
            <input
              className="search-input"
              placeholder="Tìm theo nội dung, tháng..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="glass-card hover-lift neon-top-primary">
          <div className="card-content">
            <div className="text-secondary mb-2" style={{ fontSize: '0.875rem' }}>Tổng hóa đơn</div>
            <h4 style={{ margin: 0 }}>{invoices.length}</h4>
          </div>
        </div>
        
        <div className="glass-card hover-lift neon-top-warning">
          <div className="card-content">
            <div className="text-warning mb-2" style={{ fontSize: '0.875rem' }}>Chưa thanh toán</div>
            <h4 style={{ margin: 0, color: 'var(--warning-color)' }}>
              {invoices.filter(i => i.status === 'UNPAID').length}
            </h4>
          </div>
        </div>
        
        <div className="glass-card hover-lift neon-top-error">
          <div className="card-content">
            <div className="text-error mb-2" style={{ fontSize: '0.875rem' }}>Tổng nợ chưa đóng</div>
            <h4 style={{ margin: 0, color: 'var(--error-color)' }}>
              {totalUnpaid.toLocaleString('vi-VN')} ₫
            </h4>
          </div>
        </div>
      </div>

      {/* Bảng hóa đơn */}
      <div className="glass-card neon-top-primary p-0">
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="spinner"></div>
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex justify-center items-center py-8 text-secondary">
            Chưa có hóa đơn nào
          </div>
        ) : (
          <div className="table-container border-0 rounded-0 bg-transparent">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã HĐ</th>
                  <th>Nội dung</th>
                  <th>Thời gian</th>
                  <th>Số tiền</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: 'right' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-4 text-secondary">{search ? 'Không tìm thấy kết quả' : 'Chưa có hóa đơn nào'}</td></tr>
                ) : filteredInvoices.map(inv => {
                  const sc = statusConfig[inv.status] || statusConfig.UNPAID;
                  return (
                    <tr key={inv.id}>
                      <td><span className="fw-bold" style={{ color: '#94a3b8' }}>#{inv.id}</span></td>
                      <td>
                        <div className="fw-bold" title={inv.description} style={{ maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.875rem' }}>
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
                        {inv.status === 'UNPAID' || inv.status === 'OVERDUE' ? (
                          <button 
                            className={`btn btn-${inv.status === 'OVERDUE' ? 'error' : 'primary'}`}
                            style={{ padding: '6px 16px', fontSize: '0.875rem' }}
                            onClick={() => setPayingInvoice(inv)}
                          >
                            <QrCodeIcon fontSize="small" sx={{ mr: 0.5 }} /> Thanh toán
                          </button>
                        ) : inv.status === 'PENDING' ? (
                          <div className="fw-bold" style={{ color: 'var(--info-color)', fontSize: '0.875rem' }}>
                            ⏳ Chờ duyệt
                          </div>
                        ) : (
                          <div className="fw-bold" style={{ color: 'var(--success-color)', fontSize: '0.875rem' }}>
                            ✓ Đã thanh toán
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal QR thanh toán ── */}
      {payingInvoice && (
        <div className="modal-overlay">
          <div className="modal modal-md pt-0" style={{ maxWidth: '400px' }}>
            <div className="modal-header flex items-center mb-0 pb-3" style={{ borderBottom: '1px solid var(--border-color)', marginTop: '20px' }}>
              <QrCodeIcon style={{ color: 'var(--primary-color)', marginRight: '8px' }} /> 
              <span className="fw-bold" style={{ fontSize: '1.125rem' }}>Thanh toán QR</span>
            </div>
            
            <div className="modal-body flex flex-col items-center" style={{ padding: '24px' }}>
              {/* Thông tin hóa đơn */}
              <div className="w-full mb-6 p-4 rounded-lg bg-default border border-default">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Nội dung:</span>
                  <span className="fw-bold" style={{ fontSize: '0.875rem', maxWidth: '180px', textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {payingInvoice.description}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Tháng:</span>
                  <span className="fw-bold" style={{ fontSize: '0.875rem' }}>{payingInvoice.billingMonth}</span>
                </div>
                <div className="flex justify-between items-center pt-2" style={{ borderTop: '1px dashed var(--border-color)' }}>
                  <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Số tiền:</span>
                  <span className="fw-bold text-primary" style={{ fontSize: '1.25rem', color: 'var(--primary-color)' }}>
                    {(payingInvoice.amount || 0).toLocaleString('vi-VN')} ₫
                  </span>
                </div>
              </div>

              {/* Ảnh QR */}
              <div className="mb-4 bg-white p-2 rounded-lg" style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <img
                  src={generateQR(payingInvoice.amount, payingInvoice.description)}
                  alt="QR thanh toán"
                  style={{ width: '220px', height: '220px', display: 'block', borderRadius: '4px' }}
                  onError={(e) => {
                    e.target.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=MBBank|0987654321|${payingInvoice.amount}`;
                  }}
                />
              </div>

              <div className="text-center w-full mb-6">
                <div className="text-secondary mb-1" style={{ fontSize: '0.875rem' }}>
                  <b>MB Bank</b> • TK: <b>0987654321</b>
                </div>
                <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                  Chủ TK: <b>QUY KY TUC XA</b>
                </div>
              </div>

              <div className="flex w-full gap-3">
                <button 
                  className="btn btn-outlined flex-1" 
                  onClick={() => setPayingInvoice(null)}
                >
                  Hủy
                </button>
                <button 
                  className="btn btn-secondary flex-1"
                  disabled={paying} 
                  onClick={handleConfirmPayment}
                >
                  {paying ? 'Đang xử lý...' : 'Tôi đã thanh toán'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal biên lai thanh toán ── */}
      {receipt && (
        <div className="modal-overlay">
          <div className="modal modal-md p-0" style={{ maxWidth: '400px', overflow: 'hidden' }}>
            <div className="p-6 text-center" style={{ backgroundColor: 'var(--success-light)', borderBottom: '1px solid var(--border-color)' }}>
              <div className="flex justify-center mb-3">
                <div className="rounded-circle flex items-center justify-center bg-white text-success" style={{ width: '64px', height: '64px' }}>
                  <PaidIcon style={{ fontSize: '40px' }} />
                </div>
              </div>
              <h4 style={{ margin: 0, marginBottom: '8px', color: 'var(--text-primary)' }}>Thanh Toán Thành Công</h4>
              <p className="text-success" style={{ margin: 0, fontSize: '0.875rem' }}>Hóa đơn đã được xác nhận</p>
            </div>

            <div className="p-6 bg-default">
              <div className="bg-paper p-4 rounded-lg border border-default mb-6 relative">
                <div className="text-center mb-4 pb-3" style={{ borderBottom: '1px dashed var(--border-color)' }}>
                  <span className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem', letterSpacing: '1px' }}>
                    KÝ TÚC XÁ — HÓA ĐƠN
                  </span>
                </div>
                
                <div className="flex justify-between items-center mb-3">
                  <span className="text-secondary" style={{ fontSize: '0.875rem' }}>HD Số:</span>
                  <span className="fw-bold" style={{ fontSize: '0.875rem' }}>#{receipt.id}</span>
                </div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Thời gian:</span>
                  <span className="fw-bold" style={{ fontSize: '0.875rem' }}>{paidAt}</span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Nội dung:</span>
                  <span className="fw-bold" style={{ fontSize: '0.875rem', maxWidth: '160px', textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {receipt.description}
                  </span>
                </div>
                
                <div className="flex justify-between items-center pt-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                  <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Thanh toán:</span>
                  <span className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '1.25rem' }}>
                    {(receipt.amount || 0).toLocaleString('vi-VN')} ₫
                  </span>
                </div>
              </div>
              
              <button className="btn btn-primary w-full py-3" onClick={() => setReceipt(null)}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentInvoices;
