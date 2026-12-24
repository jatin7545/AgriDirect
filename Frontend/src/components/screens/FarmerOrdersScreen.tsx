import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getOrders, updateOrderStatus } from '../../api';
import { Order, OrderStatus } from '../../types';
import {
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ArrowRight,
  Building2,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const FarmerOrdersScreen: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const farmerId = Number(localStorage.getItem('farmer_id'));

        const data = await getOrders();

        const farmerOrders = data
          .filter((o: any) => Number(o.farmer_id) === farmerId)
          .map((o: any) => ({
            id: String(o.order_id),
            orderNumber: o.order_number,
            buyerName: o.buyer_name || 'Buyer',
            productName: o.product_name || 'Product',
            quantity: Number(o.quantity),
            pricePerKg: Number(o.unit_price),
            totalAmount: Number(o.total_amount),
            deliveryLocation: o.delivery_location,
            deliveryDate: o.delivery_date || '',
            status:
              o.status === 'CONFIRMED'
                ? 'Confirmed'
                : o.status === 'PREPARING'
                  ? 'Preparing'
                  : o.status === 'DISPATCHED'
                    ? 'Dispatched'
                    : o.status === 'DELIVERED'
                      ? 'Delivered'
                      : o.status,
            orderDate: o.order_date || ''
          }));

        setOrders(farmerOrders);

      } catch (error: any) {
        console.error(error);

        alert(
          error.message ||
          'Failed to load farmer orders'
        );

      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, []);

  const handleStatusUpdate = async (
    orderId: string,
    newStatus: string
  ) => {
    try {
      const backendStatus =
        newStatus.toUpperCase();

      const response = await updateOrderStatus(
        Number(orderId),
        backendStatus
      );

      alert(response.message);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? {
              ...order,
              status:
                backendStatus === 'CONFIRMED'
                  ? 'Confirmed'
                  : backendStatus === 'PREPARING'
                    ? 'Preparing'
                    : backendStatus === 'DISPATCHED'
                      ? 'Dispatched'
                      : backendStatus === 'DELIVERED'
                        ? 'Delivered'
                        : backendStatus
            }
            : order
        )
      );

    } catch (error: any) {
      alert(
        error.message ||
        'Failed to update order status'
      );
    }
  };
  if (isLoading) {
    return (
      <div className="p-10 text-center text-sm text-stone-500">
        Loading orders...
      </div>
    );
  }



  const statuses = [
    { id: 'all', label: 'All Orders' },
    { id: 'Confirmed', label: 'Confirmed' },
    { id: 'Preparing', label: 'Preparing Harvest' },
    { id: 'Dispatched', label: 'Dispatched' },
    { id: 'Delivered', label: 'Delivered' },
  ];

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.buyerName.toLowerCase().includes(searchQuery.toLowerCase());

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

  const getNextStatusAction = (currentStatus: OrderStatus): { nextStatus: OrderStatus; label: string } | null => {
    switch (currentStatus) {
      case 'Confirmed':
        return { nextStatus: 'Preparing', label: 'Mark as Preparing Harvest' };
      case 'Preparing':
        return { nextStatus: 'Dispatched', label: 'Mark as Dispatched / In Transit' };
      case 'Dispatched':
        return { nextStatus: 'Delivered', label: 'Mark as Delivered to Warehouse' };
      case 'Delivered':
        return null;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            Kisan Fulfillment
          </span>
          <span className="text-xs text-stone-500 font-medium">Shipment & Payout Lifecycle</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
          Farmer Order Fulfillment
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          Prepare crop harvests, arrange transport dispatch, and confirm deliveries to release direct bank payouts
        </p>
      </div>

      {/* Filter Tabs and Search */}
      <div className="bg-white p-4 rounded-3xl border border-[#E8E2D5] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #ORD..., crop, buyer..."
            className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/20 focus:border-[#2D5A27] bg-[#FAF8F5]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          {statuses.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeTab === tab.id
                ? 'bg-[#2D5A27] text-white shadow-2xs'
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
              When buyers accept your supply offers, orders will appear here for fulfillment.
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const stepIndex = getStatusStepIndex(order.status);
            const steps: OrderStatus[] = ['Confirmed', 'Preparing', 'Dispatched', 'Delivered'];
            const nextAction = getNextStatusAction(order.status);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs hover:border-[#2D5A27]/40 transition-all space-y-5"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-extrabold text-[#2D5A27] bg-lime-50 px-2.5 py-0.5 rounded-md border border-lime-200">
                        #{order.orderNumber}
                      </span>
                      <span className="text-xs text-stone-400">
                        Received on {order.orderDate}
                      </span>
                      {order.isAdvanceBooking && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          Advance Contract
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#1C2A24]">
                      {order.cropName} <span className="text-xs font-normal text-stone-500">({order.variety})</span>
                    </h3>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Farmer Payout Value</span>
                    <span className="text-xl font-black text-[#2D5A27]">
                      ₹{order.totalAmount.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-stone-400 block">
                      {order.quantity.toLocaleString()} kg @ ₹{order.unitPrice}/kg
                    </span>
                  </div>
                </div>

                {/* 4-Step Tracker */}
                <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                  <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-4">
                    Supply Chain Lifecycle Tracker
                  </p>

                  <div className="relative flex items-center justify-between">
                    <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-stone-200 -z-0">
                      <div
                        className="h-full bg-[#2D5A27] transition-all duration-500"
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
                              ? 'bg-[#2D5A27] text-white shadow-xs ring-4 ring-[#FAF8F5]'
                              : 'bg-stone-200 text-stone-500 ring-4 ring-[#FAF8F5]'
                              }`}
                          >
                            {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                          </div>
                          <span
                            className={`text-[11px] mt-2 font-bold whitespace-nowrap ${isCurrent
                              ? 'text-[#2D5A27] font-extrabold'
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

                {/* Buyer & Delivery Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 space-y-1">
                    <span className="font-bold text-stone-800 block">Buyer Information:</span>
                    <p className="text-stone-700 font-semibold flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-stone-400" />
                      <span>{order.buyerName} ({order.buyerContact})</span>
                    </p>
                  </div>

                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 space-y-1">
                    <span className="font-bold text-stone-800 block">Dispatch Destination:</span>
                    <p className="text-stone-600 leading-snug">{order.deliveryAddress}</p>
                    <p className="text-stone-500 text-[11px]">
                      Expected Delivery: <strong className="text-stone-700">{order.estimatedDeliveryDate}</strong>
                    </p>
                  </div>
                </div>

                {/* Status Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="text-[11px] text-stone-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Current stage: <strong>{order.status}</strong></span>
                  </div>

                  {nextAction ? (
                    <button
                      onClick={() =>
                        handleStatusUpdate(
                          order.id,
                          nextAction.nextStatus
                        )
                      }
                      className="px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
                    >
                      <span>{nextAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-3.5 py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Order Delivered & Paid</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
