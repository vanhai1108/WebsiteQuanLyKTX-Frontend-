import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  Person as UserIcon,
  Email as MailIcon,
  Phone as PhoneIcon,
  Class as ClassIcon,
  Lock as LockIcon,
  Save as SaveIcon,
  Badge as BadgeIcon,
  Visibility, VisibilityOff
} from '@mui/icons-material';

import { studentsAPI, authAPI } from '../services/api';
import '../styles/html-ui.css';

const StudentProfile = () => {
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    studentCode: '', fullName: '', className: '', phone: '', email: ''
  });
  const [passwords, setPasswords] = useState({
    oldPassword: '', newPassword: '', confirmPassword: ''
  });
  const [showPwd, setShowPwd] = useState({ old: false, new: false, confirm: false });

  useEffect(() => {
    if (user?.id) fetchProfile();
  }, [user?.id]);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchProfile = async () => {
    try {
      const res = await studentsAPI.getById(user.id);
      setProfile(res.data);
    } catch { toast.error('Không thể tải thông tin hồ sơ'); }
    finally { setLoading(false); }
  };

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await studentsAPI.update(user.id, profile);
      const updatedUser = { ...user, fullName: profile.fullName };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Cập nhật hồ sơ thành công');
      setTimeout(() => window.location.reload(), 1000);
    } catch { toast.error('Lỗi khi cập nhật hồ sơ'); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Mật khẩu mới không khớp'); return;
    }
    try {
      const studentRes = await studentsAPI.getById(user.id);
      const userId = studentRes.data.user?.id;
      if (!userId) { toast.error('Không tìm thấy ID tài khoản'); return; }
      await authAPI.changePassword(userId, {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword
      });
      toast.success('Đổi mật khẩu thành công');
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) { toast.error(error.response?.data || 'Lỗi khi đổi mật khẩu'); }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex justify-center flex-col items-center h-full min-h-[50vh]">
      <div className="spinner"></div>
    </div>
  );

  const renderPwdField = (label, key, showKey) => (
    <div className="form-group mb-4">
      <label className="form-label">{label} <span className="text-error">*</span></label>
      <div className="input-group">
        <span className="input-group-text"><LockIcon fontSize="small" /></span>
        <input 
          type={showPwd[showKey] ? 'text' : 'password'}
          className="form-control"
          value={passwords[key]}
          onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
          required
        />
        <button 
          type="button" 
          className="input-group-text bg-transparent cursor-pointer" 
          onClick={() => setShowPwd({ ...showPwd, [showKey]: !showPwd[showKey] })}
        >
          {showPwd[showKey] ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="html-ui relative h-full">
      <div className="mb-6">
        <h4 className="mb-2">Cài đặt tài khoản</h4>
        <p className="text-secondary">Quản lý thông tin cá nhân và bảo mật</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Panel: Thông tin cá nhân */}
        <div className="md:col-span-7">
          <div className="glass-card neon-top-primary p-6 h-full">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-b-dim">
              <div className="rounded-circle bg-light-primary text-primary flex-center icon-box-sm">
                <UserIcon />
              </div>
              <h5 className="mb-0 fw-bold">Thông tin cá nhân</h5>
            </div>
            
            <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
              <div className="form-group">
                <label className="form-label">Mã sinh viên</label>
                <div className="input-group">
                  <span className="input-group-text"><BadgeIcon fontSize="small" /></span>
                  <input 
                    type="text" 
                    className="form-control pointer-events-none opacity-80 bg-default" 
                    value={profile.studentCode} 
                    readOnly 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Họ và tên <span className="text-error">*</span></label>
                <div className="input-group">
                  <span className="input-group-text"><UserIcon fontSize="small" /></span>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email <span className="text-error">*</span></label>
                <div className="input-group">
                  <span className="input-group-text"><MailIcon fontSize="small" /></span>
                  <input 
                    type="email" 
                    className="form-control" 
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    required 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-group mb-0">
                  <label className="form-label">Số điện thoại <span className="text-error">*</span></label>
                  <div className="input-group">
                    <span className="input-group-text"><PhoneIcon fontSize="small" /></span>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      required 
                    />
                  </div>
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Lớp <span className="text-error">*</span></label>
                  <div className="input-group">
                    <span className="input-group-text"><ClassIcon fontSize="small" /></span>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={profile.className}
                      onChange={(e) => setProfile({ ...profile, className: e.target.value })}
                      required 
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <button type="submit" className="btn btn-primary btn-lg px-6">
                  <SaveIcon fontSize="small" className="mr-2" /> Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Panel: Đổi mật khẩu */}
        <div className="md:col-span-5">
          <div className="glass-card neon-top-primary p-6 h-full">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-b-dim">
              <div className="rounded-circle bg-default flex-center icon-box-sm">
                <LockIcon className="text-secondary" />
              </div>
              <h5 className="mb-0 fw-bold">Đổi mật khẩu</h5>
            </div>
            
            <form onSubmit={handleChangePassword}>
              {renderPwdField('Mật khẩu hiện tại', 'oldPassword', 'old')}
              
              <hr className="my-5 border-t border-dashed border-b-dim" />
              
              {renderPwdField('Mật khẩu mới', 'newPassword', 'new')}
              {renderPwdField('Xác nhận mật khẩu mới', 'confirmPassword', 'confirm')}
              
              <div className="mt-6">
                <button type="submit" className="btn btn-primary btn-lg px-6 w-full justify-center">
                  Cập nhật mật khẩu
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
