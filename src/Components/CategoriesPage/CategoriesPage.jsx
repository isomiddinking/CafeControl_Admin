import React, { useState, useEffect } from 'react';
import { 
  FaTag, 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaSpinner, 
  FaExclamationTriangle,
  FaSave,
  FaTimes,
  FaList
} from 'react-icons/fa';
import { MdCategory } from 'react-icons/md';
import { 
  getAllCategories, 
  createNewCategory, 
  updateExistingCategory, 
  deleteCategoryById 
} from '../../api';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '', 
  });
  const [currentCategoryId, setCurrentCategoryId] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getAllCategories(); 
      
      if (result && Array.isArray(result)) {
        setCategories(result);
      } else if (result && Array.isArray(result.categories)) {
        setCategories(result.categories);
      } else if (result && result.data && Array.isArray(result.data)) {
        setCategories(result.data);
      } else {
        setCategories([]);
        throw new Error("API'dan kategoriyalar ro'yxati noto'g'ri formatda keldi.");
      }
    } catch (err) {
      console.error("Kategoriyalarni yuklashda xato:", err);
      setError(err.message || "Kategoriyalarni yuklashda kutilmagan xato yuz berdi.");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setError('');
    setFormData({ name: '', description: '' });
    setCurrentCategoryId(null);
    setSubmitting(false);
  };

  const openModal = (category = null) => {
    setError('');
    if (category) {
      setIsEditMode(true);
      setCurrentCategoryId(category._id);
      setFormData({
        name: category.name,
        description: category.description || '',
      });
    } else {
      setIsEditMode(false);
      setFormData({ name: '', description: '' });
    }
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (isEditMode) {
        await updateExistingCategory(currentCategoryId, formData);
      } else {
        await createNewCategory(formData);
      }
      closeModal();
      loadCategories();
    } catch (err) {
      setError(err.message || "Saqlashda kutilmagan xato yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`"${name}" kategoriyasini o'chirishni tasdiqlaysizmi?`)) {
      setLoading(true);
      setError('');
      try {
        await deleteCategoryById(id);
        loadCategories();
      } catch (err) {
        setError(err.message || "O'chirishda xato yuz berdi.");
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading && categories.length === 0 && !error) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <FaSpinner className="animate-spin h-8 w-8 text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Kategoriyalar yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center space-x-3 mb-4 lg:mb-0">
          <div className="p-3 bg-purple-100 rounded-xl">
            <MdCategory className="text-2xl text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Kategoriyalar Boshqaruvi</h1>
            <p className="text-gray-600">Mahsulot kategoriyalari ro'yxati va boshqaruv</p>
          </div>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center bg-gradient-to-r from-purple-500 to-violet-500 hover:from-purple-600 hover:to-violet-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <FaPlus className="text-lg mr-2" />
          Yangi Kategoriya
        </button>
      </div>

      {/* Error Alert */}
      {error && !isModalOpen && (
        <div className="p-4 text-red-700 bg-red-50 border border-red-200 rounded-xl flex items-center">
          <FaExclamationTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Categories Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-purple-50">
              <tr>
                <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  <div className="flex items-center">
                    <FaList className="mr-2 text-gray-500" />
                    №
                  </div>
                </th>
                <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  Kategoriya Nomi
                </th>
                <th className="py-4 px-6 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  Amallar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <FaTag className="text-4xl text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">Hozircha kategoriyalar mavjud emas</p>
                    <button
                      onClick={() => openModal()}
                      className="mt-3 text-purple-600 hover:text-purple-800 font-medium"
                    >
                      Birinchi kategoriyani qo'shing
                    </button>
                  </td>
                </tr>
              ) : (
                categories.map((category, index) => (
                  <tr key={category._id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="py-4 px-6 text-sm text-gray-500 font-mono">
                      {index + 1}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className="p-2 bg-purple-100 rounded-lg mr-3">
                          <FaTag className="text-purple-600 text-sm" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{category.name}</div>
                         
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => openModal(category)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                          title="Tahrirlash"
                        >
                          <FaEdit className="text-lg" />
                        </button>
                        <button
                          onClick={() => handleDelete(category._id, category.name)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                          title="O'chirish"
                        >
                          <FaTrash className="text-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Modal */}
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
                  {isEditMode ? 'Kategoriyani Tahrirlash' : 'Yangi Kategoriya Qo\'shish'}
                </h2>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Category Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaTag className="mr-2 text-gray-500" />
                    Kategoriya Nomi
                  </div>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="Kategoriya nomini kiriting"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Tavsif (ixtiyoriy)
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="Kategoriya tavsifini kiriting"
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
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl transition duration-200 font-medium shadow-md"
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
    </div>
  );
};

export default CategoriesPage;