import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BuyerRequirement } from '../../types';
import {
  Tractor,
  ClipboardList,
  Handshake,
  Boxes,
  PackageCheck,
  ArrowRight,
  ShoppingBag,
  CheckCircle2,
  MapPin,
  Calendar,
  PlusCircle,
  Sparkles,
  ChevronRight,
  TrendingUp,
  X,
  AlertCircle
} from 'lucide-react';

export const FarmerDashboardScreen: React.FC = () => {
  const {
    user,
    requirements,
    offers,
    products,
    orders,
    navigateToFarmer,
    switchRole,
    submitFarmerOffer,
    getFarmerStock
  } = useApp();

  const currentFarmerId = localStorage.getItem('farmer_id') || '';

  const myProducts = products.filter(
    (product) => product.farmerId === currentFarmerId
  );

  // Modal for submitting offer
  const [selectedReqForOffer, setSelectedReqForOffer] = useState<BuyerRequirement | null>(null);
  const [offeredQty, setOfferedQty] = useState<number>(500);
  const [offeredPrice, setOfferedPrice] = useState<number>(23);
  const [deliveryDate, setDeliveryDate] = useState<string>('2026-10-14');
  const [offerNotes, setOfferNotes] = useState<string>('Freshly harvested from farm, graded in standard crates.');

  // Freeze background page scrolling when popup opens
  useEffect(() => {
    if (selectedReqForOffer) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [selectedReqForOffer]);

  const activeReqs = requirements.filter((r) => r.remainingQuantity > 0 && r.status !== 'Closed');
  const myOffers = offers.filter((o) => o.farmerId === user.id);
  const activeOrders = orders.filter((o) => o.status !== 'Delivered');

  const farmerStock = selectedReqForOffer ? getFarmerStock(selectedReqForOffer.cropName) : {
    cropName: '',
    totalStock: 1300,
    availableQuantity: 1300,
    reservedQuantity: 0,
  };

  const isExceedingStock = selectedReqForOffer ? (offeredQty || 0) > farmerStock.availableQuantity : false;
  const isExceedingRequirement = selectedReqForOffer ? (offeredQty || 0) > selectedReqForOffer.remainingQuantity : false;
  const isInvalidQty = !offeredQty || offeredQty <= 0 || isExceedingStock || isExceedingRequirement;
  const balanceAvailable = farmerStock.availableQuantity - (offeredQty || 0);

  const handleOpenOfferModal = (req: BuyerRequirement) => {
    const stock = getFarmerStock(req.cropName);
    setSelectedReqForOffer(req);
    setOfferedQty(Math.min(500, req.remainingQuantity, stock.availableQuantity));
    setOfferedPrice(req.targetPricePerKg);
  };

  const handleSendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReqForOffer || isInvalidQty) return;

    const offerId = submitFarmerOffer({
      requirementId: selectedReqForOffer.id,
      offeredQuantity: offeredQty,
      offeredPricePerKg: offeredPrice,
      availableDeliveryDate: deliveryDate,
      qualityGrade: selectedReqForOffer.qualityGrade,
      notes: offerNotes,
    });

    if (offerId) {
      setSelectedReqForOffer(null);
      navigateToFarmer('my_offers');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-[#2D5A27] via-[#245D4C] to-[#1B4D3E] rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-lime-300 bg-white/10 px-2.5 py-0.5 rounded-full backdrop-blur-xs flex items-center gap-1.5">
                <Tractor className="w-3.5 h-3.5" />
                Farmer Mode Active
              </span>
              <span className="text-xs text-lime-100 font-medium">Verified Kisan Farm Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {user.farmDetails?.farmName || `${user.fullName} Farm Portal`}
            </h1>
            <p className="text-lime-100/90 text-xs sm:text-sm mt-1 flex items-center gap-1.5 font-medium">
              <MapPin className="w-4 h-4 text-lime-300" />
              <span>
                {user.farmDetails?.village || user.city}, {user.farmDetails?.district || user.state} • {user.farmDetails?.landSizeAcres || 12} Acres
              </span>
            </p>
          </div>

          {/* Quick Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => switchRole('buyer')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#1B4D3E] hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-700" />
              <span>Switch to Buyer Mode</span>
            </button>
            <button
              onClick={() => navigateToFarmer('buyer_requirements')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold border border-emerald-600/50 transition-all shadow-sm"
            >
              <ClipboardList className="w-4 h-4 text-emerald-300" />
              <span>Browse Buyer Demands</span>
            </button>
            <button
              onClick={() => navigateToFarmer('my_products')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lime-900/60 hover:bg-lime-900 text-lime-200 border border-lime-700/50 text-xs font-bold transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navigateToFarmer('buyer_requirements')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#2D5A27]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Buyer Demands</span>
            <div className="w-9 h-9 rounded-xl bg-lime-50 text-lime-800 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{activeReqs.length}</span>
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <span>Submit offers</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 text-[11px] text-stone-500 font-medium">
            Open for partial or full quantities
          </div>
        </div>

        <div
          onClick={() => navigateToFarmer('my_offers')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#2D5A27]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">My Offers</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Handshake className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{offers.length}</span>
            <span className="text-xs font-semibold text-emerald-700">
              {offers.filter(o => o.status === 'Accepted').length} Accepted
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 text-[11px] text-stone-500 font-medium flex justify-between">
            <span>Pending: {offers.filter(o => o.status === 'Pending').length}</span>
            <span className="text-emerald-700 font-bold">Track Offers →</span>
          </div>
        </div>

        <div
          onClick={() => navigateToFarmer('my_products')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#2D5A27]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">My Listed Crops</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{myProducts.length}</span>
            <span className="text-xs font-semibold text-amber-700">In Marketplace</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 text-[11px] text-stone-500 font-medium flex justify-between">
            <span>Ready for direct orders</span>
            <span className="text-emerald-700 font-bold">Manage Inventory →</span>
          </div>
        </div>

        <div
          onClick={() => navigateToFarmer('orders')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#2D5A27]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Active Orders</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center group-hover:scale-105 transition-transform">
              <PackageCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{activeOrders.length}</span>
            <span className="text-xs font-semibold text-blue-700">Dispatch / Deliver</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 text-[11px] text-stone-500 font-medium flex justify-between">
            <span>Pending Payouts: ₹{(orders.reduce((acc, o) => acc + o.totalAmount, 0)).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Buyer Requirements & Right My Products / Active Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column (2 Cols): Urgent Buyer Demands */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1C2A24]">Active Buyer Demands (Partial Supply Welcome)</h2>
              <p className="text-xs text-stone-500 mt-0.5">Submit an offer for the remaining quantity or any partial portion you can supply</p>
            </div>
            <button
              onClick={() => navigateToFarmer('buyer_requirements')}
              className="text-xs font-bold text-[#2D5A27] hover:underline flex items-center gap-1"
            >
              <span>View All ({activeReqs.length})</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3.5">
            {activeReqs.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl border border-[#E8E2D5] p-5 shadow-xs hover:border-[#2D5A27]/40 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-stone-400">#{req.id}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {req.qualityGrade}
                      </span>
                      {req.isAdvanceBooking && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          Advance Contract
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-base text-[#1C2A24]">
                      {req.cropName} <span className="text-xs font-normal text-stone-500">({req.variety})</span>
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Buyer: <strong className="text-stone-800">{req.buyerName}</strong> • Delivery: {req.deliveryLocation}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Target Rate</span>
                    <span className="text-lg font-black text-emerald-800">₹{req.targetPricePerKg} / {req.unit}</span>
                  </div>
                </div>

                {/* Quantities breakdown */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] mb-3 text-center text-xs">
                  <div>
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">Total Required</span>
                    <span className="font-extrabold text-stone-900">{req.requiredQuantity} {req.unit}</span>
                  </div>
                  <div>
                    <span className="text-emerald-700 block text-[10px] uppercase font-bold">Booked</span>
                    <span className="font-extrabold text-emerald-700">{req.bookedQuantity} {req.unit}</span>
                  </div>
                  <div className="bg-amber-100/70 p-1.5 rounded-xl border border-amber-200">
                    <span className="text-amber-900 block text-[10px] uppercase font-bold">Remaining to Supply</span>
                    <span className="font-extrabold text-amber-950">{req.remainingQuantity} {req.unit}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-stone-500 font-medium">
                    You can offer any amount up to <strong>{req.remainingQuantity} {req.unit}</strong>
                  </span>

                  <button
                    onClick={() => handleOpenOfferModal(req)}
                    className="px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                  >
                    <span>Submit Offer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Quick Farm Products & Active Orders */}
        <div className="space-y-6">
          {/* Quick Add Product Card */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base text-[#1C2A24]">Listed Produce</h3>
              <button
                onClick={() => navigateToFarmer('my_products')}
                className="text-xs font-bold text-[#2D5A27] hover:underline"
              >
                Manage ({myProducts.length})
              </button>
            </div>

            <div className="space-y-3">
              {myProducts.slice(0, 3).map((prod) => (
                <div
                  key={prod.id}
                  className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-[#1C2A24] truncate">{prod.name}</h4>
                      <p className="text-[11px] text-stone-500">Stock: {prod.availableQuantity} kg</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-800 shrink-0">
                    ₹{prod.pricePerKg}/kg
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigateToFarmer('my_products')}
              className="w-full mt-3.5 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4 text-emerald-700" />
              <span>Add Produce Listing</span>
            </button>
          </div>

          {/* Orders Tracker Card */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base text-[#1C2A24]">Orders in Progress</h3>
              <button
                onClick={() => navigateToFarmer('orders')}
                className="text-xs font-bold text-[#2D5A27] hover:underline"
              >
                All Orders ({orders.length})
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {activeOrders.slice(0, 2).map((order) => (
                <div
                  key={order.id}
                  className="p-3.5 rounded-2xl bg-stone-50 border border-stone-100 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1C2A24]">#{order.orderNumber}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      {order.status}
                    </span>
                  </div>
                  <p className="text-stone-600 font-medium">
                    {order.quantity} kg {order.cropName} • ₹{order.totalAmount.toLocaleString()}
                  </p>
                  <p className="text-stone-400 text-[11px]">
                    Buyer: {order.buyerName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Offer Modal (Standard Lightbox Popup) */}
      {selectedReqForOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-hidden"
          onClick={() => setSelectedReqForOffer(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#E8E2D5] shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col relative animate-in fade-in zoom-in-95 my-auto overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header with clearly visible X button that stays pinned when scrolling */}
            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-6 sm:px-8 pt-5 pb-3.5 border-b border-stone-100 flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    Submit Farmer Supply Offer
                  </span>
                  <span className="text-xs text-stone-400">#{selectedReqForOffer.id}</span>
                </div>
                <h3 className="text-xl font-extrabold text-[#1C2A24] truncate">
                  Supply {selectedReqForOffer.cropName}
                </h3>
                <p className="text-xs text-stone-500 truncate">
                  Buyer: <strong>{selectedReqForOffer.buyerName}</strong> • Delivery: {selectedReqForOffer.deliveryLocation}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReqForOffer(null)}
                aria-label="Close"
                className="p-2 -mr-1.5 -mt-1 rounded-full text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 transition-colors shrink-0 shadow-2xs border border-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Modal Content */}
            <div className="overflow-y-auto overscroll-contain p-6 sm:p-8 pt-4 space-y-4">
              {/* Buyer Requirement vs Farmer Stock Overview */}
              <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                <div>
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Buyer Requirement</span>
                  <span className="text-sm font-extrabold text-stone-900 block">
                    Required Quantity: {selectedReqForOffer.requiredQuantity} {selectedReqForOffer.unit}
                  </span>
                  <span className="text-[11px] text-amber-800 font-semibold block mt-0.5">
                    Remaining to Fulfill: {selectedReqForOffer.remainingQuantity} {selectedReqForOffer.unit}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">My Available Quantity</span>
                  <span className="text-sm font-extrabold text-emerald-800 block">
                    {farmerStock.availableQuantity.toLocaleString()} kg
                  </span>
                  {farmerStock.reservedQuantity > 0 && (
                    <span className="text-[11px] text-stone-500 font-medium block mt-0.5">
                      ({farmerStock.reservedQuantity.toLocaleString()} kg currently reserved)
                    </span>
                  )}
                </div>
              </div>

              <form onSubmit={handleSendOffer} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Quantity I Can Supply (kg) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={10}
                      value={offeredQty}
                      onChange={(e) => setOfferedQty(Number(e.target.value))}
                      required
                      placeholder="Enter supply quantity (e.g. 500)"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold bg-[#FAF8F5] focus:outline-none transition-colors ${isExceedingStock || isExceedingRequirement
                        ? 'border-rose-400 text-rose-900 focus:ring-2 focus:ring-rose-200'
                        : 'border-stone-200 text-stone-800 focus:ring-2 focus:ring-[#2D5A27]/20 focus:border-[#2D5A27]'
                        }`}
                    />

                    {/* Validation Messages */}
                    {isExceedingStock && (
                      <p className="text-xs font-bold text-rose-600 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>You only have {farmerStock.availableQuantity} kg available.</span>
                      </p>
                    )}
                    {isExceedingRequirement && !isExceedingStock && (
                      <p className="text-xs font-bold text-rose-600 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Buyer only requires {selectedReqForOffer.remainingQuantity} kg more.</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Offered Rate (₹/kg) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        step={0.5}
                        min={1}
                        value={offeredPrice}
                        onChange={(e) => setOfferedPrice(Number(e.target.value))}
                        required
                        className="w-full pl-7 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-bold text-stone-800 bg-[#FAF8F5]"
                      />
                    </div>
                  </div>
                </div>

                {/* Small stock summary near the quantity field */}
                <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-medium text-stone-600">
                    <span>Available Stock:</span>
                    <span className="font-bold text-stone-900">{farmerStock.availableQuantity} kg</span>
                  </div>
                  <div className="flex items-center justify-between font-medium text-stone-600">
                    <span>Offering:</span>
                    <span className="font-bold text-emerald-800">{offeredQty || 0} kg</span>
                  </div>
                  <div className="flex items-center justify-between font-bold pt-1 border-t border-stone-200/80 text-stone-800">
                    <span>Balance Available:</span>
                    <span className={`font-black ${balanceAvailable < 0 ? 'text-rose-600' : 'text-[#2D5A27]'}`}>
                      {balanceAvailable} kg
                    </span>
                  </div>
                  <div className="pt-1 border-t border-stone-200/50 text-[11px] text-stone-600 space-y-0.5">
                    <div className="flex items-center justify-between font-bold">
                      <span>Available After This Offer:</span>
                      <span className={balanceAvailable < 0 ? 'text-rose-600' : 'text-emerald-800'}>
                        {balanceAvailable} kg
                      </span>
                    </div>
                    <div className="text-[10px] text-stone-400 font-mono">
                      Calculation: {farmerStock.availableQuantity} kg - {offeredQty || 0} kg = {balanceAvailable} kg
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Ready Delivery Date
                  </label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Quality Notes & Packaging
                  </label>
                  <textarea
                    rows={2}
                    value={offerNotes}
                    onChange={(e) => setOfferNotes(e.target.value)}
                    placeholder="e.g. Graded Grade A, 20kg crates, can transport to buyer warehouse"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                  />
                </div>

                {/* Total Calculation */}
                <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-stone-500 block">Total Offer Value:</span>
                    <span className="text-xs font-bold text-stone-800">{offeredQty} kg × ₹{offeredPrice}/kg</span>
                  </div>
                  <span className="text-xl font-black text-[#2D5A27]">
                    ₹{((offeredQty || 0) * (offeredPrice || 0)).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReqForOffer(null)}
                    className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isInvalidQty}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 ${isInvalidQty
                      ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                      : 'bg-[#2D5A27] hover:bg-[#23471E] text-white shadow-xs'
                      }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Send Offer to Buyer</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
