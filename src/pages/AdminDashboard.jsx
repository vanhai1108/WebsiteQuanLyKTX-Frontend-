import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PeopleAlt as PeopleIcon,
  MeetingRoom as RoomIcon,
  Assignment as RequestIcon,
  AccountBalanceWallet as InvoiceIcon,
  ArrowUpward as UpTrendIcon,
  HourglassEmpty as PendingIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  AttachMoney as MoneyIcon,
  EventNote as EventIcon
} from '@mui/icons-material';

import { studentsAPI, roomsAPI, registrationsAPI, invoicesAPI } from '../services/api';
import StatusChip from '../components/StatusChip';
import '../styles/html-ui.css';

// ── Shared StatCard ───────────────────────────────────────────────────────────
const StatCard = ({ title, value, icon, color, onClick, sub }) => (
  <div className="glass-card" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default', height: '100%' }}>
    <div className="card-content flex-col gap-2">
      <div className="flex justify-between items-start mb-2">
        <div style={{ color: color, backgroundColor: `${color}15`, padding: '12px', borderRadius: '12px', display: 'flex' }}>
          {icon}
        </div>
      </div>
      <h3 className="mb-0">{value}</h3>
      <div className="text-secondary fw-bold" style={{ fontSize: '0.875rem' }}>{title}</div>
      {sub && (
        <div className="flex items-center gap-2 mt-2" style={{ 
          color: color, 
          backgroundColor: `${color}15`, 
          border: `1px solid ${color}40`,
          boxShadow: `0 0 10px ${color}20`,
          padding: '4px 10px', 
          borderRadius: '20px', 
          width: 'fit-content' 
        }}>
          <UpTrendIcon style={{ fontSize: '1rem' }} />
          <span className="fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.3px' }}>{sub}</span>
        </div>
      )}
    </div>
  </div>
);

