import axios from 'axios';

// Backend serveringizning asosiy manzili
const API_URL = 'https://cafecontrol.onrender.com/api';

// 1. Axios Instance yaratish
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 soniya timeout
});

// 2. Xatolarni standartlash funksiyasi
const handleError = (error, defaultMessage = 'Kutilmagan xato yuz berdi.') => {
    console.error("API xatosi:", error);
    if (error.response?.data?.message) {
        return error.response.data.message;
    }
    if (error.code === 'ECONNABORTED') {
        return 'Server bilan bogʻlanish muddati tugadi. Internet aloqasini tekshiring.';
    }
    if (error.message) {
        return error.message;
    }
    return defaultMessage;
};

// 3. Interceptor: Tokenni qo'shish va FormData ni boshqarish
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); 
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    // FormData ishlatilganda Content-Type ni olib tashlash
    if (config.data instanceof FormData) {
        delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor qo'shish
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API response error:", error);
    return Promise.reject(error);
  }
);

// Umumiy so'rov qilish funksiyasi
const makeRequest = async (url, method = 'GET', data = null) => {
  try {
    const config = {
      method,
      url,
    };
    
    if (data) {
      if (method === 'GET') {
        config.params = data;
      } else {
        config.data = data;
      }
    }
    
    const response = await api(config);
    return response.data;
  } catch (error) {
    throw handleError(error);
  }
};

// ----------------------------------------------------
// --- A. Autentifikatsiya va Admin Boshqaruvi (Auth/Admins) ---
// ----------------------------------------------------

export const registerSuperAdmin = async (registrationData) => {
    try {
        const response = await api.post('/auth/register', registrationData); 
        return response.data;
    } catch (error) {
        throw handleError(error, 'Roʻyxatdan oʻtishda xato.');
    }
}

export const loginAdmin = async (loginData) => {
  try {
    const response = await api.post('/auth/login', loginData); 
    
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  } catch (error) {
    throw handleError(error, 'Tizimga kirishda xato.');
  }
};

export const logoutAdmin = () => {
    localStorage.removeItem('token');
};

export const getAllAdmins = async () => {
    try {
        const response = await api.get('/auth/admins');
        return response.data; 
    } catch (error) {
        throw handleError(error, 'Adminlar roʻyxatini olishda xato.');
    }
};

export const createNewAdmin = async (adminData) => {
    try {
        const response = await api.post('/auth/admins', adminData);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Yangi admin yaratishda xato.');
    }
};

export const updateAdminById = async (id, adminData) => {
    try {
        const response = await api.put(`/auth/admins/${id}`, adminData);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Admin maʼlumotlarini tahrirlashda xato.');
    }
};

export const deleteAdminById = async (id) => {
    try {
        const response = await api.delete(`/auth/admins/${id}`);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Adminni oʻchirishda xato.');
    }
};

// ----------------------------------------------------
// --- B. Mahsulotlar (Products) API Funksiyalari ---
// ----------------------------------------------------

export const getAllProducts = async () => {
    try {
        const response = await api.get('/products');
        return response.data; 
    } catch (error) {
        throw handleError(error, "Mahsulotlarni olishda kutilmagan xato.");
    }
};

export const createNewProduct = async (productFormData) => {
    try {
        const response = await api.post('/products', productFormData); 
        return response.data;
    } catch (error) {
        throw handleError(error, 'Mahsulot yaratishda xato.');
    }
};

export const updateExistingProduct = async (id, productFormData) => {
    try {
        const response = await api.put(`/products/${id}`, productFormData); 
        return response.data;
    } catch (error) {
        throw handleError(error, 'Mahsulotni tahrirlashda xato.');
    }
};

export const deleteProductById = async (id) => {
    try {
        const response = await api.delete(`/products/${id}`); 
        return response.data;
    } catch (error) {
        throw handleError(error, "Mahsulotni o'chirishda xato.");
    }
};

// ----------------------------------------------------
// --- C. Kategoriyalar (Categories) API Funksiyalari ---
// ----------------------------------------------------

export const getAllCategories = async () => {
    try {
        const response = await api.get('/categories'); 
        return response.data; 
    } catch (error) {
        throw handleError(error, 'Kategoriyalarni olishda xato.');
    }
};

export const createNewCategory = async (categoryData) => {
    try {
        const response = await api.post('/categories', categoryData); 
        return response.data;
    } catch (error) {
        throw handleError(error, 'Kategoriya yaratishda xato.');
    }
};

export const updateExistingCategory = async (id, categoryData) => {
    try {
        const response = await api.put(`/categories/${id}`, categoryData); 
        return response.data;
    } catch (error) {
        throw handleError(error, 'Kategoriyani tahrirlashda xato.');
    }
};

