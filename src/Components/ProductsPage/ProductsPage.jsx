import React, { useState, useEffect } from 'react';
import { 
  FaBox, 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaSpinner, 
  FaExclamationTriangle,
  FaImage,
  FaMoneyBillWave,
  FaTag,
  FaSave,
  FaTimes
} from 'react-icons/fa';
import { MdCategory, MdDescription } from 'react-icons/md';
import { 
  getAllProducts, 
  createNewProduct, 
  updateExistingProduct, 
  deleteProductById,
  getAllCategories 
} from '../../api';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    description: '',
    category: '',
  });
  
  const [imageFile, setImageFile] = useState(null); 
  const [currentProductId, setCurrentProductId] = useState(null);
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [productsResult, categoriesResult] = await Promise.all([
        getAllProducts(),
        getAllCategories() 
      ]);

      const loadedProducts = Array.isArray(productsResult) ? productsResult : 
                           productsResult?.products || productsResult?.data || [];
      
      const loadedCategories = Array.isArray(categoriesResult) ? categoriesResult : 
                             categoriesResult?.categories || categoriesResult?.data || [];

      setProducts(loadedProducts);
      setCategories(loadedCategories);

      if (loadedCategories.length > 0 && !formData.category) {
        setFormData(prev => ({ 
          ...prev, 
          category: prev.category || loadedCategories[0]._id 
        }));
      }

    } catch (err) {
      console.error("Ma'lumotlarni yuklashda xato:", err);
      setError(err.message || "Ma'lumotlarni yuklashda xato yuz berdi.");
      setProducts([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setError('');
    setImageFile(null);
    setCurrentImageUrl('');
    setFormData({ 
      name: '', 
      price: 0, 
      description: '', 
      category: categories[0]?._id || '' 
    });
    setCurrentProductId(null);
    setSubmitting(false);
  };

  const openModal = (product = null) => {
    setError('');
    if (product) {
      setIsEditMode(true);
      setCurrentProductId(product._id);
      setFormData({
        name: product.name,
        price: product.price,
        description: product.description,
        category: product.category?._id || categories[0]?._id || '',
      });
      setCurrentImageUrl(product.imageUrl);
    } else {
      setIsEditMode(false);
      setFormData({ 
        name: '', 
        price: 0, 
        description: '', 
        category: categories[0]?._id || '' 
      });
      setCurrentImageUrl('');
    }
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'image') { 
      setImageFile(files[0]);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const dataToSend = new FormData();
    dataToSend.append('name', formData.name);
    dataToSend.append('price', formData.price);
    dataToSend.append('description', formData.description);
    dataToSend.append('category', formData.category);

    if (imageFile) {
      dataToSend.append('image', imageFile); 
    }

    try {
      if (isEditMode) {
        await updateExistingProduct(currentProductId, dataToSend);
      } else {
        if (!imageFile) {
          setError("Mahsulot rasmi majburiy!");
          setSubmitting(false);
          return;
        }
        await createNewProduct(dataToSend);
      }
      closeModal();
      loadData();
    } catch (err) {
      setError(err.message || "Saqlashda kutilmagan xato yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`"${name}" mahsulotini o'chirishni tasdiqlaysizmi?`)) {
      setLoading(true);
      setError('');
      try {
        await deleteProductById(id);
        loadData();
      } catch (err) {
        setError(err.message || "O'chirishda xato yuz berdi.");
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <FaSpinner className="animate-spin h-8 w-8 text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Ma'lumotlar yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center space-x-3 mb-4 lg:mb-0">
          <div className="p-3 bg-amber-100 rounded-xl">
            <FaBox className="text-2xl text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Mahsulotlar Boshqaruvi</h1>
            <p className="text-gray-600">Barcha mahsulotlar ro'yxati va boshqaruv</p>
          </div>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <FaPlus className="text-lg mr-2" />
          Yangi Mahsulot
        </button>
      </div>

      {/* Error Alert */}
      {error && !isModalOpen && (
        <div className="p-4 text-red-700 bg-red-50 border border-red-200 rounded-xl flex items-center">
          <FaExclamationTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-amber-50">
              <tr>
                <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  <div className="flex items-center">
                    <FaImage className="mr-2 text-gray-500" />
                    Rasm
                  </div>
                </th>
                <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  Mahsulot Nomi
                </th>
                <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  <div className="flex items-center">
                    <MdCategory className="mr-2 text-gray-500" />
                    Kategoriya
                  </div>
                </th>
                <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  <div className="flex items-center">
                    <FaMoneyBillWave className="mr-2 text-gray-500" />
                    Narxi
                  </div>
                </th>
                <th className="py-4 px-6 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider border-b">
                  Amallar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <FaBox className="text-4xl text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">Hozircha mahsulotlar mavjud emas</p>
                    <button
                      onClick={() => openModal()}
                      className="mt-3 text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Birinchi mahsulotni qo'shing
                    </button>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="py-4 px-6">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200">
                        {product.imageUrl ? (
                          <img 
                            src={`https://cafecontrol.onrender.com${product.imageUrl}`} 
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                            <FaImage className="text-gray-400" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{product.name}</div>
                        {product.description && (
                          <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {product.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <FaTag className="text-gray-400 mr-2 text-sm" />
                        <span className="text-sm text-gray-700">
                          {product.category?.name || 'Noma\'lum'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm font-semibold text-gray-900">
                        {product.price?.toLocaleString('uz-UZ')} UZS
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => openModal(product)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                          title="Tahrirlash"
                        >
                          <FaEdit className="text-lg" />
                        </button>
                        <button
                          onClick={() => handleDelete(product._id, product.name)}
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

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform animate-fadeIn max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  isEditMode ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                }`}>
                  {isEditMode ? <FaEdit /> : <FaPlus />}
                </div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {isEditMode ? 'Mahsulotni Tahrirlash' : 'Yangi Mahsulot Qo\'shish'}
                </h2>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Product Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaBox className="mr-2 text-gray-500" />
                    Mahsulot Nomi
                  </div>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="Mahsulot nomini kiriting"
                />
              </div>

              {/* Price */}
              <div className="space-y-2">
                <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaMoneyBillWave className="mr-2 text-gray-500" />
                    Narxi (UZS)
                  </div>
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="100"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="0"
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <MdCategory className="mr-2 text-gray-500" />
                    Kategoriya
                  </div>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  disabled={categories.length === 0}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                >
                  {categories.length === 0 ? (
                    <option value="">Kategoriya mavjud emas</option>
                  ) : (
                    categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))
                  )}
                </select>
                {categories.length === 0 && (
                  <p className="text-red-500 text-xs mt-1">Avval kategoriya qo'shing</p>
                )}
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <label htmlFor="image" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <FaImage className="mr-2 text-gray-500" />
                    Rasm {isEditMode ? '(O\'zgartirish uchun)' : '(Majburiy)'}
                  </div>
                </label>
                <input
                  type="file"
                  name="image"
                  onChange={handleChange}
                  required={!isEditMode}
                  accept="image/*"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {isEditMode && currentImageUrl && !imageFile && (
                  <div className="mt-2 flex items-center space-x-3">
                    <span className="text-xs text-gray-500">Hozirgi rasm:</span>
                    <img 
                      src={`http://localhost:5000${currentImageUrl}`} 
                      alt="Current" 
                      className="w-12 h-12 object-cover rounded-lg border"
                    />
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <MdDescription className="mr-2 text-gray-500" />
                    Tavsif
                  </div>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="Mahsulot tavsifini kiriting"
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
                  disabled={submitting || categories.length === 0}
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl transition duration-200 font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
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

export default ProductsPage;