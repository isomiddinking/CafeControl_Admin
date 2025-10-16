import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logoutAdmin } from '../../api';
import {
  FaTachometerAlt,
  FaUsersCog,
  FaClipboardList,
  FaBox,
  FaTags,
  FaChair,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaStore
} from 'react-icons/fa';

const navItems = [
  { name: "Dashboard", path: "/dashboard", icon: <FaTachometerAlt className="text-lg" /> },
  { name: "Adminlar", path: "/admin/manage", icon: <FaUsersCog className="text-lg" /> },
  { name: "Mahsulotlar", path: "/products", icon: <FaBox className="text-lg" /> },
  { name: "Kategoriyalar", path: "/categories", icon: <FaTags className="text-lg" /> },
  { name: "Stollar", path: "/tables", icon: <FaChair className="text-lg" /> },
  { name: "Buyurtmalar", path: "/orders", icon: <FaClipboardList className="text-lg" /> },
];

const Sidebar = () => {
  const navigate = useNavigate();
  // Mobil holatda yopiq turishi uchun FALSE ga o'zgartirildi
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  
  // Mobil menyudan biror link bosilganda menyuni yopish uchun
  const handleNavLinkClick = () => {
      // Kichik ekranlarda (lg dan kichik) menyuni yopish
      if (!window.matchMedia('(min-width: 1024px)').matches) {
          setIsOpen(false);
      }
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      {/* lg:hidden: Katta ekranlarda yashirish */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg hover:shadow-xl transition-all duration-300"
        onClick={toggleSidebar}
        aria-label={isOpen ? "Menyuni yopish" : "Menyuni ochish"}
      >
        {isOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Mobile Overlay (fonni xiralashtirish/to'sish) */}
      {/* lg:hidden: Katta ekranlarda yashirish */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden transition-opacity duration-300" 
          onClick={toggleSidebar}
          aria-hidden="true"
        ></div>
      )}

      {/* Sidebar Container */}
      <div 
        className={`
          flex flex-col h-full bg-white text-gray-700 border-r border-gray-200
          transition-all duration-300 ease-in-out 
          z-50 shadow-2xl 
          
          /* Kichik ekranlarda (lg gacha) */
          fixed inset-y-0 left-0
          ${isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full overflow-hidden'} 
          
          /* Katta ekranlarda (lg dan yuqori) */
          lg:relative lg:w-64 lg:translate-x-0 lg:shadow-sm lg:border-r
        `}
        // Mobil holatda ochiq bo'lsa, tabindex='-1' qo'yib, kirish imkoniyatini ta'minlaymiz
        tabIndex={isOpen ? '0' : '-1'}
        role="dialog"
        aria-modal="true"
        aria-label="Asosiy navigatsiya menyusi"
      >
        {/* Logo Section */}
        <div className="p-6 flex items-center space-x-3 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-md">
            <FaStore className="text-xl text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">CafeControl</h1>
            <p className="text-xs text-gray-600">Admin Panel</p>
          </div>
          
          {/* Mobil menyuni yopish tugmasi (FAQAT MOBILDA) */}
          <button
            className="lg:hidden p-1 ml-auto text-gray-400 hover:text-gray-600 rounded-full transition-colors"
            onClick={toggleSidebar}
            aria-label="Menyuni yopish"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto sidebar-scrollbar" aria-label="Asosiy">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center p-3 rounded-xl transition-all duration-200 group
                 ${isActive 
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md' 
                    : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600 border border-transparent hover:border-blue-100'
                 }`
              }
              // Link bosilganda menyuni yopamiz
              onClick={handleNavLinkClick}
            >
              <span className={`transition-transform duration-200 mr-3`}>
                {item.icon}
              </span>
              <span className={`font-medium`}>
                {item.name}
              </span>
            </NavLink>
          ))}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center p-3 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-600 border border-transparent hover:border-red-100 transition-all duration-200 group"
          >
            <span className={`transition-transform duration-200 mr-3`}>
              <FaSignOutAlt className="text-lg" />
            </span>
            <span className={`font-medium`}>
              Chiqish
            </span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;