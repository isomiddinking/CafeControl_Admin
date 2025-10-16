import React from 'react';
import Sidebar from '../Sidebar/Sidebar.jsx';

const AdminLayout = ({ children }) => {
  return (
    <div className="flex lg:h-screen bg-gray-50 font-sans">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto transition-all duration-300">
        <div className="max-w-full mx-auto p-4 lg:p-6 pt-20 lg:pt-6"> 
          {/* pt-20: Kichik ekranlar uchun mobil menyu tugmasi ostidan boshlash uchun padding */}
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;