export const deleteCategoryById = async (id) => {
    try {
        const response = await api.delete(`/categories/${id}`); 
        return response.data;
    } catch (error) {
        throw handleError(error, "Kategoriyani o'chirishda xato.");
    }
};

// ----------------------------------------------------
// --- D. Kafe Sozlamalari (Cafe Settings) API Funksiyalari ---
// ----------------------------------------------------

export const getCafeSettings = async () => {
    try {
        const response = await api.get('/cafe'); 
        return response.data; 
    } catch (error) {
        throw handleError(error, 'Kafe sozlamalarini olishda xato.');
    }
};

export const updateCafeSettings = async (settingsData) => {
    try {
        const response = await api.put('/cafe', settingsData); 
        return response.data;
    } catch (error) {
        throw handleError(error, 'Kafe sozlamalarini yangilashda xato.');
    }
};

// ----------------------------------------------------
// --- E. Buyurtmalar (Orders) API Funksiyalari ---
// ----------------------------------------------------

export const getAllOrders = async () => {
  try {
        const response = await api.get('/orders');
        return response.data; // Bu yerda data obyekt bo'lishi mumkin
    } catch (error) {
        console.error("Buyurtmalarni olishda xato:", error);
        throw handleError(error, 'Buyurtmalar roʻyxatini olishda xato.');
    }
};

export const createNewOrder = async (orderData) => {
    try {
        const response = await api.post('/orders', orderData);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Yangi buyurtma yaratishda xato.');
    }
};

export const updateExistingOrder = async (id, orderData) => {
    try {
        const response = await api.put(`/orders/${id}`, orderData);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Buyurtmani tahrirlashda xato.');
    }
};

export const deleteOrderById = async (id) => {
    try {
        const response = await api.delete(`/orders/${id}`);
        return response.data;
    } catch (error) {
        throw handleError(error, "Buyurtmani o'chirishda xato.");
    }
};

// Buyurtma holatini yangilash (alohida funksiya)
export const updateOrderStatus = async (orderId, newStatus) => {
    try {
        // /status qismini olib tashlab, to'g'ridan-to'g'ri /orders/:orderId ga PUT qilish
        // va statusni o'zgartiriladigan ma'lumotlar ichiga kiritish
     const response = await api.put(`/orders/${orderId}/status`, { status: newStatus });
        return response.data;
    } catch (error) {
        throw handleError(error, 'Buyurtma holatini yangilashda xato.');
    }
};

export const clearCompletedOrders = async () => {
    try {
        const response = await api.delete('/orders/clear-completed'); 
        return response.data;
    } catch (error) {
        // Serverdan kelgan xato matnini chiqarish uchun handleError ishlatilgan.
        throw handleError(error, 'Yopilgan buyurtmalarni tozalashda xato yuz berdi.');
    }
};

export const deleteOrder = async (id) => {
    try {
        const response = await api.delete(`/orders/${id}`);
        return response.data;
    } catch (error) {
        // Xato xabari serverdan kelgan bo'lsa, uni chiqarish
        throw handleError(error, "Buyurtmani o'chirishda xato yuz berdi.");
    }
};

// ----------------------------------------------------
// --- F. Statistika (Dashboard) API Funksiyalari ---
// ----------------------------------------------------

export const getDashboardStats = async () => {
    try {
        const response = await api.get('/stats/summary'); 
        return response.data;
    } catch (error) {
        throw handleError(error, 'Dashboard maʼlumotlarini olishda xato.');
    }
};

export const getSalesChartData = async (period = 'week') => {
    try {
        const response = await api.get(`/stats/sales?period=${period}`);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Sotuvlar grafigi maʼlumotlarini olishda xato.');
    }
};

// ----------------------------------------------------
// --- G. Stollar (Tables) API Funksiyalari ---
// ----------------------------------------------------

export const getAllTables = async () => {
    try {
        const response = await api.get('/tables');
        return response.data;
    } catch (error) {
        throw handleError(error, 'Stollarni yuklashda xato yuz berdi');
    }
};

export const createNewTable = async (tableData) => {
    try {
        const response = await api.post('/tables', tableData);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Stol yaratishda xato yuz berdi');
    }
};

export const updateExistingTable = async (id, tableData) => {
    try {
        const response = await api.put(`/tables/${id}`, tableData);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Stolni tahrirlashda xato yuz berdi');
    }
};

export const deleteTableById = async (id) => {
    try {
        const response = await api.delete(`/tables/${id}`);
        return response.data;
    } catch (error) {
        throw handleError(error, 'Stolni o\'chirishda xato yuz berdi');
    }
};