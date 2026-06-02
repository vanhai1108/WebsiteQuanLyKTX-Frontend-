import { useState, useEffect } from 'react';
import { 
  PersonAdd as AddIcon, Search as SearchIcon, Edit as EditIcon, 
  Delete as DeleteIcon, Person as UserIcon, MeetingRoom as RoomIcon, 
  VpnKey as KeyIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

import { studentsAPI, roomsAPI, authAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import ConfirmDialog from '../components/ConfirmDialog';
import '../styles/html-ui.css';

const Students = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({ studentCode: '', fullName: '', className: '', phone: '', email: '' });

  const [createAccountWithStudent, setCreateAccountWithStudent] = useState(false);
  const [newAccountUsername, setNewAccountUsername] = useState('');
  const [newAccountPassword, setNewAccountPassword] = useState('123');

  const [showAccountModal, setShowAccountModal] = useState(false);
  const [selectedStudentForAccount, setSelectedStudentForAccount] = useState(null);
  const [accountFormData, setAccountFormData] = useState({ username: '', password: '' });

  const [deleteStudentConfirm, setDeleteStudentConfirm] = useState({ open: false, id: null });
  const [deleteAccountConfirm, setDeleteAccountConfirm] = useState({ open: false, id: null, name: '' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, roomsRes] = await Promise.all([
        studentsAPI.getAll(),
        roomsAPI.getAll()
      ]);
      setStudents(studentsRes.data);
      setRooms(roomsRes.data);
    } catch {
      toast.error('Lỗi khi tải dữ liệu từ máy chủ');
    } finally {
      setLoading(false);
    }
  };

  const openStudentModal = (student = null) => {
    if (student) {
      setEditingStudent(student);
      setFormData({ 
        studentCode: student.studentCode, fullName: student.fullName, 
        className: student.className, phone: student.phone, email: student.email || '' 
      });
    } else {
      setEditingStudent(null);
      setFormData({ studentCode: '', fullName: '', className: '', phone: '', email: '' });
      setCreateAccountWithStudent(false);
      setNewAccountUsername('');
      setNewAccountPassword('123');
    }
    setShowModal(true);
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await studentsAPI.update(editingStudent.id, formData);
        toast.success(`Cập nhật thông tin sinh viên thành công!`);
      } else {
        const res = await studentsAPI.create(formData);
        const newStudent = res.data;
        toast.success(`Thêm mới sinh viên thành công!`);
        if (createAccountWithStudent && newAccountUsername && newAccountPassword) {
          try {
            await authAPI.createAccount({
              studentId: newStudent.id.toString(), username: newAccountUsername, password: newAccountPassword
            });
            toast.success(`Đã cấp tài khoản đăng nhập`);
          } catch {
            toast.error('Không thể tạo tài khoản, vui lòng tạo thủ công');
          }
        }
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi lưu thông tin');
    }
  };

  const confirmDeleteStudent = async () => {
    try {
      await studentsAPI.delete(deleteStudentConfirm.id);
      toast.success('Đã xóa sinh viên khỏi hệ thống');
      fetchData();
    } catch { toast.error('Lỗi khi xóa sinh viên'); }
    setDeleteStudentConfirm({ open: false, id: null });
  };

  const confirmDeleteAccount = async () => {
    try {
      await authAPI.deleteUser(deleteAccountConfirm.id);
      toast.success('Đã xóa tài khoản đăng nhập');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi xóa tài khoản');
    }
    setDeleteAccountConfirm({ open: false, id: null, name: '' });
  };

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudentForAccount) return;
    try {
      await authAPI.createAccount({
        studentId: selectedStudentForAccount.id.toString(),
        username: accountFormData.username, password: accountFormData.password
      });
      toast.success('Cấp tài khoản thành công');
      setShowAccountModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi cấp tài khoản');
    }
  };

  const filteredStudents = students.filter(s =>
    (s.studentCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.fullName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const studentsWithAccount = students.filter(s => s.user);

  return (
    <div className="html-ui">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h4 className="mb-2">Quản lý Sinh Viên</h4>
          <p className="text-secondary">
            Xem danh sách, cập nhật thông tin và phòng ở của sinh viên
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => openStudentModal()}>
          <AddIcon fontSize="small" style={{ marginRight: '8px' }} />
          Thêm Sinh Viên
        </button>
      </div>

      {/* Modern Tabs */}
      <div className="tab-container">
        <button 
          className={`tab-button ${activeTab === 0 ? 'active' : ''}`}
          onClick={() => setActiveTab(0)}
        >
          Danh sách ({students.length})
        </button>
        <button 
          className={`tab-button ${activeTab === 1 ? 'active' : ''}`}
          onClick={() => setActiveTab(1)}
        >
          Tài khoản ({studentsWithAccount.length})
        </button>
      </div>

      <div className="glass-card neon-top-primary p-0">
        {activeTab === 0 && (
          <div className="card-content p-0">
            <div className="p-6 pb-0 mb-4">
              <div className="relative max-w-400">
                <SearchIcon className="absolute left-14 top-50 translate-y-50 text-secondary" fontSize="small" />
                <input 
                  type="text" 
                  className="form-input pl-40"
                  placeholder="Tìm kiếm sinh viên..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="table-container border-0 rounded-0 bg-transparent">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>MSSV</th>
                    <th>Họ Tên</th>
                    <th>Lớp</th>
                    <th>SĐT</th>
                    <th>Phòng ở</th>
                    <th style={{ textAlign: 'right' }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="6" className="text-center py-4"><div className="spinner"></div></td></tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr><td colSpan="6" className="text-center py-4 text-secondary">Không có sinh viên nào</td></tr>
                  ) : filteredStudents.map(s => (
                    <tr key={s.id}>
                      <td className="fw-bold">{s.studentCode}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="rounded-circle bg-light-primary text-primary flex-center icon-box-sm">
                            <UserIcon fontSize="small" />
                          </div>
                          <div>
                            <div className="fw-bold">{s.fullName}</div>
                            <div className="caption text-secondary" style={{ fontSize: '0.8125rem' }}>{s.email || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td>{s.className}</td>
                      <td>{s.phone}</td>
                      <td>
                        {s.room ? (
                          <span className="table-status-chip active">{s.room.roomCode}</span>
                        ) : (
                          <span className="table-status-chip error">Chưa có</span>
                        )}
                      </td>
                      <td align="right">
                        <div className="flex gap-2 justify-end">
                          {!s.user && (
                            <button className="action-btn action-btn-secondary" title="Cấp tài khoản" onClick={() => {
                              setSelectedStudentForAccount(s);
                              setAccountFormData({ username: s.studentCode, password: '123' });
                              setShowAccountModal(true);
                            }}>
                              <KeyIcon fontSize="small" />
                            </button>
                          )}
                          <button className="action-btn action-btn-primary" title="Sửa" onClick={() => openStudentModal(s)}>
                            <EditIcon fontSize="small" />
                          </button>
                          <button className="action-btn action-btn-error" title="Xóa" onClick={() => setDeleteStudentConfirm({ open: true, id: s.id })}>
                            <DeleteIcon fontSize="small" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 1 && (
          <div className="card-content p-0">
            <div className="p-4 px-6 bg-light-primary text-primary flex items-center gap-2 border-b border-b-dim">
              <KeyIcon fontSize="small" /> 
              <span className="fw-bold fs-sm">Quản lý tài khoản truy cập hệ thống dành cho Sinh Viên</span>
            </div>
            <div className="table-container border-0 rounded-0 bg-transparent">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sinh viên</th>
                    <th>MSSV</th>
                    <th>Tên đăng nhập</th>
                    <th>Trạng thái</th>
                    <th style={{ textAlign: 'right' }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr><td colSpan="5" className="text-center py-4 text-secondary">Chưa có dữ liệu</td></tr>
                  ) : students.map(s => (
                    <tr key={s.id}>
                      <td className="fw-bold">{s.fullName}</td>
                      <td>{s.studentCode}</td>
                      <td>
                        {s.user ? (
                          <span className="table-status-chip active">
                            <KeyIcon fontSize="small" className="mr-1 fs-sm" /> {s.user.username}
                          </span>
                        ) : (
                          <span className="text-disabled">Chưa cấp</span>
                        )}
                      </td>
                      <td>
                        {s.user ? (
                          <span className="table-status-chip active fw-800">HOẠT ĐỘNG</span>
                        ) : (
                          <span className="table-status-chip default fw-800">CHƯA CẤP</span>
                        )}
                      </td>
                      <td align="right">
                        {!s.user ? (
                          <button 
                            className="btn btn-outlined-primary btn-sm"
                            onClick={() => { setSelectedStudentForAccount(s); setAccountFormData({ username: s.studentCode, password: '123' }); setShowAccountModal(true); }}
                          >
                            <AddIcon fontSize="small" sx={{ mr: 0.5 }} /> Cấp tài khoản
                          </button>
                        ) : (
                          <button 
                            className="btn btn-outlined-error btn-sm"
                            onClick={() => setDeleteAccountConfirm({ open: true, id: s.user.id, name: s.fullName })}
                          >
                            <DeleteIcon fontSize="small" sx={{ mr: 0.5 }} /> Thu hồi
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Student Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-md">
            <div className="modal-header">
              {editingStudent ? 'Sửa thông tin sinh viên' : 'Thêm sinh viên mới'}
            </div>
            <form onSubmit={handleStudentSubmit}>
              <div className="modal-body">
                <div className="flex gap-4 mb-4">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Mã Sinh Viên (MSSV) *</label>
                    <input type="text" required className="form-input" value={formData.studentCode} onChange={e => setFormData({ ...formData, studentCode: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Họ và Tên *</label>
                    <input type="text" required className="form-input" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} />
                  </div>
                </div>
                <div className="flex gap-4 mb-4">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Lớp / Khoa *</label>
                    <input type="text" required className="form-input" value={formData.className} onChange={e => setFormData({ ...formData, className: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Số điện thoại *</label>
                    <input type="text" required className="form-input" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email (Tùy chọn)</label>
                  <input type="email" className="form-input" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                </div>
                
                {!editingStudent && (
                  <div style={{ marginTop: '24px', padding: '16px', backgroundColor: 'var(--bg-paper)', borderRadius: '8px', border: '1px dashed var(--divider)' }}>
                    <label className="flex items-center gap-2" style={{ cursor: 'pointer', marginBottom: createAccountWithStudent ? '16px' : '0' }}>
                      <input 
                        type="checkbox" 
                        checked={createAccountWithStudent} 
                        onChange={e => setCreateAccountWithStudent(e.target.checked)} 
                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-color)' }}
                      />
                      <span className="fw-bold">Cấp luôn tài khoản đăng nhập portal</span>
                    </label>

                    {createAccountWithStudent && (
                      <div className="flex gap-4 p-3" style={{ backgroundColor: 'var(--bg-default)', borderRadius: '8px' }}>
                        <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Tên đăng nhập</label>
                          <input type="text" required={createAccountWithStudent} className="form-input" value={newAccountUsername} onChange={e => setNewAccountUsername(e.target.value)} />
                        </div>
                        <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Mật khẩu</label>
                          <input type="password" required={createAccountWithStudent} className="form-input" value={newAccountPassword} onChange={e => setNewAccountPassword(e.target.value)} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">{editingStudent ? 'Lưu cập nhật' : 'Thêm sinh viên'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Account Modal */}
      {showAccountModal && (
        <div className="modal-overlay">
          <div className="modal modal-sm">
            <div className="modal-header">
              Cấp tài khoản: <span style={{ color: 'var(--primary-color)' }}>{selectedStudentForAccount?.fullName}</span>
            </div>
            <form onSubmit={handleAccountSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Tên đăng nhập (Thường là MSSV) *</label>
                  <input type="text" required className="form-input" value={accountFormData.username} onChange={e => setAccountFormData({ ...accountFormData, username: e.target.value })} />
                </div>
                <div className="form-group mb-4">
                  <label className="form-label">Mật khẩu khởi tạo *</label>
                  <input type="password" required className="form-input" value={accountFormData.password} onChange={e => setAccountFormData({ ...accountFormData, password: e.target.value })} />
                </div>
                <p className="text-secondary fs-sm text-warning">
                  * Sinh viên có thể dùng tài khoản này để đăng nhập vào Student Portal.
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-text" onClick={() => setShowAccountModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Tạo tài khoản</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteStudentConfirm.open}
        onClose={() => setDeleteStudentConfirm({ open: false, id: null })}
        onConfirm={confirmDeleteStudent}
        title="Xóa sinh viên"
        message="Xác nhận xóa sinh viên này khỏi hệ thống?"
        confirmLabel="Xóa"
        confirmColor="error"
      />

      <ConfirmDialog
        open={deleteAccountConfirm.open}
        onClose={() => setDeleteAccountConfirm({ open: false, id: null, name: '' })}
        onConfirm={confirmDeleteAccount}
        title="Thu hồi tài khoản"
        message={`Xóa tài khoản đăng nhập của sinh viên "${deleteAccountConfirm.name}"?`}
        confirmLabel="Thu hồi"
        confirmColor="error"
      />
    </div>
  );
};

export default Students;

