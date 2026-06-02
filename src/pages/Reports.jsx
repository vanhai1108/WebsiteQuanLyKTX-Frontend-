import { useState, useEffect } from 'react';
import { 
  TrendingUp as RateIcon, 
  Group as UsersIcon, 
  AttachMoney as RevenueIcon, 
  Receipt as InvoiceIcon,
  Business as BuildingIcon,
  Assessment as ChartIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { reportsAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import '../styles/html-ui.css';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await reportsAPI.getAdminStats();
      setStats(res.data);
    } catch {
      toast.error('Lỗi khi tải báo cáo');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="html-ui flex justify-center items-center min-h-60vh">
      <div className="spinner"></div>
    </div>
  );

  if (!stats) return (
    <div className="html-ui flex justify-center items-center min-h-60vh text-secondary">
      Không có dữ liệu báo cáo
    </div>
  );

  const kpis = [
    { title: 'Tỷ lệ lấp đầy', value: `${stats.occupancyRate.toFixed(1)}%`, sub: `${stats.currentOccupancy}/${stats.totalCapacity} chỗ`, icon: <RateIcon fontSize="large" />, color: 'primary' },
    { title: 'Tổng sinh viên', value: stats.totalStudents, sub: 'Đang cư trú', icon: <UsersIcon fontSize="large" />, color: 'success' },
    { title: 'Doanh thu', value: stats.totalRevenue.toLocaleString('vi-VN') + ' ₫', sub: 'Tiền phòng đã thu', icon: <RevenueIcon fontSize="large" />, color: 'warning' },
    { title: 'Hóa đơn chờ', value: stats.pendingInvoices, sub: 'Chưa thanh toán', icon: <InvoiceIcon fontSize="large" />, color: 'error' },
  ];

  return (
    <div className="html-ui">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h4 className="mb-2">Báo cáo Thống kê</h4>
          <p className="text-secondary">
            Tổng quan tình hình hoạt động của ký túc xá
          </p>
        </div>
        <button 
          className="btn btn-outlined-primary flex items-center gap-2" 
          onClick={fetchStats}
        >
          <RefreshIcon fontSize="small" /> Làm mới
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi, i) => (
          <div key={i} className={`glass-card hover-lift neon-top-${kpi.color}`}>
            <div className="card-content flex items-center gap-4">
              <div className={`flex justify-center items-center rounded-circle text-${kpi.color} icon-box-lg bg-light-${kpi.color}`}>
                {kpi.icon}
              </div>
              <div>
                <div className="text-secondary fw-bold fs-sm mb-1">
                  {kpi.title}
                </div>
                <h4 className="m-0 mb-1">
                  {kpi.value}
                </h4>
                <div className="text-secondary fs-xs">
                  {kpi.sub}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PieChartsSection stats={stats} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Room Status */}
        <div className="glass-card">
          <div className="card-content">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b">
              <BuildingIcon style={{ color: 'var(--primary-color)' }} />
              <div className="fw-bold fs-lg">Tình trạng phòng</div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-secondary">Tổng số phòng:</span>
                <span className="fw-bold">{stats.totalRooms}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-secondary">Sức chứa tối đa:</span>
                <span className="fw-bold">{stats.totalCapacity} chỗ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-secondary">Đang ở:</span>
                <span className="fw-bold">{stats.currentOccupancy} chỗ</span>
              </div>

              <div className="mt-4 p-4 rounded-lg bg-paper border-color">
                <div className="flex justify-between items-center mb-2">
                  <span className="fw-bold fs-sm">Tỷ lệ sử dụng</span>
                  <span className="fw-bold text-primary" style={{ fontSize: '0.875rem' }}>
                    {stats.occupancyRate.toFixed(1)}%
                  </span>
                </div>
                <div className="progress-track">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${stats.occupancyRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Registration Status */}
        <div className="glass-card">
          <div className="card-content">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b">
              <ChartIcon style={{ color: 'var(--primary-color)' }} />
              <div className="fw-bold fs-lg">Tình trạng đăng ký</div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="status-dot-warning"></span>
                  <span className="text-secondary">Đang chờ duyệt:</span>
                </div>
                <span className="fw-bold">{stats.pendingRegistrations}</span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="status-dot-success"></span>
                  <span className="text-secondary">Đã chấp nhận:</span>
                </div>
                <span className="fw-bold">{stats.approvedRegistrations}</span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="status-dot-error"></span>
                  <span className="text-secondary">Đã từ chối:</span>
                </div>
                <span className="fw-bold">{stats.rejectedRegistrations}</span>
              </div>

              <div className="bg-border my-4px" style={{ height: '1px' }}></div>

              <div className="flex justify-between items-center">
                <span className="text-secondary fw-bold text-uppercase fs-085">
                  Tổng cộng:
                </span>
                <span className="fw-bold fs-125">
                  {stats.pendingRegistrations + stats.approvedRegistrations + stats.rejectedRegistrations} đơn
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="glass-card text-center p-32px border-0 mt-6 bg-default">
        <div className="flex flex-col items-center justify-center text-secondary">
          <ChartIcon className="text-50px text-disabled mb-4" />
          <p className="mb-0">
            Sử dụng các số liệu trên để đưa ra các kế hoạch vận hành Ký Túc Xá hiệu quả và kịp thời.
          </p>
        </div>
      </div>
    </div>
  );
};

const PieChartsSection = ({ stats }) => {
  const roomData = [
    { name: 'Đang ở', value: stats.currentOccupancy },
    { name: 'Còn trống', value: Math.max(stats.totalCapacity - stats.currentOccupancy, 0) },
  ];

  const registrationData = [
    { name: 'Chờ duyệt', value: stats.pendingRegistrations },
    { name: 'Đã chấp nhận', value: stats.approvedRegistrations },
    { name: 'Đã từ chối', value: stats.rejectedRegistrations },
  ];

  const invoiceData = [
    { name: 'Đã thanh toán', value: stats.totalRevenue > 0 ? 1 : 0 },
    { name: 'Chưa thanh toán', value: stats.pendingInvoices },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      <PieCard title="Phòng" subtitle="Đang ở / Còn trống" data={roomData} colors={['#6366f1', '#94a3b8']} />
      <PieCard title="Đăng ký" subtitle="Trạng thái đơn" data={registrationData} colors={['#f59e0b', '#10b981', '#ef4444']} />
      <PieCard title="Hóa đơn" subtitle="Thanh toán / Chưa thanh toán" data={invoiceData} colors={['#8b5cf6', '#06b6d4']} />
    </div>
  );
};

const PieCard = ({ title, subtitle, data, colors }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;

  return (
    <div className="glass-card">
      <div className="card-content">
        <div className="flex items-center gap-2 mb-1">
          <ChartIcon style={{ color: 'var(--primary-color)' }} />
          <div className="fw-bold fs-lg">{title}</div>
        </div>
        <p className="text-secondary fs-sm mb-4 m-0">{subtitle}</p>

        <div className="flex flex-col items-center gap-4">
          <div className="relative w-full flex justify-center">
            <div
              style={{
                width: 180,
                height: 180,
                borderRadius: '50%',
                background: `conic-gradient(${data
                  .map((item, index) => {
                    const start = data.slice(0, index).reduce((sum, i) => sum + i.value, 0);
                    const end = start + item.value;
                    const startPct = (start / total) * 100;
                    const endPct = (end / total) * 100;
                    return `${colors[index % colors.length]} ${startPct}% ${endPct}%`;
                  })
                  .join(', ')})`,
                boxShadow: '0 0 0 8px rgba(255,255,255,0.03) inset',
              }}
            />
          </div>

          <div className="w-full flex flex-col gap-2">
            {data.map((item, index) => (
              <div key={item.name} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: colors[index % colors.length],
                      display: 'inline-block',
                    }}
                  />
                  <span className="text-secondary">{item.name}</span>
                </div>
                <span className="fw-bold">
                  {item.value} ({Math.round((item.value / total) * 100)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
