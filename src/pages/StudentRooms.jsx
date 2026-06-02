import { useState, useEffect } from 'react';
import {
  MeetingRoom as BuildingIcon,
  CheckCircle as SuccessIcon,
  Info as InfoIcon,
  Send as SendIcon,
  Lock as LockIcon,
  EventSeat as CapacityIcon,
  Warning as WarningIcon,
  Delete as DeleteIcon,
  HourglassEmpty as PendingIcon,
  Close as CloseIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { studentsAPI, roomsAPI, registrationsAPI } from '../services/api';
import { formatCurrency } from '../utils/format';
import '../styles/html-ui.css';

const StudentRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('AVAILABLE');
  const [search, setSearch] = useState('');
  const [currentRoom, setCurrentRoom] = useState(null);
  const [pendingRegistration, setPendingRegistration] = useState(null);

  // Confirm modals
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  useEffect(() => {
    fetchRooms();
    fetchStudentInfo();
    fetchPendingRegistration();
  }, []);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchStudentInfo = async () => {
    if (!user?.id) return;
    try {
      const res = await studentsAPI.getById(user.id);
      setCurrentRoom(res.data?.room || null);
    } catch { /* silently fail */ }
  };

  const fetchPendingRegistration = async () => {
    if (!user?.id) return;
    try {
      const res = await registrationsAPI.getByStudent(user.id);
      const pending = (res.data || []).find(r => r.status === 'PENDING');
      setPendingRegistration(pending || null);
    } catch { /* silently fail */ }
  };

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await roomsAPI.getAll();
      setRooms(res.data);
    } catch {
      toast.error('Lỗi khi tải danh sách phòng');
    } finally {
      setLoading(false);
    }
  };

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleRegister = async () => {
    if (!selectedRoom || !user?.id) return;
    try {
      await registrationsAPI.submit(user.id, selectedRoom.id);
      toast.success(`Đã gửi đơn đăng ký phòng ${selectedRoom.roomCode}. Vui lòng chờ duyệt.`);
      setShowConfirm(false);
      setSelectedRoom(null);
      fetchPendingRegistration();
    } catch (e) {
      toast.error(e.response?.data || 'Lỗi khi gửi đơn đăng ký');
      setShowConfirm(false);
    }
  };

  const handleDeleteRegistration = async () => {
    if (!pendingRegistration) return;
    try {
      await registrationsAPI.delete(pendingRegistration.id);
      toast.success('Đã hủy đơn đăng ký thành công');
      setPendingRegistration(null);
      setShowDeleteConfirm(false);
    } catch (e) {
      toast.error(e.response?.data || 'Lỗi khi hủy đơn đăng ký');
      setShowDeleteConfirm(false);
    }
  };

  const baseFiltered = filter === 'ALL' ? rooms : rooms.filter(r => r.currentCapacity < r.maxCapacity);
  const q = search.trim().toLowerCase();
  const displayed = q
    ? baseFiltered.filter(r =>
        r.roomCode?.toLowerCase().includes(q) ||
        r.building?.toLowerCase().includes(q)
      )
    : baseFiltered;

  // ── Render: đã có phòng ───────────────────────────────────────────────────
  if (currentRoom) {
    return (
      <div className="html-ui relative h-full">
        <div className="mb-6">
          <h4 className="mb-2">Đăng Ký Phòng</h4>
          <p className="text-secondary">
            Xem phòng còn trống và gửi đơn đăng ký
          </p>
        </div>

        <div className="flex flex-col items-center text-center py-12 px-6 mt-8"
             style={{
               background: 'linear-gradient(145deg, rgba(16, 185, 129, 0.05) 0%, rgba(5, 150, 105, 0.1) 100%)',
               border: '1px solid rgba(16, 185, 129, 0.2)',
               borderRadius: '24px',
               boxShadow: '0 10px 30px rgba(0,0,0,0.2), inset 0 0 20px rgba(16, 185, 129, 0.05)',
               backdropFilter: 'blur(10px)'
             }}>
          <div className="rounded-full flex items-center justify-center mb-6"
               style={{ 
                 width: '100px', height: '100px', 
                 background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.3) 100%)', 
                 color: '#34d399',
                 boxShadow: '0 0 30px rgba(16, 185, 129, 0.3), inset 0 0 15px rgba(255,255,255,0.1)',
                 border: '1px solid rgba(16, 185, 129, 0.4)'
               }}>
            <BuildingIcon style={{ fontSize: '50px', filter: 'drop-shadow(0 0 10px rgba(52, 211, 153, 0.8))' }} />
          </div>
          
          <h4 className="fw-bold mb-4" style={{ 
            background: 'linear-gradient(90deg, #34d399 0%, #10b981 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '0.5px'
          }}>
            Bạn đang ở Phòng {currentRoom.roomCode}
          </h4>
          <p className="text-secondary mb-8 max-w-lg mx-auto" style={{ lineHeight: '1.7', fontSize: '1.05rem', color: '#94a3b8' }}>
            Hệ thống ghi nhận bạn đã có phòng ở ký túc xá. Bạn không thể đăng ký phòng mới trong khi hợp đồng hiện tại vẫn còn hiệu lực.
          </p>
          
          <div style={{ 
            padding: '12px 24px', 
            borderRadius: '30px', 
            fontSize: '0.95rem', 
            fontWeight: 600,
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.25) 100%)',
            color: '#6ee7b7',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            display: 'flex', alignItems: 'center', gap: '8px',
            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.2)'
          }}>
            <SuccessIcon fontSize="small" /> Đang sinh hoạt tại Tòa {currentRoom.building}
          </div>
        </div>
      </div>
    );
  }

  // ── Render: chưa có phòng ─────────────────────────────────────────────────
  return (
    <div className="html-ui relative h-full">
      <div className="mb-6">
        <h4 className="mb-2">Đăng Ký Phòng</h4>
        <p className="text-secondary">
          Xem phòng còn trống và gửi đơn đăng ký
        </p>
      </div>

      {/* Banner trạng thái đơn đăng ký */}
      {pendingRegistration ? (
        <div className="pending-banner flex-col sm:flex-row">
          <div className="pending-banner-icon">
            <PendingIcon fontSize="medium" />
          </div>
          <div className="flex-grow">
            <div className="pending-banner-title">
              Đơn đăng ký <strong style={{ color: '#22d3ee', fontWeight: 800 }}>Phòng {pendingRegistration.room?.roomCode}</strong> đang được chờ duyệt
            </div>
            <div className="pending-banner-sub">
              Hệ thống đang xử lý yêu cầu của bạn. Vui lòng chờ thông báo từ Ban Quản Lý ký túc xá.
            </div>
          </div>
          <button 
            className="banner-cancel-btn"
            onClick={() => setShowDeleteConfirm(true)}
            title="Hủy đơn đăng ký"
          >
            <DeleteIcon fontSize="small" style={{ marginRight: '6px' }} />
            Hủy đơn
          </button>
        </div>
      ) : (
        <div className="alert alert-warning mb-6 flex items-center gap-3">
          <InfoIcon style={{ color: 'var(--warning-color)' }} />
          <div>Bạn chưa có phòng ở. Hãy chọn phòng phù hợp và gửi đơn đăng ký để chờ Admin xét duyệt.</div>
        </div>
      )}

      {/* Filter tabs + Search */}
      <div className="flex justify-between items-center mb-8 overflow-x-auto pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex gap-4">
          {(['AVAILABLE', 'ALL']).map(f => {
            const count = f === 'AVAILABLE'
              ? rooms.filter(r => r.currentCapacity < r.maxCapacity).length
              : rooms.length;
            const isActive = filter === f;
            return (
              <button 
                key={f} 
                className={`pill-tab${isActive ? ' active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'AVAILABLE' ? `Còn trống (${count})` : `Tất cả (${count})`}
              </button>
            );
          })}
        </div>
        <div className="search-bar-wrapper" style={{ maxWidth: '260px' }}>
          <span className="search-icon"><SearchIcon fontSize="small" /></span>
          <input
            className="search-input"
            placeholder="Tìm mã phòng, tòa..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Danh sách phòng */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayed.map(room => {
            const isFull = room.currentCapacity >= room.maxCapacity;
            const pct = Math.round((room.currentCapacity / room.maxCapacity) * 100);
            const hasPending = !!pendingRegistration;
            
            // Xử lý styles dựa trên trạng thái phòng
            const isLocked = room.locked;
            const opacityClass = (isLocked || isFull) ? "opacity-75" : "";
            const bgClass = (isLocked || isFull) ? "bg-paper-light" : "bg-paper hover-lift";

            return (
              <div key={room.id} className={`glass-card p-6 h-full flex flex-col ${isLocked || isFull ? 'glass-card-disabled opacity-75' : 'neon-top-primary'}`}>
                {/* Header: tên phòng + chip */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h5 className="fw-bold mb-1 flex items-center" style={{ color: '#f8fafc', letterSpacing: '0.5px' }}>
                      <BuildingIcon fontSize="medium" style={{ marginRight: '8px', color: 'var(--primary-color)', filter: 'drop-shadow(0 0 4px rgba(99, 102, 241, 0.5))' }} /> 
                      Phòng {room.roomCode}
                    </h5>
                    <div className="text-secondary" style={{ fontSize: '0.9rem', marginLeft: '32px' }}>
                      Tòa <span style={{ color: '#cbd5e1' }}>{room.building}</span>
                    </div>
                  </div>
                  
                  {isLocked ? (
                    <span className="badge-pill badge-pill-default">
                      <LockIcon fontSize="small" /> Khóa
                    </span>
                  ) : isFull ? (
                    <span className="badge-pill badge-pill-error">
                      <WarningIcon fontSize="small" /> Đầy
                    </span>
                  ) : (
                    <span className="badge-pill badge-pill-success">
                      <SuccessIcon fontSize="small" /> Trống
                    </span>
                  )}
                </div>

                {/* Alert khóa bảo trì */}
                {isLocked && (
                  <div className="alert mb-4 flex items-start gap-2 py-3 px-4 text-xs" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#cbd5e1', borderRadius: '12px' }}>
                    <LockIcon fontSize="small" style={{ marginTop: '-2px', color: '#94a3b8' }} />
                    <div>
                      <span className="fw-bold text-white">Lý do bảo trì:</span> {room.lockReason || 'Đang bảo trì/Sửa chữa'}
                    </div>
                  </div>
                )}

                {/* Sức chứa + progress bar */}
                <div className="mb-auto">
                  <div className="flex justify-between items-center mb-3 mt-2">
                    <span className="text-secondary flex items-center text-sm">
                      <CapacityIcon fontSize="small" style={{ marginRight: '6px', color: '#64748b' }} /> Sức chứa
                    </span>
                    <span className="text-sm" style={{ color: '#e2e8f0', letterSpacing: '0.5px' }}>
                      <span style={{ color: isFull ? '#f87171' : '#34d399', fontSize: '1.2em', fontWeight: 800 }}>{room.currentCapacity}</span>
                      <span style={{ opacity: 0.6, fontWeight: 500 }}> / {room.maxCapacity}</span> người
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className={isFull ? 'progress-fill-error' : 'progress-fill-success'} style={{ width: `${pct}%` }}></div>
                  </div>
                </div>

                <hr className="my-6 border-t-1" style={{ borderColor: 'rgba(255,255,255,0.06)' }} />

                {/* Giá + nút đăng ký */}
                <div className="flex justify-between items-end mt-auto">
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Giá thuê / tháng</div>
                    <h4 className="fw-bold mb-0 gradient-text-price" style={{ fontSize: '1.6rem' }}>
                      {room.price.toLocaleString('vi-VN')} ₫
                    </h4>
                  </div>
                  
                  <button
                    className={`action-btn ${isLocked || isFull || hasPending ? '' : 'action-btn-primary'}`}
                    disabled={isFull || isLocked || hasPending}
                    onClick={() => { setSelectedRoom(room); setShowConfirm(true); }}
                    title={hasPending ? 'Bạn đang có đơn đang chờ duyệt' : ''}
                  >
                    {isLocked ? (
                      <><LockIcon fontSize="small" /> Bảo trì</>
                    ) : hasPending ? (
                      <><PendingIcon fontSize="small" /> Đang chờ</>
                    ) : (
                      <><SendIcon fontSize="small" /> Đăng ký</>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Modal xác nhận đăng ký ── */}
      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal modal-sm" style={{ maxWidth: '450px' }}>
            <div className="modal-header justify-between">
              <h5 className="mb-0 flex items-center" style={{ color: 'var(--primary-color)' }}>
                <SendIcon style={{ marginRight: '8px' }} /> Xác nhận đăng ký
              </h5>
              <button 
                className="icon-btn" 
                onClick={() => setShowConfirm(false)}
              >
                <CloseIcon />
              </button>
            </div>
            
            <div className="modal-body">
              <p className="text-secondary" style={{ lineHeight: '1.6' }}>
                Bạn muốn gửi đơn đăng ký tới 
                <span className="fw-bold text-primary mx-1">Phòng {selectedRoom?.roomCode}</span> 
                (Tòa {selectedRoom?.building})? Đơn sẽ được Admin xét duyệt trước khi tạo hợp đồng.
              </p>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-text border-color" onClick={() => setShowConfirm(false)}>
                Hủy
              </button>
              <button className="btn btn-primary" onClick={handleRegister}>
                <SendIcon fontSize="small" style={{ marginRight: '8px' }} /> Xác nhận gửi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal xác nhận hủy đơn ── */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal modal-sm" style={{ maxWidth: '400px' }}>
            <div className="modal-header justify-between">
              <h5 className="mb-0 flex items-center" style={{ color: 'var(--error-color)' }}>
                <DeleteIcon style={{ marginRight: '8px' }} /> Hủy đơn đăng ký
              </h5>
              <button 
                className="icon-btn" 
                onClick={() => setShowDeleteConfirm(false)}
              >
                <CloseIcon />
              </button>
            </div>
            
            <div className="modal-body">
              <p className="text-secondary" style={{ lineHeight: '1.6' }}>
                Bạn có chắc muốn hủy đơn đăng ký phòng{' '}
                <span className="fw-bold" style={{ color: 'var(--text-primary)' }}>
                  {pendingRegistration?.room?.roomCode}
                </span>
                ? Bạn có thể đăng ký lại sau.
              </p>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-text border-color" onClick={() => setShowDeleteConfirm(false)}>
                Không
              </button>
              <button className="btn btn-error" onClick={handleDeleteRegistration}>
                <DeleteIcon fontSize="small" style={{ marginRight: '8px' }} /> Hủy đơn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentRooms;
