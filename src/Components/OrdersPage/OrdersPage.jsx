import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
    Check, X, Clock, DollarSign, UtensilsCrossed, User, Calendar, RefreshCw, 
    ChefHat, PackageCheck, FolderCheck, Trash2, Zap, AlertTriangle, Filter, ClipboardList
} from 'lucide-react';

// api.js faylidan kerakli funksiyalarni import qilishni unutmang
import { 
    getAllOrders, 
    updateOrderStatus, 
    deleteOrder, 
    clearCompletedOrders 
} from '../../api'; 

// =========================================================
// === 1. Yordamchi Funksiyalar (Status, Formatlash) ===
// =========================================================

/**
 * Buyurtma statusi uchun rang, matn va ikonni qaytaradi.
 */
const getStatusProps = (status) => {
    const statusLower = status?.toLowerCase();
    const statusMap = {
        'kutilmoqda': { 
            bgColor: 'bg-amber-50', 
            textColor: 'text-amber-800', 
            borderColor: 'border-amber-200',
            icon: <Clock className="w-4 h-4 mr-1" />, 
            displayText: 'Kutilmoqda' 
        },
        'tayyorlanmoqda': { 
            bgColor: 'bg-indigo-50', 
            textColor: 'text-indigo-800', 
            borderColor: 'border-indigo-200',
            icon: <ChefHat className="w-4 h-4 mr-1" />, 
            displayText: 'Tayyorlanmoqda' 
        },
        'tayyor': { 
            bgColor: 'bg-emerald-50', 
            textColor: 'text-emerald-800', 
            borderColor: 'border-emerald-200',
            icon: <PackageCheck className="w-4 h-4 mr-1" />, 
            displayText: 'Tayyor' 
        },
        'yopilgan': { 
            bgColor: 'bg-blue-50', 
            textColor: 'text-blue-800', 
            borderColor: 'border-blue-200',
            icon: <FolderCheck className="w-4 h-4 mr-1" />, 
            displayText: 'Yopilgan' 
        },
        'bekor qilindi': { 
            bgColor: 'bg-rose-50', 
            textColor: 'text-rose-800', 
            borderColor: 'border-rose-200',
            icon: <Trash2 className="w-4 h-4 mr-1" />, 
            displayText: 'Bekor qilindi' 
        },
    };

    return statusMap[statusLower] || { 
        bgColor: 'bg-slate-50', 
        textColor: 'text-slate-800', 
        borderColor: 'border-slate-200',
        icon: <AlertTriangle className="w-4 h-4 mr-1" />, 
        displayText: status || 'Nomaʼlum' 
    };
};

/**
 * Pul qiymatini formatlaydi
 */
const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0 UZS';
    return new Intl.NumberFormat('uz-UZ', { 
        style: 'currency', 
        currency: 'UZS',
        minimumFractionDigits: 0, 
    }).format(amount).replace('UZS', ' UZS');
};

// =========================================================
// === 2. Komponent: Buyurtma Kartasi (OrderCard) ===
// =========================================================

