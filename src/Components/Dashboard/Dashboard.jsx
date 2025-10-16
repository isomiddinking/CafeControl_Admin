import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FaUsers, 
  FaTags, 
  FaBox, 
  FaClipboardList, 
  FaChair,
  FaCog,
  FaChartLine,
  FaSpinner,
  FaExclamationTriangle,
  FaShoppingCart,
  FaDatabase
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdDashboard } from 'react-icons/md';
import { getDashboardStats } from '../../api';

// Stat Card Component
const StatCard = ({ title, value, icon, description, color, delay }) => (
  <div 
    className={`p-6 rounded-2xl shadow-sm border border-gray-200 bg-white transform hover:scale-[1.02] 
      transition-all duration-300 hover:shadow-md animate-fadeIn`}
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="flex items-center justify-between mb-4">
      <div>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-600 mt-1">{title}</p>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
    </div>
    <p className="text-xs text-gray-500">{description}</p>
  </div>
);

// Action Button Component
const ActionButton = ({ to, label, icon, description, color }) => (
  <NavLink 
    to={to} 
    className={`block p-5 rounded-2xl shadow-sm border border-gray-200 transform hover:scale-[1.02] 
      transition-all duration-300 hover:shadow-md ${color} text-white`}
  >
    <div className="flex items-center mb-3">
      <div className="p-2 bg-white bg-opacity-20 rounded-lg mr-3">
        {icon}
      </div>
      <span className="text-lg font-semibold">{label}</span>
    </div>
    <p className="text-sm opacity-90">{description}</p>
  </NavLink>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error("Statistikani yuklashda xato:", err);
        setError(err.toString());
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <FaSpinner className="animate-spin h-8 w-8 text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Boshqaruv paneli yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center max-w-md">
          <FaExclamationTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Xato yuz berdi</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-md">
          <MdDashboard className="text-2xl text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Boshqaruv Paneli</h1>
          <p className="text-gray-600">Tizim statistikasi va tezkor boshqaruv</p>
        </div>
      </div>

      {/* Statistik Kartalar */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="JAMI ADMINLAR" 
          value={stats?.adminCount || 0} 
          icon={<FaUsers className="text-2xl text-white" />}
          description="Tizimdagi faol adminlar soni"
          color="bg-gradient-to-r from-purple-500 to-pink-500"
          delay={100}
        />
        
        <StatCard 
          title="TOIFALAR" 
          value={stats?.categoryCount || 0} 
          icon={<FaTags className="text-2xl text-white" />}
          description="Mahsulot toifalari soni"
          color="bg-gradient-to-r from-green-500 to-emerald-500"
          delay={200}
        />
        
        <StatCard 
          title="MAHSULOTLAR" 
          value={stats?.productCount || 0} 
          icon={<FaBox className="text-2xl text-white" />}
          description="Tizimdagi mahsulotlar soni"
          color="bg-gradient-to-r from-amber-500 to-orange-500"
          delay={300}
        />
        
        <StatCard 
          title="FAOL STOLLAR" 
          value={stats?.activeTables || 0} 
          icon={<FaChair className="text-2xl text-white" />}
          description="Hozirda faol stollar"
          color="bg-gradient-to-r from-blue-500 to-cyan-500"
          delay={400}
        />
      </div>

      {/* Tezkor Amallar */}
      <div className=" gap-6">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center">
            <FaCog className="mr-2 text-blue-500" />
            Tezkor Amallar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ActionButton 
              to="/admin/manage" 
              label="Adminlarni Boshqarish" 
              icon={<MdAdminPanelSettings className="text-xl" />}
              description="Adminlar ro'yxati va boshqaruv"
              color="bg-gradient-to-r from-blue-500 to-cyan-500"
            />
            <ActionButton 
              to="/categories" 
              label="Toifalarni Boshqarish" 
              icon={<FaTags className="text-xl" />}
              description="Mahsulot toifalari boshqaruvi"
              color="bg-gradient-to-r from-green-500 to-emerald-500"
            />
            <ActionButton 
              to="/products" 
              label="Mahsulotlarni Boshqarish" 
              icon={<FaBox className="text-xl" />}
              description="Mahsulotlar ro'yxati va boshqaruv"
              color="bg-gradient-to-r from-amber-500 to-orange-500"
            />
            <ActionButton 
              to="/orders" 
              label="Buyurtmalar" 
              icon={<FaShoppingCart className="text-xl" />}
              description="Barcha buyurtmalar ro'yxati"
              color="bg-gradient-to-r from-purple-500 to-pink-500"
            />
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;