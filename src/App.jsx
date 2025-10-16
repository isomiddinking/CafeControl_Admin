import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Components/Login/Login.jsx';
// AdminLayout ni alohida AdminLayout.jsx faylidan import qilamiz
import AdminLayout from './Components/AdminLayout/AdminLayout.jsx'; 

// Import React Icons for page headers
import { 
  FaTachometerAlt, 
  FaUsersCog, 
  FaClipboardList, 
  FaBox, 
  FaTags, 
  FaChair 
} from 'react-icons/fa';
import Dashboard from './Components/Dashboard/Dashboard.jsx';
import AdminManage from './Components/AdminManage/AdminManage.jsx';
import ProductsPage from './Components/ProductsPage/ProductsPage.jsx';
import CategoriesPage from './Components/CategoriesPage/CategoriesPage.jsx';
import TablesPage from './Components/TablesPage/TablesPage.jsx';
import OrdersPage from './Components/OrdersPage/OrdersPage.jsx';


// Protected Route Component - Endi AdminLayout ni qo'shib beradi
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('token');
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // Kirilgan bo'lsa, kontentni AdminLayout ichiga o'rab beradi
  return <AdminLayout>{children}</AdminLayout>;
};

// Main App Component
const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        
        {/* Protected Routes - AdminLayout endi shu yerda avtomatik ishlaydi */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/manage" element={<ProtectedRoute><AdminManage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute><ProductsPage /></ProtectedRoute>} />
        <Route path="/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
        <Route path="/tables" element={<ProtectedRoute><TablesPage /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
};

export default App;