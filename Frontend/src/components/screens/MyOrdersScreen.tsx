import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import { getOrders } from '../../api';
import {
  PackageCheck,
  Truck,
  Clock,
  CheckCircle2,
  MapPin,
  Phone,
  FileText,
  ChevronRight,
  Filter,
  Search,
  ExternalLink
} from 'lucide-react';

export const MyOrdersScreen: React.FC = () => {
  const { navigateToBuyer } = useApp();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const userId = Number(localStorage.getItem('user_id'));

        const data = await getOrders();

        const myOrders = data
          .filter((o: any) => Number(o.buyer_id) === userId)
          .map((o: any) => ({
            id: String(o.order_id),

            orderNumber:
              o.order_number || `ORD-${o.order_id}`,

            // Existing UI expects cropName
            cropName:
              o.product_name || 'Product',

            variety:
              '',

            farmerName:
              o.farmer_name || 'Farmer',

            farmerContact:
              '',

            farmLocation:
              '',

            quantity:
              Number(o.quantity || 0),

            // Existing UI expects unitPrice
            unitPrice:
              Number(o.unit_price || 0),

            totalAmount:
              Number(o.total_amount || 0),

            deliveryAddress:
              o.delivery_location || '',

            estimatedDeliveryDate:
              o.delivery_date || '',

            status:
              o.status === 'CONFIRMED'
                ? 'Confirmed'
                : o.status === 'PREPARING'
                  ? 'Preparing'
                  : o.status === 'DISPATCHED'
                    ? 'Dispatched'
                    : o.status === 'DELIVERED'
                      ? 'Delivered'
                      : 'Confirmed',

            orderDate:
              o.order_date || '',

            isAdvanceBooking:
              false,

            // Prevents .length crash
            statusHistory: []
          }));

        setOrders(myOrders);

      } catch (error: any) {
        console.error(error);

        alert(
          error.message ||
          'Failed to load orders'
        );

      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, []);
  if (isLoading) {
    return (
      <div className="p-10 text-center text-sm text-stone-500">
        Loading orders...
      </div>
    );
  }
  const statuses: { id: string; label: string }[] = [
    { id: 'all', label: 'All Orders' },
    { id: 'Confirmed', label: 'Confirmed' },
    { id: 'Preparing', label: 'Preparing' },
    { id: 'Dispatched', label: 'In Transit' },
    { id: 'Delivered', label: 'Delivered' },
  ];

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      (order.orderNumber || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||

      (order.cropName || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||

      (order.farmerName || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (activeTab === 'all') return true;
    return order.status === activeTab;
  });

  const getStatusStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'Confirmed': return 0;
      case 'Preparing': return 1;
      case 'Dispatched': return 2;
      case 'Delivered': return 3;
      default: return 0;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Fulfillment & Logistics
            </span>
            <span className="text-xs text-stone-500 font-medium">Live Order Tracking</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Track confirmed farmer supplies from farm-gate harvest through dispatch and warehouse delivery
          </p>
        </div>

        <button
          onClick={() => navigateToBuyer('marketplace')}
          className="px-4 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto"
        >
          <span>Procure More Crops</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#E8E2D5] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #ORD..., crop, farmer..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          {statuses.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeTab === tab.id
                ? 'bg-[#1B4D3E] text-white shadow-2xs'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
            <PackageCheck className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-800">No orders found</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              When you accept a farmer offer or place a direct marketplace order, it will appear here.
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const stepIndex = getStatusStepIndex(order.status);
            const steps: OrderStatus[] = ['Confirmed', 'Preparing', 'Dispatched', 'Delivered'];

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs hover:border-[#1B4D3E]/30 transition-all space-y-5"
              >
                {/* Top Bar: Order ID, Crop, Farmer Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-extrabold text-[#1B4D3E] bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                        #{order.orderNumber}
                      </span>
                      <span className="text-xs text-stone-400">
                        Ordered on {order.orderDate}
                      </span>
                      {order.isAdvanceBooking && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          Advance Harvest
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#1C2A24]">
                      {order.cropName} <span className="text-xs font-normal text-stone-500">({order.variety})</span>
                    </h3>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs text-stone-500 block font-medium">Total Consignment Value</span>
                    <span className="text-xl font-black text-[#1B4D3E]">
                      ₹{order.totalAmount.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-stone-400 block">
                      {order.quantity.toLocaleString()} kg @ ₹{order.unitPrice}/kg
                    </span>
                  </div>
                </div>

                {/* 4-Step Tracker: Confirmed -> Preparing -> Dispatched -> Delivered */}
                <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                  <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-4">
                    Supply Chain Lifecycle Tracker
                  </p>

                  <div className="relative flex items-center justify-between">
                    {/* Connecting Bar */}
                    <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-stone-200 -z-0">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-500"
                        style={{ width: `${(stepIndex / (steps.length - 1)) * 100}%` }}
                      />
                    </div>

                    {steps.map((st, idx) => {
                      const isCompleted = idx <= stepIndex;
                      const isCurrent = idx === stepIndex;

                      return (
                        <div key={st} className="flex flex-col items-center relative z-10">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${isCompleted
                              ? 'bg-emerald-600 text-white shadow-xs ring-4 ring-[#FAF8F5]'
                              : 'bg-stone-200 text-stone-500 ring-4 ring-[#FAF8F5]'
                              }`}
                          >
                            {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                          </div>
                          <span
                            className={`text-[11px] mt-2 font-bold whitespace-nowrap ${isCurrent
                              ? 'text-emerald-800 font-extrabold'
                              : isCompleted
                                ? 'text-stone-700'
                                : 'text-stone-400'
                              }`}
                          >
                            {st}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Details Footer: Farmer contact & delivery address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 space-y-1">
                    <span className="font-bold text-stone-800 block">Supplying Farmer:</span>
                    <p className="text-stone-600 font-semibold">{order.farmerName} • {order.farmerContact}</p>
                    <p className="text-stone-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" />
                      <span>{order.farmLocation}</span>
                    </p>
                  </div>

                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 space-y-1">
                    <span className="font-bold text-stone-800 block">Warehouse Drop Address:</span>
                    <p className="text-stone-600 leading-snug">{order.deliveryAddress}</p>
                    <p className="text-stone-500 text-[11px]">
                      Est. Arrival: <strong className="text-stone-700">{order.estimatedDeliveryDate}</strong>
                    </p>
                  </div>
                </div>

                {/* Recent Status Update Note */}
                {(order.statusHistory || []).length > 0 && (
                  <div className="text-[11px] text-stone-500 flex items-center gap-1.5 pt-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>
                      Latest update ({order.statusHistory[order.statusHistory.length - 1].timestamp}): {order.statusHistory[order.statusHistory.length - 1].note}
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
