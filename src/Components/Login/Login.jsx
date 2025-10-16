import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAdmin, registerSuperAdmin } from '../../api';
import { 
  FaUser, 
  FaStore, 
  FaKey, 
  FaLock, 
  FaSignInAlt, 
  FaUserPlus,
  FaSpinner,
  FaExclamationTriangle
} from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';

const Login = () => {
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({
    fullName: '',
    cafeName: '',
    login: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'register') {
        const registerData = {
          fullName: formData.fullName,
          cafeName: formData.cafeName,
          login: formData.login,
          password: formData.password,
        };
        await registerSuperAdmin(registerData);
        alert("Super Admin muvaffaqiyatli yaratildi! Endi tizimga kiring.");
        setMode('login');
      } else {
        const loginData = {
          cafeName: formData.cafeName,
          login: formData.login,
          password: formData.password,
        };
        await loginAdmin(loginData);
        navigate('/dashboard');
      }
    } catch (errMessage) {
      setError(errMessage || "Kutilmagan xato. Qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const isRegisterMode = mode === 'register';
  const title = isRegisterMode ? "Super Admin Yaratish" : "Admin Tizimga Kirish";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-amber-50 p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-lg border border-gray-200">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mb-4 shadow-md">
            {isRegisterMode ? (
              <FaUserPlus className="text-2xl text-white" />
            ) : (
              <FaLock className="text-2xl text-white" />
            )}
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            {title}
          </h2>
          <p className="text-gray-600 mt-2 text-sm">
            {isRegisterMode 
              ? "Yangi super admin hisobini yarating" 
              : "Hisobingizga kirish uchun ma'lumotlaringizni kiriting"
            }
          </p>
        </div>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Full Name - Only for Register */}
          {isRegisterMode && (
            <div className="space-y-2">
              <label htmlFor="fullName" className="text-sm font-medium text-gray-700">
                To'liq Ism
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Super adminning to'liq ismi"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-800 placeholder-gray-500 transition duration-200"
                />
              </div>
            </div>
          )}

          {/* Cafe Name */}
          <div className="space-y-2">
            <label htmlFor="cafeName" className="text-sm font-medium text-gray-700">
              Kafe/Do'kon Nomi
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaStore className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="text"
                id="cafeName"
                name="cafeName"
                value={formData.cafeName}
                onChange={handleChange}
                placeholder="Masalan: 'CafeControl Tashkent'"
                required
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-800 placeholder-gray-500 transition duration-200"
              />
            </div>
          </div>

          {/* Login */}
          <div className="space-y-2">
            <label htmlFor="login" className="text-sm font-medium text-gray-700">
              Login
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MdEmail className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="text"
                id="login"
                name="login"
                value={formData.login}
                onChange={handleChange}
                placeholder="Login kiriting"
                required
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-800 placeholder-gray-500 transition duration-200"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-gray-700">
              Parol
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaKey className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Parolni kiriting"
                required
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-800 placeholder-gray-500 transition duration-200"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg flex items-center">
              <FaExclamationTriangle className="h-4 w-4 mr-2" />
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg text-white font-semibold transition duration-300 flex justify-center items-center shadow-md
              ${loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              }`}
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin h-5 w-5 mr-3" />
                Yuklanmoqda...
              </>
            ) : (
              <>
                {isRegisterMode ? (
                  <>
                    <FaUserPlus className="h-5 w-5 mr-2" />
                    Yaratish va Ro'yxatdan O'tish
                  </>
                ) : (
                  <>
                    <FaSignInAlt className="h-5 w-5 mr-2" />
                    Tizimga Kirish
                  </>
                )}
              </>
            )}
          </button>
        </form>

        {/* Mode Switch */}
        <div className="text-center pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => setMode(isRegisterMode ? 'login' : 'register')}
            className="text-sm text-blue-600 hover:text-blue-800 transition duration-150 font-medium"
          >
            {isRegisterMode 
              ? "← Hisobingiz bormi? Tizimga kirish" 
              : "Yangi hisob yaratish →"
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;