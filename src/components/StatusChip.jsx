/**
 * StatusChip - Hiển thị trạng thái dưới dạng Chip màu sắc
 * Dùng chung cho: registrations, contracts, invoices
 */
import {
  Schedule as PendingIcon,
  CheckCircle as SuccessIcon,
  Cancel as ErrorIcon,
  Info as DefaultIcon
} from '@mui/icons-material';
import '../styles/html-ui.css';

const STATUS_CONFIG = {
  // Registration
  PENDING: { label: 'Chờ duyệt', klass: 'warning', icon: <PendingIcon fontSize="small" /> },
  APPROVED: { label: 'Đã duyệt', klass: 'active', icon: <SuccessIcon fontSize="small" /> },
  REJECTED: { label: 'Từ chối', klass: 'error', icon: <ErrorIcon fontSize="small" /> },
  CANCELLED: { label: 'Đã hủy', klass: 'default', icon: <DefaultIcon fontSize="small" /> },
  // Contract
  ACTIVE: { label: 'Hiệu lực', klass: 'active', icon: <SuccessIcon fontSize="small" /> },
  EXPIRED: { label: 'Hết hạn', klass: 'default', icon: <DefaultIcon fontSize="small" /> },
  TERMINATED: { label: 'Chấm dứt', klass: 'error', icon: <ErrorIcon fontSize="small" /> },
  // Invoice
  PAID: { label: 'Đã đóng', klass: 'active', icon: <SuccessIcon fontSize="small" /> },
  UNPAID: { label: 'Chưa đóng', klass: 'error', icon: <ErrorIcon fontSize="small" /> },
};

const StatusChip = ({ status, size = 'small' }) => {
  const config = STATUS_CONFIG[status] || { label: status || '—', klass: 'default', icon: <DefaultIcon fontSize="small" /> };

  return (
    <span className={`table-status-chip ${config.klass}`}>
      {config.icon} {config.label}
    </span>
  );
};

export default StatusChip;