// ── Component ─────────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingRegs, setPendingRegs] = useState([]);
  const [nearFullRooms, setNearFullRooms] = useState([]);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [studentsRes, roomsRes, regsRes, invoicesRes] = await Promise.all([
          studentsAPI.getAll().catch(() => ({ data: [] })),
          roomsAPI.getAll().catch(() => ({ data: [] })),
          registrationsAPI.getAll().catch(() => ({ data: [] })),
          invoicesAPI.getAll().catch(() => ({ data: [] })),
        ]);
        const regs = regsRes.data || [];
        const invoices = invoicesRes.data || [];
        const rooms = roomsRes.data || [];
        const students = studentsRes.data || [];
        const pendingList = regs.filter(r => r.status === 'PENDING');
        const revenue = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + (i.amount || 0), 0);
        const nearFull = rooms
          .filter(r => r.maxCapacity > 0 && (r.currentCapacity / r.maxCapacity) >= 0.7)
          .sort((a, b) => (b.currentCapacity / b.maxCapacity) - (a.currentCapacity / a.maxCapacity));
        const recent = [...invoices]
          .sort((a, b) => new Date(b.createDate || 0) - new Date(a.createDate || 0))
          .slice(0, 5);
        setStats({
          studentsCount: students.length,
          roomsCount: rooms.length,
          pendingRegs: pendingList.length,
          unpaidInvoices: invoices.filter(i => i.status === 'UNPAID').length,
          revenue,
          occupiedRooms: rooms.filter(r => r.currentCapacity > 0).length,
        });
        setPendingRegs(pendingList.slice(0, 5));
        setNearFullRooms(nearFull.slice(0, 6));
        setRecentInvoices(recent);
      } finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="flex justify-center items-center" style={{ height: '50vh' }}><div className="spinner"></div></div>;
  if (!stats) return null;

  return (
    <div className="html-ui">
      {/* Heading */}
      <div className="mb-4">
        <h4 className="mb-2">Tổng Quan Hệ Thống</h4>
        <p className="text-secondary">Theo dõi các chỉ số quan trọng của Ký Túc Xá trong thời gian thực.</p>
      </div>

      {/* Stat cards */}
      <div className="grid-container mb-4">
        <div className="grid-col-3">
          <StatCard title="Tổng Sinh Viên" value={stats.studentsCount}
            icon={<PeopleIcon fontSize="large" />} color="#6366f1"
            onClick={() => navigate('/admin/students')} sub="Đã đăng ký hệ thống" />
        </div>
        <div className="grid-col-3">
          <StatCard title="Phòng KTX" value={`${stats.occupiedRooms}/${stats.roomsCount}`}
            icon={<RoomIcon fontSize="large" />} color="#8b5cf6"
            onClick={() => navigate('/admin/rooms')} sub="Phòng có người ở" />
        </div>
        <div className="grid-col-3">
          <StatCard title="Đơn Chờ Duyệt" value={stats.pendingRegs}
            icon={<RequestIcon fontSize="large" />} color="#f59e0b"
            onClick={() => navigate('/admin/registrations')}
            sub={stats.pendingRegs > 0 ? 'Cần xử lý' : 'Đã xử lý hết'} />
        </div>
        <div className="grid-col-3">
          <StatCard title="Hóa Đơn Nợ" value={stats.unpaidInvoices}
            icon={<InvoiceIcon fontSize="large" />} color="#ef4444"
            onClick={() => navigate('/admin/invoices')} sub="Chưa thanh toán" />
        </div>
      </div>

      {/* Revenue banner */}
      <div className="card mb-4" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(139,92,246,0.1) 100%)', borderColor: 'rgba(99,102,241,0.2)' }}>
        <div className="card-content flex items-center justify-between" style={{ flexWrap: 'wrap', gap: '16px' }}>
          <div className="flex items-center gap-4">
            <div style={{ backgroundColor: 'rgba(99,102,241,0.2)', padding: '16px', borderRadius: '50%', display: 'flex' }}>
              <MoneyIcon htmlColor="var(--primary-color)" fontSize="large" />
            </div>
            <div>
              <div className="text-secondary mb-2" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem', fontWeight: 'bold' }}>Tổng doanh thu đã thu</div>
              <h4 className="mb-0">{stats.revenue.toLocaleString('vi-VN')} ₫</h4>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/admin/invoices')}>
            Xem hóa đơn
          </button>
        </div>
      </div>

      <div className="grid-container mb-4">
        {/* Pending registrations */}
        <div className="grid-col-6" style={{ width: 'calc(58.333% - 12px)' }}>
          <div className="card" style={{ height: '100%' }}>
            <div className="flex items-center justify-between" style={{ padding: '16px 24px', borderBottom: '1px solid var(--divider)' }}>
              <div className="flex items-center gap-2">
                <PendingIcon htmlColor="var(--warning-color)" />
                <h6 className="mb-0">Đơn Đăng Ký Chờ Duyệt</h6>
                {stats.pendingRegs > 0 && (
                  <span className="chip chip-warning" style={{ padding: '2px 8px', fontSize: '0.75rem' }}>{stats.pendingRegs}</span>
                )}
              </div>
              <button className="btn btn-text btn-sm" onClick={() => navigate('/admin/registrations')}>Xem tất cả</button>
            </div>
            
            <div className="card-content" style={{ padding: 0 }}>
              {pendingRegs.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-5 text-secondary" style={{ minHeight: '200px' }}>
                  <CheckIcon sx={{ fontSize: 48, opacity: 0.5, mb: 2 }} />
                  <p>Không có đơn nào đang chờ duyệt</p>
                </div>
              ) : (
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Sinh viên</th>
                        <th>Phòng</th>
                        <th>Ngày gửi</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingRegs.map(reg => (
                        <tr key={reg.id}>
                          <td>
                            <div className="flex items-center gap-2">
                              <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.875rem' }}>
                                {reg.student?.fullName?.[0] || '?'}
                              </div>
                              <div>
                                <div className="fw-bold" style={{ whiteSpace: 'nowrap' }}>{reg.student?.fullName || 'N/A'}</div>
                                <div className="caption text-secondary">{reg.student?.studentCode}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="chip chip-primary">{reg.room?.roomCode || 'N/A'}</span>
                          </td>
                          <td>
                            <span className="caption text-secondary">
                              {reg.requestDate ? new Date(reg.requestDate).toLocaleDateString('vi-VN') : '—'}
                            </span>
                          </td>
                          <td><StatusChip status={reg.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Near full rooms */}
        <div className="grid-col-6" style={{ width: 'calc(41.666% - 12px)' }}>
          <div className="card" style={{ height: '100%' }}>
            <div className="flex items-center justify-between" style={{ padding: '16px 24px', borderBottom: '1px solid var(--divider)' }}>
              <div className="flex items-center gap-2">
                <WarningIcon htmlColor="var(--warning-color)" />
                <h6 className="mb-0">Phòng Sắp Đầy</h6>
              </div>
              <button className="btn btn-text btn-sm" onClick={() => navigate('/admin/rooms')}>Xem tất cả</button>
            </div>
            
            <div className="card-content">
              {nearFullRooms.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-5 text-secondary" style={{ minHeight: '200px' }}>
                  <p>Không có phòng nào sắp đầy</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {nearFullRooms.map(room => {
                    const pct = Math.round((room.currentCapacity / room.maxCapacity) * 100);
                    const isFull = pct >= 100;
                    return (
                      <div key={room.id}>
                        <div className="flex justify-between items-end mb-2">
                          <div className="fw-bold" style={{ fontSize: '0.875rem' }}>
                            Phòng {room.roomCode} <span className="caption text-secondary ml-2">Tòa {room.building}</span>
                          </div>
                          <div className="fw-bold" style={{ fontSize: '0.875rem', color: isFull ? 'var(--error-color)' : 'var(--warning-color)' }}>
                            {room.currentCapacity}/{room.maxCapacity}
                          </div>
                        </div>
                        <div className="progress-bg">
                          <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: isFull ? 'var(--error-color)' : 'var(--warning-color)' }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent invoices */}
      <div className="mb-4">
        <div className="card">
          <div className="flex justify-between items-center" style={{ padding: '16px 24px', borderBottom: '1px solid var(--divider)' }}>
            <div className="flex items-center gap-2">
              <EventIcon htmlColor="var(--primary-color)" />
              <h6 className="mb-0">Hóa Đơn Gần Đây</h6>
            </div>
            <button className="btn btn-text btn-sm" onClick={() => navigate('/admin/invoices')}>Xem tất cả</button>
          </div>
          
          <div className="card-content" style={{ padding: 0 }}>
            {recentInvoices.length === 0 ? (
              <div className="flex justify-center p-5 text-secondary">
                <p>Chưa có hóa đơn nào</p>
              </div>
            ) : (
              <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Sinh viên</th>
                      <th>Mô tả</th>
                      <th>Số tiền</th>
                      <th>Ngày tạo</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentInvoices.map(inv => (
                      <tr key={inv.id}>
                        <td>
                          <div className="fw-bold" style={{ fontSize: '0.875rem' }}>{inv.student?.fullName || 'N/A'}</div>
                          <div className="caption text-secondary">{inv.student?.studentCode}</div>
                        </td>
                        <td>
                          <div style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.875rem' }}>
                            {inv.description || inv.billingMonth || '—'}
                          </div>
                        </td>
                        <td>
                          <div className="fw-bold" style={{ color: 'var(--primary-color)', fontSize: '0.875rem' }}>
                            {(inv.amount || 0).toLocaleString('vi-VN')} ₫
                          </div>
                        </td>
                        <td>
                          <span className="caption text-secondary">
                            {inv.createDate ? new Date(inv.createDate).toLocaleDateString('vi-VN') : '—'}
                          </span>
                        </td>
                        <td><StatusChip status={inv.status} /></td>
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
  );
};

export default AdminDashboard;