const OrderCard = React.memo(({ order, onUpdateStatus, onDeleteOrder }) => {
    const { bgColor, textColor, borderColor, icon, displayText } = getStatusProps(order.status);
    
    // Statusni yangilash imkoniyatlari
    const nextStatusOptions = useMemo(() => {
        const currentStatusLower = order.status?.toLowerCase();
        
        if (currentStatusLower === 'yopilgan' || currentStatusLower === 'bekor qilindi') {
            return [];
        }

        switch (currentStatusLower) {
            case 'kutilmoqda':
                return [
                    { value: 'Tayyorlanmoqda', label: 'Tasdiqlash', color: 'indigo' },
                    { value: 'Bekor qilindi', label: 'Bekor qilish', color: 'rose' },
                ];
            case 'tayyorlanmoqda':
                return [
                    { value: 'Tayyor', label: 'Tayyor bo\'ldi', color: 'emerald' },
                    { value: 'Bekor qilindi', label: 'Bekor qilish', color: 'rose' },
                ];
            case 'tayyor':
                return [
                    { value: 'Yopilgan', label: 'To\'landi', color: 'blue' },
                    { value: 'Bekor qilindi', label: 'Bekor qilish', color: 'rose' },
                ];
            default:
                return [];
        }
    }, [order.status]);


    return (
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 flex flex-col h-full overflow-hidden group">
            {/* Header */}
            <div className={`p-4 ${bgColor} border-b ${borderColor} flex justify-between items-center`}>
                <h3 className={`font-bold text-base ${textColor} flex items-center`}>
                    {icon}
                    <span>{displayText}</span>
                </h3>
                <div className="flex flex-col items-end">
                    <span className="text-xs font-medium text-gray-500 bg-white/80 px-2 py-1 rounded-full">
                        Stol: {order.table?.name || 'Nomaʼlum'}
                    </span>
                    <span className="text-xs text-gray-400 mt-1">
                        ID: {String(order._id).substring(0, 8)}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="p-4 flex-grow">
                {/* Buyurtma detallari */}
                <div className="space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-600 flex items-center">
                            <DollarSign className="w-4 h-4 mr-2 text-emerald-500"/>
                            Umumiy Narx:
                        </span>
                        <span className="text-xl font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg">
                            {formatCurrency(order.totalAmount)}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500 flex items-center">
                            <User className="w-4 h-4 mr-2 text-gray-400"/>
                            Xodim:
                        </span>
                        <span className="font-medium text-gray-700">
                            {order.waiter?.username || 'Avto-buyurtma'}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500 flex items-center">
                            <Calendar className="w-4 h-4 mr-2 text-gray-400"/>
                            Vaqt:
                        </span>
                        <span className="font-medium text-gray-700">
                            {new Date(order.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                </div>

                {/* Mahsulotlar ro'yxati */}
                <div className="border-t border-gray-100 pt-3">
                    <h4 className="font-semibold text-gray-700 mb-2 text-sm flex items-center">
                        <ClipboardList className="w-4 h-4 mr-2 text-indigo-500" />
                        Buyurtma ({order.items.length} ta)
                    </h4>
                    <div className="max-h-32 overflow-y-auto space-y-2">
                        {order.items.map((item, index) => (
                            item.name && (
                                <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                                    <span className="text-sm text-gray-700 truncate flex-1">{item.name}</span>
                                    <span className="text-xs font-semibold bg-white px-2 py-1 rounded-full text-gray-600 min-w-8 text-center">
                                        x{item.quantity}
                                    </span>
                                </div>
                            )
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer / Amallar */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 mt-auto">
                <div className="flex flex-col space-y-2">
                    {/* Statusni o'zgartirish tugmalari */}
                    {nextStatusOptions.map(option => (
                        <button
                            key={option.value}
                            onClick={() => onUpdateStatus(order._id, option.value)}
                            className={`
                                w-full py-2.5 px-3 text-sm font-semibold rounded-xl transition-all duration-200 
                                flex items-center justify-center
                                ${option.color === 'indigo' ? 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-indigo-100 hover:shadow-indigo-200' : ''}
                                ${option.color === 'emerald' ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-100 hover:shadow-emerald-200' : ''}
                                ${option.color === 'blue' ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-blue-100 hover:shadow-blue-200' : ''}
                                ${option.color === 'rose' ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-100 hover:shadow-rose-200' : ''}
                                shadow-sm hover:shadow-md
                            `}
                        >
                            {getStatusProps(option.value).icon} 
                            <span className="ml-2">{option.label}</span>
                        </button>
                    ))}

                    {/* O'chirish tugmasi */}
                    {(order.status?.toLowerCase() === 'bekor qilindi' || order.status?.toLowerCase() === 'yopilgan') && (
                        <button
                            onClick={() => onDeleteOrder(order._id)}
                            className="w-full py-2.5 px-3 text-sm font-semibold rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 hover:border-rose-300 transition-all duration-200 flex items-center justify-center mt-2"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Buyurtmani o'chirish
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
});

// =========================================================
// === 3. Asosiy Komponent: OrdersPage ===
// =========================================================

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [toast, setToast] = useState(null);
    const [filterStatus, setFilterStatus] = useState('All'); 

    // API So'rovlari
    const fetchOrders = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getAllOrders();
            setOrders(data.orders); 
        } catch (err) {
            setToast({ 
                message: 'Buyurtmalarni yuklashda xato yuz berdi.', 
                type: 'error' 
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // Amallar (Handlers)
    const handleUpdateStatus = async (orderId, newStatus) => {
        if (!orderId) return;

        try {
            const result = await updateOrderStatus(orderId, newStatus);
            
            setOrders(prevOrders => 
                prevOrders.map(order => 
                    (order._id === orderId) 
                        ? result.order
                        : order
                )
            );
            setToast({ 
                message: `Buyurtma #${String(orderId).substring(0, 8)} holati ${result.order.status} ga yangilandi!`, 
                type: 'success' 
            });
        } catch (err) {
            const errorMessage = err.message || err.toString();
            setToast({ 
                message: `Holatni yangilashda xato: ${errorMessage}`, 
                type: 'error' 
            });
        }
    };

    const handleDeleteOrder = async (orderId) => {
        if (!window.confirm(`Haqiqatan ham #${String(orderId).substring(0, 8)} buyurtmasini o'chirmoqchimisiz?`)) return;

        try {
            await deleteOrder(orderId);
            setOrders(prevOrders => prevOrders.filter(order => order._id !== orderId));
            setToast({ 
                message: `Buyurtma #${String(orderId).substring(0, 8)} muvaffaqiyatli o'chirildi.`, 
                type: 'success' 
            });
        } catch (err) {
            const errorMessage = err.message || err.toString();
            setToast({ 
                message: `Buyurtmani o'chirishda xato: ${errorMessage}`, 
                type: 'error' 
            });
        }
    };

    const handleClearCompleted = async () => {
        if (!window.confirm("Haqiqatan ham barcha Yopilgan va Bekor qilingan buyurtmalarni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.")) return;
        
        try {
            const result = await clearCompletedOrders(); 
            setOrders(prevOrders => 
                prevOrders.filter(order => 
                    order.status !== 'Yopilgan' && order.status !== 'Bekor qilindi'
                )
            );
            setToast({ 
                message: `${result.deletedCount} ta yopilgan buyurtma muvaffaqiyatli tozalandi.`, 
                type: 'success' 
            });
        } catch (err) {
            const errorMessage = err.message || err.toString();
            setToast({ 
                message: `Tozalashda xato: ${errorMessage}`, 
                type: 'error' 
            });
        }
    };

    // Filterlash Logikasi
    const filteredOrders = useMemo(() => {
        if (filterStatus === 'All') {
            return orders;
        }
        return orders.filter(order => order.status === filterStatus);
    }, [orders, filterStatus]);

    const statusOptions = [
        { value: 'All', label: 'Barchasi', icon: <ClipboardList className="w-4 h-4" /> },
        { value: 'Kutilmoqda', label: 'Kutilmoqda', icon: getStatusProps('Kutilmoqda').icon },
        { value: 'Tayyorlanmoqda', label: 'Tayyorlanmoqda', icon: getStatusProps('Tayyorlanmoqda').icon },
        { value: 'Tayyor', label: 'Tayyor', icon: getStatusProps('Tayyor').icon },
        { value: 'Yopilgan', label: 'Yopilgan', icon: getStatusProps('Yopilgan').icon },
        { value: 'Bekor qilindi', label: 'Bekor qilindi', icon: getStatusProps('Bekor qilindi').icon },
    ];

    // Toast Xabarini Ko'rsatish
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [toast]);
    
    // Yuklanish holati
    if (loading && orders.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-8">
                <div className="text-center">
                    <div className="relative">
                        <Zap className="w-16 h-16 mx-auto text-indigo-500 animate-pulse mb-4" />
                        <div className="absolute inset-0 bg-indigo-100 rounded-full blur-xl opacity-30 animate-pulse"></div>
                    </div>
                    <p className="text-xl font-semibold text-gray-700 mt-4">Buyurtmalar yuklanmoqda...</p>
                    <p className="text-gray-500 mt-2">Iltimos, biroz kuting</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-6 lg:p-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto">
                <header className="mb-8 lg:mb-12">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                                Buyurtmalar Boshqaruvi
                            </h1>
                            <p className="text-gray-600 mt-2 max-w-2xl">
                                Barcha buyurtmalarni ko'rib chiqing, holatlarini yangilang va boshqaring
                            </p>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-3">
                            {/* Status Filter */}
                            <div className="relative">
                                <select 
                                    value={filterStatus} 
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="appearance-none bg-white border border-gray-200 text-gray-700 py-3 pl-4 pr-10 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-medium w-full sm:w-48 transition-all duration-200 hover:border-gray-300"
                                >
                                    {statusOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handleClearCompleted}
                                    disabled={loading}
                                    className="flex items-center bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 hover:border-rose-300 font-medium py-3 px-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Tozalash
                                </button>
                                
                                <button
                                    onClick={fetchOrders}
                                    disabled={loading}
                                    className="flex items-center bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-3 px-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                                    Yangilash
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Stats Summary */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="text-2xl font-bold text-gray-900">{orders.length}</div>
                        <div className="text-sm text-gray-500 flex items-center mt-1">
                            <ClipboardList className="w-4 h-4 mr-1" />
                            Jami
                        </div>
                    </div>
                    {statusOptions.slice(1).map(option => (
                        <div key={option.value} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                            <div className="text-2xl font-bold text-gray-900">
                                {orders.filter(order => order.status === option.value).length}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center mt-1">
                                {option.icon}
                                {option.label}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Toast Notification */}
                {toast && (
                    <div className={`fixed top-6 right-6 p-4 rounded-xl shadow-xl text-white z-50 transition-all duration-300 animate-in slide-in-from-right-8 ${
                        toast.type === 'success' 
                            ? 'bg-emerald-500 border border-emerald-400' 
                            : 'bg-rose-500 border border-rose-400'
                    }`}>
                        <div className="flex items-center">
                            {toast.type === 'success' ? (
                                <Check className="w-5 h-5 mr-2" />
                            ) : (
                                <AlertTriangle className="w-5 h-5 mr-2" />
                            )}
                            <p className="font-semibold text-sm">{toast.message}</p>
                            <button 
                                onClick={() => setToast(null)} 
                                className="ml-4 text-white/80 hover:text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Buyurtmalar Ro'yxati */}
                {filteredOrders.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredOrders.map((order) => (
                            <OrderCard 
                                key={order._id || order.id || Math.random()} 
                                order={order} 
                                onUpdateStatus={handleUpdateStatus} 
                                onDeleteOrder={handleDeleteOrder} 
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center mt-8">
                        <div className="max-w-md mx-auto">
                            <UtensilsCrossed className="w-16 h-16 mx-auto mb-4 text-indigo-400 opacity-60" />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                {filterStatus === 'All' 
                                    ? 'Hozircha buyurtmalar mavjud emas' 
                                    : `${filterStatus} statusidagi buyurtmalar topilmadi`
                                }
                            </h3>
                            <p className="text-gray-600 mb-6">
                                {filterStatus === 'All' 
                                    ? 'Yangi buyurtmalar kelishini kuting yoki sahifani yangilab ko\'ring.'
                                    : 'Boshqa statusdagi buyurtmalarni ko\'rish uchun filterni o\'zgartiring.'
                                }
                            </p>
                            <button
                                onClick={fetchOrders}
                                className="inline-flex items-center bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2.5 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Yangilash
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrdersPage;