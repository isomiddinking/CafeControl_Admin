import React, { useState, useEffect } from 'react';
import { 
  FaChair, 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaSpinner, 
  FaExclamationTriangle,
  FaSave,
  FaTimes,
  FaUsers,
  FaMapMarkerAlt,
  FaCheck,
  FaBan,
  FaBroom
} from 'react-icons/fa';
import { 
  getAllTables, 
  createNewTable, 
  updateExistingTable, 
  deleteTableById 
} from '../../api';

// Stol holatlari uchun konfiguratsiya
const statusConfig = {
  "Bo'sh": {
    color: "bg-green-100 text-green-800 border-green-200",
    icon: <FaCheck className="text-green-600" />,
    badge: "bg-green-500",
    border: "border-green-300"
  },
  "Band": {
    color: "bg-red-100 text-red-800 border-red-200",
    icon: <FaBan className="text-red-600" />,
    badge: "bg-red-500",
    border: "border-red-300"
  },
  "Tozalash": {
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: <FaBroom className="text-yellow-600" />,
    badge: "bg-yellow-500",
    border: "border-yellow-300"
  },
};

const TablesPage = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [message, setMessage] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    capacity: 1,
    status: "Bo'sh",
    location: 'Asosiy zal',
  });
  const [currentTableId, setCurrentTableId] = useState(null);

  const loadTables = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getAllTables();
      // API responsini turli formatlar uchun qayta ishlash
      const tablesData = Array.isArray(result) ? result : 
                        result?.tables || result?.data || [];
      setTables(tablesData);
    } catch (err) {
      console.error("Stollarni yuklashda xato:", err);
      setError(err.message || "Stollarni yuklashda xato yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'capacity' ? parseInt(value) : value 
    }));
  };

  const openModal = (table = null) => {
    setError('');
    setMessage(null);
    if (table) {
      setIsEditMode(true);
      setCurrentTableId(table._id);
      setFormData({
        name: table.name,
        capacity: table.capacity,
        status: table.status,
        location: table.location,
      });
    } else {
      setIsEditMode(false);
      setCurrentTableId(null);
      setFormData({
        name: '',
        capacity: 1,
        status: "Bo'sh",
        location: 'Asosiy zal',
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setError('');
    setSubmitting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (isEditMode) {
        await updateExistingTable(currentTableId, formData);
        setMessage({ type: 'success', text: "Stol muvaffaqiyatli tahrirlandi!" });
      } else {
        await createNewTable(formData);
        setMessage({ type: 'success', text: "Yangi stol muvaffaqiyatli qo'shildi!" });
      }
      closeModal();
      loadTables();
    } catch (err) {
      setError(err.message || "Saqlashda xato yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = (table) => {
    setConfirmation({
      table: table,
      message: `${table.name} nomli stolni o'chirishni tasdiqlaysizmi?`,
    });
  };

  const handleDelete = async () => {
    if (!confirmation?.table) return;
    
    setLoading(true);
    try {
      await deleteTableById(confirmation.table._id);
      setMessage({ type: 'success', text: `${confirmation.table.name} stoli muvaffaqiyatli o'chirildi!` });
      setConfirmation(null);
      loadTables();
    } catch (err) {
      setMessage({ type: 'error', text: err.message || "O'chirishda xato yuz berdi." });
    } finally {
      setLoading(false);
    }
  };

  // Statistikani hisoblash
  const getStats = () => {
    const total = tables.length;
    const empty = tables.filter(t => t.status === "Bo'sh").length;
    const occupied = tables.filter(t => t.status === "Band").length;
    const cleaning = tables.filter(t => t.status === "Tozalash").length;
    
    return { total, empty, occupied, cleaning };
  };

  const stats = getStats();

  if (loading && tables.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <FaSpinner className="animate-spin h-8 w-8 text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Stollar yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center space-x-3 mb-4 lg:mb-0">
          <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-md">
            <FaChair className="text-2xl text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Stollar Boshqaruvi</h1>
            <p className="text-gray-600">Barcha stollar ro'yxati va boshqaruv</p>
          </div>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <FaPlus className="text-lg mr-2" />
          Yangi Stol
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Jami Stollar</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <FaChair className="text-blue-600 text-xl" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Bo'sh Stollar</p>
              <p className="text-2xl font-bold text-green-600">{stats.empty}</p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <FaCheck className="text-green-600 text-xl" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Band Stollar</p>
              <p className="text-2xl font-bold text-red-600">{stats.occupied}</p>
            </div>
            <div className="p-2 bg-red-100 rounded-lg">
              <FaBan className="text-red-600 text-xl" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tozalanishda</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.cleaning}</p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FaBroom className="text-yellow-600 text-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Message Alert */}
      {message && (
        <div className={`p-4 rounded-xl border flex items-center ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-700 border-green-200' 
            : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {message.type === 'success' ? (
            <FaCheck className="h-5 w-5 mr-3 text-green-600 flex-shrink-0" />
          ) : (
            <FaExclamationTriangle className="h-5 w-5 mr-3 text-red-600 flex-shrink-0" />
          )}
          <span className="flex-1">{message.text}</span>
          <button 
            onClick={() => setMessage(null)}
            className="text-gray-400 hover:text-gray-600 ml-4"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Error Alert */}
      {error && !isModalOpen && (
        <div className="p-4 text-red-700 bg-red-50 border border-red-200 rounded-xl flex items-center">
          <FaExclamationTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tables.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <FaChair className="text-4xl text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">Hozircha stollar mavjud emas</p>
            <button
              onClick={() => openModal()}
              className="text-purple-600 hover:text-purple-800 font-medium"
            >
              Birinchi stolni qo'shing
            </button>
          </div>
        ) : (
          tables.map((table) => (
            <div 
              key={table._id} 
              className={`bg-white border-2 p-6 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${
                statusConfig[table.status]?.border || 'border-gray-300'
              }`}
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FaChair className="text-purple-600 text-lg" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">{table.name}</h3>
                </div>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${
                  statusConfig[table.status]?.color || 'bg-gray-100 text-gray-700'
                }`}>
                  <span className="mr-1">
                    {statusConfig[table.status]?.icon}
                  </span>
                  {table.status}
                </div>
              </div>

              {/* Details */}
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <FaUsers className="text-gray-400 mr-2 text-sm" />
                  <span>Sig'imi: <strong className="text-gray-800">{table.capacity} kishi</strong></span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <FaMapMarkerAlt className="text-gray-400 mr-2 text-sm" />
                  <span>Joylashuvi: <strong className="text-gray-800">{table.location}</strong></span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex justify-end space-x-2">
                <button
                  onClick={() => openModal(table)}
                  className="flex items-center px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200 text-sm font-medium"
                >
                  <FaEdit className="mr-1 text-sm" />
                  Tahrirlash
                </button>
                <button
                  onClick={() => handleConfirmDelete(table)}
                  className="flex items-center px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200 text-sm font-medium"
                >
                  <FaTrash className="mr-1 text-sm" />
                  O'chirish
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Table Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform animate-fadeIn">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  isEditMode ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                }`}>
                  {isEditMode ? <FaEdit /> : <FaPlus />}
                </div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {isEditMode ? 'Stolni Tahrirlash' : 'Yangi Stol Qo\'shish'}
                </h2>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Table Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaChair className="mr-2 text-gray-500" />
                    Stol Nomi
                  </div>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200"
                  placeholder="Stol nomini kiriting"
                />
              </div>

              {/* Capacity */}
              <div className="space-y-2">
                <label htmlFor="capacity" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaUsers className="mr-2 text-gray-500" />
                    Sig'imi (kishi)
                  </div>
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  required
                  min="1"
                  max="20"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200"
                />
              </div>

              {/* Status */}
              <div className="space-y-2">
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                  Holati
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200"
                >
                  <option value="Bo'sh">Bo'sh</option>
                  <option value="Band">Band</option>
                  <option value="Tozalash">Tozalash</option>
                </select>
              </div>
              
              {/* Location */}
              <div className="space-y-2">
                <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaMapMarkerAlt className="mr-2 text-gray-500" />
                    Joylashuvi
                  </div>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200"
                  placeholder="Stol joylashuvi"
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
                  disabled={submitting}
                  className="flex items-center px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition duration-200 font-medium"
                >
                  <FaTimes className="mr-2" />
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl transition duration-200 font-medium shadow-md"
                >
                  {submitting ? (
                    <FaSpinner className="animate-spin mr-2" />
                  ) : (
                    <FaSave className="mr-2" />
                  )}
                  {submitting ? 'Saqlanmoqda...' : (isEditMode ? 'Saqlash' : 'Qo\'shish')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm transform animate-fadeIn">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FaExclamationTriangle className="text-red-600 text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">O'chirishni Tasdiqlash</h3>
              </div>
              <p className="text-gray-600 mb-6">{confirmation.message}</p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setConfirmation(null)}
                  disabled={loading}
                  className="flex items-center px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition duration-200 font-medium"
                >
                  <FaTimes className="mr-2" />
                  Bekor Qilish
                </button>
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-xl transition duration-200 font-medium shadow-md"
                >
                  {loading ? (
                    <FaSpinner className="animate-spin mr-2" />
                  ) : (
                    <FaTrash className="mr-2" />
                  )}
                  {loading ? 'O\'chirilmoqda...' : 'O\'chirish'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TablesPage;