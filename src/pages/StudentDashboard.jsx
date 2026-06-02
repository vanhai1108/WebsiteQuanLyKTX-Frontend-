import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home as HomeIcon,
  Description as ContractIcon,
  AccountBalanceWallet as InvoiceIcon,
  NotificationsActive as NotifIcon,
  CheckCircle as CheckIcon,
  HourglassEmpty as PendingIcon,
  ErrorOutline as ErrorIcon,
  EventNote as EventIcon,
  ArrowUpward as UpTrendIcon
} from '@mui/icons-material';

import { studentsAPI, registrationsAPI, contractsAPI, invoicesAPI, notificationsAPI } from '../services/api';
import { formatCurrency } from '../utils/format';
import StatusChip from '../components/StatusChip';
import '../styles/html-ui.css';

// ── StatCard ──────────────────────────────────────────────────────────────────
const StatCard = ({ title, value, icon, color, onClick }) => (
  <div className="glass-card hover-lift" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default', height: '100%' }}>
    <div className="card-content flex flex-col justify-between" style={{ height: '100%', minHeight: '160px' }}>
      <div className="flex justify-between items-start mb-4">
        <div style={{ color: color, backgroundColor: `${color}15`, padding: '12px', borderRadius: '12px', display: 'flex' }}>
          {icon}
        </div>
      </div>
      <div>
        <h3 className="mb-1" style={{ color: 'var(--text-primary)' }}>{value}</h3>
        <div className="text-secondary fw-bold" style={{ fontSize: '0.875rem' }}>{title}</div>
      </div>
    </div>
  </div>
);

// ── Component ─────────────────────────────────────────────────────────────────
const StudentDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const userJson = localStorage.getItem('user');
      if (!userJson) return;
      const user = JSON.parse(userJson);
      try {
        const [studentRes, regsRes, contractsRes, invoicesRes, notifRes] = await Promise.all([
          studentsAPI.getById(user.id).catch(() => ({ data: null })),
          registrationsAPI.getByStudent(user.id).catch(() => ({ data: [] })),
          contractsAPI.getByStudent(user.id).catch(() => ({ data: [] })),
          invoicesAPI.getByStudent(user.id).catch(() => ({ data: [] })),
          notificationsAPI.get({ role: 'STUDENT', userId: user.id }).catch(() => ({ data: [] })),
        ]);

        const sd = studentRes.data;
        const regs = regsRes.data || [];
        const ctrs = contractsRes.data || [];
        const invs = invoicesRes.data || [];
        const notifs = notifRes.data || [];

        // Trạng thái đăng ký phòng
        let regStatus = 'Chưa có phòng';
        if (sd?.room) {
          regStatus = `Phòng ${sd.room.roomCode}`;
        } else {
          const pendingReg = regs.find(r => r.status === 'PENDING');
          if (pendingReg) {
            regStatus = 'Chờ duyệt';
          } else {
            const latestReg = [...regs].sort((a, b) => {
              const da = a.requestDate ? new Date(a.requestDate) : new Date(0);
              const db = b.requestDate ? new Date(b.requestDate) : new Date(0);
              return db - da;
            })[0];
            if (latestReg?.status === 'REJECTED') regStatus = 'Đã từ chối';
          }
        }

        setStudentData(sd);
        setContracts(ctrs.slice(0, 4));
        setInvoices(invs.slice(0, 5));
        setStats({
          regStatus,
          activeContracts: ctrs.filter(c => c.status === 'ACTIVE').length,
          unpaidInvoices: invs.filter(i => i.status === 'UNPAID').length,
          unpaidTotal: invs.filter(i => i.status === 'UNPAID').reduce((s, i) => s + (i.amount || 0), 0),
          unreadNotifs: notifs.filter(n => !n.isRead).length,
        });
      } catch (err) {
        console.error('Error fetching student dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="html-ui flex justify-center items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner"></div>
    </div>
  );
  if (!stats) return null;

  const regColor = stats.regStatus === 'Chờ duyệt' ? 'var(--warning-color)'
    : stats.regStatus === 'Đã từ chối' ? 'var(--error-color)'
    : stats.regStatus === 'Chưa có phòng' ? 'var(--text-secondary)'
    : 'var(--success-color)';

  return (
    <div className="html-ui">
      {/* Heading */}
      <div className="mb-6">
        <h4 className="mb-2">Cổng Tra Cứu Sinh Viên</h4>
        <p className="text-secondary">
          Xem nhanh tình trạng phòng, hóa đơn và lịch sử hợp đồng của bạn.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
        <StatCard title="Trạng thái đăng ký" value={stats.regStatus}
          icon={<HomeIcon />} color={regColor}
          onClick={() => navigate('/student/rooms')} />
          
        <StatCard title="Hợp đồng hiệu lực" value={stats.activeContracts}
          icon={<ContractIcon />} color="var(--primary-color)"
          onClick={() => navigate('/student/contracts')} />
          
        <StatCard title="Hóa đơn chưa đóng" value={stats.unpaidInvoices}
          icon={<InvoiceIcon />} color="var(--error-color)"
          onClick={() => navigate('/student/invoices')} />
          
        <StatCard title="Thông báo chưa đọc" value={stats.unreadNotifs}
          icon={<NotifIcon />} color="var(--warning-color)"
          onClick={() => navigate('/student/notifications')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-8">
        {/* Room info */}
        <div className="md:col-span-1">
          <div className="card h-full">
            <div className="card-header flex items-center gap-2 mb-0 pb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <HomeIcon style={{ color: 'var(--primary-color)' }} />
              <div className="fw-bold" style={{ fontSize: '1.125rem' }}>Thông Tin Phòng Ở</div>
            </div>
            
            <div className="card-content pt-4 flex flex-col items-center flex-grow">
              {studentData?.room ? (
                <>
                  <div className="w-full text-center p-4 rounded-xl mb-4 bg-default border border-default">
                    <div 
                      className="rounded-circle mx-auto mb-3 flex items-center justify-center bg-paper shadow-sm"
                      style={{ width: '64px', height: '64px' }}
                    >
                      <HomeIcon style={{ fontSize: '32px', color: 'var(--primary-color)' }} />
                    </div>
                    <div className="fw-bold text-success mb-1" style={{ fontSize: '1.5rem', color: 'var(--success-color)' }}>
                      Phòng {studentData.room.roomCode}
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                      Tòa {studentData.room.building}
                    </div>
                  </div>
                  
                  {/* Sức chứa */}
                  <div className="w-full mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Sức chứa</span>
                      <span className="fw-bold" style={{ fontSize: '0.875rem' }}>
                        {studentData.room.currentCapacity}/{studentData.room.maxCapacity} người
                      </span>
                    </div>
                    <div className="progress-bar-bg" style={{ height: '8px', backgroundColor: 'var(--success-light)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div 
                        className="progress-bar-fill" 
                        style={{ height: '100%', backgroundColor: 'var(--success-color)', width: `${(studentData.room.currentCapacity / studentData.room.maxCapacity) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Giá phòng */}
                  <div className="w-full flex justify-between items-center mb-4 pt-3" style={{ borderTop: '1px dashed var(--border-color)' }}>
                    <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Giá phòng</span>
                    <span className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
                      {(studentData.room.price || 0).toLocaleString('vi-VN')} ₫/tháng
                    </span>
                  </div>
                  
                  <div className="chip chip-success" style={{ padding: '8px 16px', fontWeight: 'bold' }}>
                    <CheckIcon fontSize="small" sx={{ mr: 1 }} /> Đang sinh hoạt tại KTX
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full py-6 text-center">
                  <div 
                    className="rounded-circle mb-3 flex items-center justify-center"
                    style={{ width: '64px', height: '64px', backgroundColor: 'var(--bg-default)', color: 'var(--text-disabled)' }}
                  >
                    <ErrorIcon style={{ fontSize: '32px' }} />
                  </div>
                  <div className="fw-bold mb-2">Chưa có phòng ở</div>
                  <div className="text-secondary mb-4" style={{ fontSize: '0.875rem', maxWidth: '80%' }}>
                    Bạn chưa được xếp phòng tại ký túc xá.
                  </div>
                  
                  {stats.regStatus === 'Chờ duyệt' ? (
                    <div className="chip chip-warning" style={{ padding: '6px 12px' }}>
                      <PendingIcon fontSize="small" sx={{ mr: 1 }} /> Đang chờ admin duyệt
                    </div>
                  ) : (
                    <button className="btn btn-primary" onClick={() => navigate('/student/rooms')}>
                      Đăng ký phòng
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Invoices */}
        <div className="md:col-span-2">
          <div className="card h-full" style={{ padding: 0 }}>
            <div className="card-header flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--border-color)', margin: 0 }}>
              <div className="flex items-center gap-2">
                <InvoiceIcon style={{ color: 'var(--error-color)' }} />
                <div className="fw-bold" style={{ fontSize: '1.125rem' }}>Hóa Đơn Của Bạn</div>
                {stats.unpaidInvoices > 0 && (
                  <span style={{ backgroundColor: 'var(--error-color)', color: '#fff', marginLeft: '8px', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                    {stats.unpaidInvoices} chưa đóng
                  </span>
                )}
              </div>
              <button className="btn btn-text text-primary" onClick={() => navigate('/student/invoices')}>
                Xem tất cả
              </button>
            </div>
            
            <div className="flex-grow flex flex-col p-0">
              {stats.unpaidInvoices > 0 && (
                <div className="p-3 bg-error text-error fw-bold flex items-center justify-center" style={{ backgroundColor: 'var(--error-light)', fontSize: '0.875rem' }}>
                  ⚠️ Còn {stats.unpaidInvoices} hóa đơn chưa thanh toán — tổng: {stats.unpaidTotal.toLocaleString('vi-VN')} ₫
                </div>
              )}
              
              {invoices.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-8 text-secondary">
                  <CheckIcon style={{ fontSize: '48px', color: 'var(--success-color)', opacity: 0.5, marginBottom: '16px' }} />
                  <div>Chưa có hóa đơn nào</div>
                </div>
              ) : (
                <div className="table-container m-0 border-0" style={{ borderRadius: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Mô tả</th>
                        <th>Tháng</th>
                        <th>Số tiền</th>
                        <th>Ngày tạo</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map(inv => (
                        <tr key={inv.id}>
                          <td>
                            <div title={inv.description || '—'} style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.875rem' }}>
                              {inv.description || '—'}
                            </div>
                          </td>
                          <td>
                            <div className="text-secondary" style={{ fontSize: '0.875rem' }}>{inv.billingMonth || '—'}</div>
                          </td>
                          <td>
                            <div className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
                              {(inv.amount || 0).toLocaleString('vi-VN')} ₫
                            </div>
                          </td>
                          <td>
                            <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                              {inv.createDate ? new Date(inv.createDate).toLocaleDateString('vi-VN') : '—'}
                            </div>
                          </td>
                          <td>
                            <StatusChip status={inv.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contracts */}
      <div className="card" style={{ padding: 0 }}>
        <div className="card-header flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--border-color)', margin: 0 }}>
          <div className="flex items-center gap-2">
            <EventIcon style={{ color: 'var(--primary-color)' }} />
            <div className="fw-bold" style={{ fontSize: '1.125rem' }}>Lịch Sử Hợp Đồng</div>
          </div>
          <button className="btn btn-text text-primary" onClick={() => navigate('/student/contracts')}>
            Xem tất cả
          </button>
        </div>
        
        {contracts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-secondary">
            <div>Chưa có hợp đồng nào</div>
          </div>
        ) : (
          <div className="table-container m-0 border-0" style={{ borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Phòng</th>
                  <th>Ngày bắt đầu</th>
                  <th>Ngày kết thúc</th>
                  <th>Số tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map(ctr => (
                  <tr key={ctr.id}>
                    <td>
                      <span className="chip chip-primary" style={{ padding: '2px 8px', fontSize: '0.75rem' }}>
                        {ctr.room?.roomCode || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem' }}>
                        {ctr.startDate ? new Date(ctr.startDate).toLocaleDateString('vi-VN') : '—'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem' }}>
                        {ctr.endDate ? new Date(ctr.endDate).toLocaleDateString('vi-VN') : '—'}
                      </div>
                    </td>
                    <td>
                      <div className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
                        {(ctr.amount || 0).toLocaleString('vi-VN')} ₫
                      </div>
                    </td>
                    <td>
                      <StatusChip status={ctr.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
