import React from 'react';
import { Check, X, Clock, DollarSign, UtensilsCrossed } from 'lucide-react';

/**
 * Buyurtma statusi uchun rang va matnni qaytaradi.
 * @param {string} status - Buyurtma statusi.
 * @returns {{bgColor: string, textColor: string, icon: JSX.Element}}
 */
const getStatusProps = (status) => {
    switch (status) {
        case 'tasdiqlangan':
            return { 
                bgColor: 'bg-green-100', 
                textColor: 'text-green-800', 
                icon: <Check className="w-4 h-4 mr-1" /> 
            };
        case 'bekor qilingan':
            return { 
                bgColor: 'bg-red-100', 
                textColor: 'text-red-800', 
                icon: <X className="w-4 h-4 mr-1" /> 
            };
        case 'kutilmoqda':
        default:
            return { 
                bgColor: 'bg-yellow-100', 
                textColor: 'text-yellow-800', 
                icon: <Clock className="w-4 h-4 mr-1" /> 
            };
    }
};

/**
 * Bitta buyurtma ma'lumotlarini ko'rsatuvchi karta.
 * @param {Object} props
 * @param {Object} props.order - Buyurtma obyekti.
 * @param {Function} props.onUpdateStatus - Statusni yangilash funksiyasi.
 */
const OrderCard = ({ order, onUpdateStatus }) => {
    const { bgColor, textColor, icon } = getStatusProps(order.status);
    const isPending = order.status === 'kutilmoqda';

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 border-t-4 border-indigo-500">
            <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Buyurtma Raqami: <span className="text-indigo-600">#{order.id.substring(0, 8)}</span></h2>
                <div className={`flex items-center px-3 py-1 text-sm font-medium rounded-full ${bgColor} ${textColor}`}>
                    {icon}
                    <span className="capitalize">{order.status}</span>
                </div>
            </div>

            <div className="space-y-2 mb-4 text-gray-600">
                <p className="flex items-center">
                    <UtensilsCrossed className="w-4 h-4 mr-2 text-indigo-500" />
                    <span className="font-medium">Stol Raqami:</span> {order.tableId || '—'}
                </p>
                <p className="flex items-center text-lg font-bold text-gray-800">
                    <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                    Umumiy Narx: <span className="ml-1 text-green-600">{order.totalAmount ? `${order.totalAmount.toLocaleString()} so'm` : '—'}</span>
                </p>
            </div>

            <div className="mb-4">
                <h3 className="text-md font-medium text-gray-700 border-b pb-1 mb-2">Mahsulotlar:</h3>
                <ul className="list-disc pl-5 text-sm text-gray-600 max-h-24 overflow-y-auto space-y-0.5">
                    {order.items && order.items.length > 0 ? (
                        order.items.map((item, index) => (
                            <li key={index} className="flex justify-between">
                                <span>{item.name} (x{item.quantity})</span>
                                <span className="font-mono text-gray-500">{item.price ? `${item.price * item.quantity} so'm` : ''}</span>
                            </li>
                        ))
                    ) : (
                        <li>Mahsulotlar mavjud emas.</li>
                    )}
                </ul>
            </div>

            <div className={`flex gap-3 pt-4 border-t ${isPending ? 'justify-between' : 'justify-center'}`}>
                {isPending ? (
                    <>
                        <button
                            onClick={() => onUpdateStatus(order.id, 'tasdiqlangan')}
                            className="flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-lg text-white bg-green-500 hover:bg-green-600 transition duration-150 shadow-md"
                        >
                            <Check className="w-4 h-4 mr-1" />
                            Tasdiqlash
                        </button>
                        <button
                            onClick={() => onUpdateStatus(order.id, 'bekor qilingan')}
                            className="flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-lg text-white bg-red-500 hover:bg-red-600 transition duration-150 shadow-md"
                        >
                            <X className="w-4 h-4 mr-1" />
                            Bekor qilish
                        </button>
                    </>
                ) : (
                    <p className={`text-center font-semibold text-lg ${textColor}`}>
                        Buyurtma <span className="capitalize">{order.status}</span>.
                    </p>
                )}
            </div>
        </div>
    );
};

export default OrderCard;