/**
 * ConfirmDialog - Dialog xác nhận hành động nguy hiểm (xóa, hủy...)
 * Dùng chung cho toàn app thay cho window.confirm()
 */
import { Warning as WarningIcon, Close as CloseIcon } from '@mui/icons-material';
import '../styles/html-ui.css';

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Xác nhận',
  message = 'Bạn có chắc chắn muốn thực hiện hành động này?',
  confirmLabel = 'Xác nhận',
  confirmColor = 'error',
}) => {
  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal modal-sm" style={{ maxWidth: '400px' }}>
        <div className="modal-header justify-between text-primary">
          <h5 className="mb-0 flex items-center" style={{ color: `var(--${confirmColor}-color, var(--text-primary))` }}>
            <WarningIcon style={{ marginRight: '8px' }} />
            {title}
          </h5>
          <button 
            className="icon-btn" 
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>
        
        <div className="modal-body">
          <p className="text-secondary" style={{ lineHeight: '1.6', margin: 0 }}>
            {message}
          </p>
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-text border-color" onClick={onClose}>
            Hủy
          </button>
          <button 
            className={`btn btn-${confirmColor}`} 
            onClick={onConfirm}
            style={confirmColor === 'error' ? { backgroundColor: 'var(--error-color)', color: '#fff' } : {}}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
