import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
    AccountCircle, Lock, Login as LoginIcon,
    Visibility, VisibilityOff
} from '@mui/icons-material';
import '../styles/html-ui.css';

const Login = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);

    // Load remembered username on mount
    useEffect(() => {
        const saved = localStorage.getItem('rememberedUsername');
        if (saved) {
            setUsername(saved);
            setRememberMe(true);
        }
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8081/api/auth/login', { username, password });
            const user = res.data;
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('token', 'dummy-token');
            if (rememberMe) {
                localStorage.setItem('rememberedUsername', username);
            } else {
                localStorage.removeItem('rememberedUsername');
            }
            toast.success('Đăng nhập thành công!');
            navigate(user.role === 'ADMIN' ? '/admin' : '/student');
        } catch (error) {
            toast.error(error.response?.data || 'Sai tên đăng nhập hoặc mật khẩu');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="html-ui flex min-h-screen items-center justify-center bg-default">
            {/* ── RIGHT PANEL (Login form) ── */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
                <div className="w-full max-w-[520px] mx-auto">
                    {/* Mobile logo */}
                    <div className="flex flex-col items-center mb-10">
                        <img src="/logo.png" alt="Logo" style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: 8 }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <h5 className="fw-bold m-0 text-xl">KTX Manager</h5>
                    </div>

                    <h4 className="fw-bold mb-2 text-3xl">
                        Chào mừng trở lại 👋
                    </h4>
                    <p className="text-secondary mb-10" style={{ color: 'rgba(255,255,255,0.55)' }}>
                        Đăng nhập để vào hệ thống quản lý ký túc xá
                    </p>

                    <form onSubmit={handleLogin} className="flex flex-col gap-6">
                        {/* Username */}
                        <div className="form-group mb-0">
                            <label className="form-label text-sm mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Tên đăng nhập</label>
                            <div className="input-group">
                                <span className="input-group-text bg-transparent border-r-0" style={{ borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.5)' }}>
                                    <AccountCircle />
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-l-0 pl-0 focus:ring-0"
                                    style={{ borderColor: 'rgba(255,255,255,0.2)' }}
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    autoComplete="username"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="form-group mb-0">
                            <label className="form-label text-sm mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Mật khẩu</label>
                            <div className="input-group">
                                <span className="input-group-text bg-transparent border-r-0" style={{ borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.5)' }}>
                                    <Lock />
                                </span>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="form-control border-l-0 border-r-0 px-0 focus:ring-0"
                                    style={{ borderColor: 'rgba(255,255,255,0.2)' }}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="input-group-text bg-transparent border-l-0 cursor-pointer"
                                    style={{ borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.5)' }}
                                    onClick={() => setShowPassword(!showPassword)}
                                    tabIndex={-1}
                                >
                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                </button>
                            </div>
                        </div>

                        {/* Remember me + Forgot password row */}
                        <div className="flex justify-between items-center mt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="rounded border-[rgba(255,255,255,0.3)] bg-transparent text-primary focus:ring-primary focus:ring-offset-bg-default"
                                    style={{ width: '18px', height: '18px', accentColor: 'var(--primary-color)' }}
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <span className="text-sm opacity-90">Ghi nhớ đăng nhập</span>
                            </label>
                            <a
                                href="#"
                                className="text-sm font-medium text-primary hover:underline hover:text-primary-hover transition-colors"
                                onClick={(e) => {
                                    e.preventDefault();
                                    toast('Chức năng quên mật khẩu sẽ sớm được cập nhật!', { icon: '🔐' });
                                }}
                            >
                                Quên mật khẩu?
                            </a>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            className="btn py-4 mt-2 text-base w-full justify-center transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
                            style={{ background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', color: 'white' }}
                            disabled={loading}
                        >
                            {loading ? (
                                <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px', margin: 0 }}></div>
                            ) : (
                                <>Đăng nhập <LoginIcon fontSize="small" className="ml-2" /></>
                            )}
                        </button>
                    </form>

                    <hr className="my-10 border-t border-[rgba(255,255,255,0.08)]" />
                </div>
            </div>
        </div>
    );
};

export default Login;
