/**
 * PageHeader - Tiêu đề trang với nút hành động tùy chọn
 */
import '../styles/html-ui.css';

const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex justify-between items-center mb-6 html-ui">
    <div>
      <h4 className="fw-bold mb-2">{title}</h4>
      {subtitle && (
        <p className="text-secondary m-0">{subtitle}</p>
      )}
    </div>
    {action && (
      <button 
        className="btn btn-primary" 
        {...action.props}
      >
        {action.label}
      </button>
    )}
  </div>
);

export default PageHeader;
