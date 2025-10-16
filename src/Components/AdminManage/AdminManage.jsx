import React, { useState, useEffect } from 'react';
import { 
  FaUserPlus, 
  FaEdit, 
  FaTrash, 
  FaUser, 
  FaKey, 
  FaIdCard, 
  FaCalendar,
  FaSpinner,
  FaExclamationTriangle,
  FaSave,
  FaTimes
} from 'react-icons/fa';
import { MdEmail, MdAdminPanelSettings } from 'react-icons/md';
import { getAllAdmins, createNewAdmin, updateAdminById, deleteAdminById } from '../../api';

const initialFormState = {
  fullName: '',
  login: '',
  password: '',
};

const AdminManage = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadAdmins = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllAdmins();
      setAdmins(data);
    } catch (err) {
      console.error("Adminlarni yuklashda xato:", err);
      setError(err.toString());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openModal = (admin = null) => {
    setCurrentAdmin(admin);
    if (admin) {
      setFormData({ 
        fullName: admin.fullName, 
        login: admin.login, 
        password: '' 
      });
    } else {
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
    setError('');
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentAdmin(null);
    setFormData(initialFormState);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      if (currentAdmin) {
        const updateData = {
          fullName: formData.fullName,
          login: formData.login,
          password: formData.password,
        };
        await updateAdminById(currentAdmin._id, updateData);
      } else {
        if (!formData.password) {
          throw new Error("Yangi admin uchun parol majburiy.");
        }
        await createNewAdmin(formData);
      }
      
      await loadAdmins();
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : err.toString());
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Haqiqatan ham ushbu adminni o'chirmoqchimisiz?")) return;
    
    setError('');
    try {
      await deleteAdminById(id);
      await loadAdmins();
    } catch (err) {
      setError(err.toString());
    }
  };
  
  const getMyId = () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return null;
      
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));

      const { id } = JSON.parse(jsonPayload);
      return id;
    } catch (e) {
      console.error("Token dekodlashda xato:", e);
      return null;
    }
  };

  const myId = getMyId();

  if (loading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="text-center">
          <FaSpinner className="animate-spin h-8 w-8 text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 pb-6 border-b border-gray-200">
        <div className="flex items-center space-x-3 mb-4 lg:mb-0">
          <div className="p-3 bg-purple-100 rounded-xl">
            <MdAdminPanelSettings className="text-2xl text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Admin Boshqaruvi</h1>
            <p className="text-gray-600">Adminlar ro'yxati va boshqaruv</p>
          </div>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <FaUserPlus className="text-lg mr-2" />
          Yangi Admin Qo'shish
        </button>
      </div>
      
      {/* Error Alert */}
      {error && !isModalOpen && (
        <div className="mb-6 p-4 text-red-700 bg-red-50 border border-red-200 rounded-xl flex items-center">
          <FaExclamationTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Adminlar Jadvali */}
      <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
        <table className="min-w-full bg-white">
          <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
            <tr>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                <div className="flex items-center">
                  <FaIdCard className="mr-2 text-gray-500" />
                  ID
                </div>
              </th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                To'liq Ism
              </th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                Login
              </th>
              <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                <div className="flex items-center">
                  <FaCalendar className="mr-2 text-gray-500" />
                  Yaratilgan sana
                </div>
              </th>
              <th className="py-4 px-6 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                Amallar
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {admins.map((admin, index) => (
              <tr 
                key={admin._id} 
                className="hover:bg-gray-50 transition-colors duration-150"
              >
                <td className="py-4 px-6 text-sm font-mono text-gray-600">
                  {admin._id.substring(0, 8)}...
                </td>
                <td className="py-4 px-6 text-sm text-gray-800 font-medium">
                  {admin.fullName}
                </td>
                <td className="py-4 px-6 text-sm text-gray-600 font-mono">
                  {admin.login}
                </td>
                <td className="py-4 px-6 text-sm text-gray-600">
                  {new Date(admin.createdAt).toLocaleDateString('uz-UZ')}
                </td>
                <td className="py-4 px-6 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <button
                      onClick={() => openModal(admin)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="Tahrirlash"
                    >
                      <FaEdit className="text-lg" />
                    </button>
                    <button
                      onClick={() => handleDelete(admin._id)}
                      className={`p-2 rounded-lg transition-colors duration-200 ${
                        admin._id === myId 
                          ? 'text-gray-400 cursor-not-allowed' 
                          : 'text-red-600 hover:bg-red-50'
                      }`}
                      disabled={admin._id === myId}
                      title={admin._id === myId ? "O'zingizni o'chira olmaysiz" : "O'chirish"}
                    >
                      <FaTrash className="text-lg" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {admins.length === 0 && (
          <div className="text-center py-12">
            <MdAdminPanelSettings className="text-4xl text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Hozircha adminlar mavjud emas</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform animate-fadeIn">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  currentAdmin ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                }`}>
                  {currentAdmin ? <FaEdit /> : <FaUserPlus />}
                </div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {currentAdmin ? 'Adminni Tahrirlash' : 'Yangi Admin Yaratish'}
                </h2>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* To'liq Ism */}
              <div className="space-y-2">
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaUser className="mr-2 text-gray-500" />
                    To'liq Ism
                  </div>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="Adminning to'liq ismini kiriting"
                />
              </div>

              {/* Login */}
              <div className="space-y-2">
                <label htmlFor="login" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <MdEmail className="mr-2 text-gray-500" />
                    Login
                  </div>
                </label>
                <input
                  type="text"
                  name="login"
                  value={formData.login}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="Tizimga kirish logini"
                />
              </div>

              {/* Parol */}
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaKey className="mr-2 text-gray-500" />
                    Parol {currentAdmin && <span className="text-gray-500 text-sm ml-2">(O'zgartirish shart emas)</span>}
                  </div>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={currentAdmin ? "Yangi parol (ixtiyoriy)" : "Majburiy parol"}
                  required={!currentAdmin}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                />
              </div>
              
              {/* Error Message */}
              {error && (
                <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl flex items-center">
                  <FaExclamationTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
                  {error}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="flex items-center px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition duration-200 font-medium"
                >
                  <FaTimes className="mr-2" />
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl transition duration-200 font-medium shadow-md"
                >
                  {isSubmitting ? (
                    <FaSpinner className="animate-spin mr-2" />
                  ) : (
                    <FaSave className="mr-2" />
                  )}
                  {isSubmitting ? 'Saqlanmoqda...' : currentAdmin ? 'Saqlash' : 'Yaratish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManage;