import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  PlusCircle, 
  CalendarClock, 
  Store, 
  ClipboardList, 
  PackageCheck, 
  ArrowRight, 
  TrendingUp, 
  Truck, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Building2,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Scale,
  Tractor
} from 'lucide-react';

export const BuyerDashboardScreen: React.FC = () => {
  const { 
    user, 
    requirements, 
    offers, 
    orders, 
    navigateToBuyer, 
    acceptOffer 
  } = useApp();

  // Computations
  const activeReqs = requirements.filter((r) => r.status !== 'Closed');
  const totalRequiredKg = requirements.reduce((acc, r) => acc + r.requiredQuantity, 0);
  const totalBookedKg = requirements.reduce((acc, r) => acc + r.bookedQuantity, 0);
  const totalRemainingKg = requirements.reduce((acc, r) => acc + r.remainingQuantity, 0);

  const pendingOffers = offers.filter((o) => o.status === 'Pending');
  const activeOrders = orders.filter((o) => o.status !== 'Delivered');

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#1B4D3E] via-[#245D4C] to-[#153E32] rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -right-10 -bottom-10 w-60 h-60 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
        <div className="absolute right-32 -top-10 w-40 h-40 rounded-full bg-emerald-300/10 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                Buyer Workspace
              </span>
              <span className="flex items-center gap-1 text-xs text-emerald-100 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Verified B2B Procurement
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user.fullName}
            </h1>
            <p className="text-emerald-100/90 text-xs sm:text-sm mt-1 flex items-center gap-1.5 font-medium">
              <Building2 className="w-4 h-4 text-emerald-300" />
              <span>{user.businessName} • {user.city}, {user.state}</span>
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigateToBuyer('bulk_order')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#1B4D3E] hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm"
            >
              <PlusCircle className="w-4 h-4 text-[#1B4D3E]" />
              <span>Post Bulk Requirement</span>
            </button>
            <button
              onClick={() => navigateToBuyer('advance_booking')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800/80 hover:bg-emerald-800 text-white border border-emerald-600/50 text-xs font-bold transition-all shadow-sm"
            >
              <CalendarClock className="w-4 h-4 text-amber-300" />
              <span>Advance Booking</span>
            </button>
            <button
              onClick={() => navigateToBuyer('marketplace')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-900 text-emerald-100 border border-emerald-700/50 text-xs font-bold transition-all"
            >
              <Store className="w-4 h-4 text-emerald-300" />
              <span>Marketplace</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div 
          onClick={() => navigateToBuyer('my_requirements')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#1B4D3E]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Active Requirements</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{activeReqs.length}</span>
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <span>View list</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-medium">
            <span>Required: {totalRequiredKg.toLocaleString()} kg</span>
            <span className="text-amber-700 font-semibold">{totalRemainingKg.toLocaleString()} kg remaining</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div 
          onClick={() => navigateToBuyer('my_requirements')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#1B4D3E]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Booked Fulfillment</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{totalBookedKg.toLocaleString()} <span className="text-xs font-normal text-stone-500">kg</span></span>
            <span className="text-xs font-semibold text-blue-700">
              {totalRequiredKg > 0 ? Math.round((totalBookedKg / totalRequiredKg) * 100) : 0}% locked
            </span>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-[#1B4D3E] h-full rounded-full transition-all duration-500" 
              style={{ width: `${totalRequiredKg > 0 ? Math.min(100, Math.round((totalBookedKg / totalRequiredKg) * 100)) : 0}%` }}
            />
          </div>
        </div>

        {/* Metric 3 */}
        <div 
          onClick={() => navigateToBuyer('my_orders')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#1B4D3E]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Active Orders</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{activeOrders.length}</span>
            <span className="text-xs font-semibold text-amber-700 flex items-center gap-1">
              <span>Track orders</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-medium">
            <span>Preparing: {orders.filter(o => o.status === 'Preparing').length}</span>
            <span className="text-blue-700 font-semibold">In Transit: {orders.filter(o => o.status === 'Dispatched').length}</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div 
          onClick={() => navigateToBuyer('my_requirements', 'REQ-1042')}
          className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs hover:border-[#1B4D3E]/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Pending Offers</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#1C2A24]">{pendingOffers.length}</span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Review Now
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-medium">
            <span>From 3 verified farmers</span>
            <span className="text-emerald-700 font-bold">Action Needed</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Active Requirements & Right Live Offers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols): Active Requirements with Booked/Remaining breakdown */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1C2A24]">Active Buyer Requirements</h2>
              <p className="text-xs text-stone-500 mt-0.5">Track Required, Booked, and Remaining Quantity per crop</p>
            </div>
            <button
              onClick={() => navigateToBuyer('my_requirements')}
              className="text-xs font-bold text-[#1B4D3E] hover:underline flex items-center gap-1"
            >
              <span>View All ({requirements.length})</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3.5">
            {requirements.map((req) => {
              const bookedPercent = Math.min(100, Math.round((req.bookedQuantity / req.requiredQuantity) * 100));
              const isTomatoes = req.id === 'REQ-1042';

              return (
                <div
                  key={req.id}
                  className={`bg-white rounded-2xl border p-5 transition-all ${
                    isTomatoes 
                      ? 'border-emerald-300 shadow-sm ring-1 ring-emerald-600/10' 
                      : 'border-[#E8E2D5] shadow-xs hover:border-[#1B4D3E]/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3.5">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-stone-400">#{req.id}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          req.status === 'Fulfilled' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : req.status === 'Partially Fulfilled'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {req.status}
                        </span>
                        {req.isAdvanceBooking && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 flex items-center gap-1">
                            <CalendarClock className="w-3 h-3" />
                            Advance Booking
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-[#1C2A24] leading-snug">
                        {req.cropName} <span className="text-xs font-normal text-stone-500">({req.variety})</span>
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                        <span>Target: ₹{req.targetPricePerKg}/kg</span>
                        <span>•</span>
                        <span>Delivery: {req.deliveryLocation}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigateToBuyer('requirement_offers', req.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                      >
                        <span>View Offers ({req.offersCount})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quantity Breakdown Card */}
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EFE9DC] mb-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="border-r border-stone-200 pr-2">
                        <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Required</span>
                        <span className="text-sm font-extrabold text-stone-900">{req.requiredQuantity} {req.unit}</span>
                      </div>
                      <div className="border-r border-stone-200 px-2">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Booked</span>
                        <span className="text-sm font-extrabold text-emerald-700">{req.bookedQuantity} {req.unit}</span>
                      </div>
                      <div className="pl-2">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Remaining</span>
                        <span className="text-sm font-extrabold text-amber-800">{req.remainingQuantity} {req.unit}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-stone-200/80 rounded-full h-2 mt-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          req.remainingQuantity === 0 ? 'bg-emerald-600' : 'bg-[#1B4D3E]'
                        }`}
                        style={{ width: `${bookedPercent}%` }}
                      />
                    </div>
                  </div>

                  {isTomatoes && req.remainingQuantity > 0 && (
                    <div className="flex items-center justify-between text-xs text-emerald-900 bg-emerald-50/80 border border-emerald-200/80 rounded-xl px-3 py-2">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        2 farmers offered 100 kg each to fulfill your remaining 200 kg!
                      </span>
                      <button
                        onClick={() => navigateToBuyer('requirement_offers', req.id)}
                        className="font-bold underline text-emerald-800 hover:text-emerald-950"
                      >
                        Accept Offers
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (1 Col): Pending Farmer Offers & Market Ticker */}
        <div className="space-y-6">
          {/* Recent Farmer Offers Box */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-[#1C2A24]">Farmer Offers for Review</h3>
                <p className="text-xs text-stone-500">Partial & batch fulfillment proposals</p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                {pendingOffers.length} New
              </span>
            </div>

            <div className="space-y-3">
              {pendingOffers.length === 0 ? (
                <div className="p-6 text-center text-stone-400 text-xs">
                  All received offers have been reviewed.
                </div>
              ) : (
                pendingOffers.slice(0, 3).map((offer) => (
                  <div
                    key={offer.id}
                    className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DC] hover:border-emerald-300 transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-[#1C2A24]">{offer.farmerName}</span>
                          <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded font-semibold">
                            ★ {offer.farmerRating}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500">{offer.farmLocation}</p>
                      </div>
                      <span className="text-xs font-extrabold text-[#1B4D3E]">
                        ₹{offer.offeredPricePerKg}/kg
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded-xl border border-stone-100">
                      <span className="text-stone-600 font-medium">Offered for {offer.cropName}:</span>
                      <span className="font-bold text-stone-900">{offer.offeredQuantity} kg</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => acceptOffer(offer.id)}
                        className="flex-1 py-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all text-center shadow-2xs"
                      >
                        Accept Offer
                      </button>
                      <button
                        onClick={() => navigateToBuyer('requirement_offers', offer.requirementId)}
                        className="px-2.5 py-1.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-100 text-xs font-semibold transition-all"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100 text-center">
              <button
                onClick={() => navigateToBuyer('my_requirements', 'REQ-1042')}
                className="text-xs font-bold text-[#1B4D3E] hover:underline"
              >
                View All Requirement Offers →
              </button>
            </div>
          </div>

          {/* Live Farm Commodities Price Pulse */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-5">
            <div className="flex items-center gap-2 mb-3 text-[#1C2A24]">
              <TrendingUp className="w-4 h-4 text-emerald-700" />
              <h3 className="font-bold text-sm">Farm Gate Market Ticker</h3>
            </div>
            <div className="divide-y divide-stone-100 text-xs">
              <div className="py-2 flex items-center justify-between">
                <div>
                  <span className="font-bold text-stone-800">Red Onion (Nashik)</span>
                  <span className="text-[10px] text-stone-500 block">Grade A Export</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-stone-900">₹26 - ₹28 / kg</span>
                  <span className="text-[10px] text-emerald-700 block font-semibold">+4.2% demand</span>
                </div>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <span className="font-bold text-stone-800">Desi Tomato (Pune/Kolar)</span>
                  <span className="text-[10px] text-stone-500 block">Table Hybrid</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-stone-900">₹22 - ₹25 / kg</span>
                  <span className="text-[10px] text-stone-500 block">Stable supply</span>
                </div>
              </div>
              <div className="py-2 flex items-center justify-between">
                <div>
                  <span className="font-bold text-stone-800">Sharbati Wheat (Sehore)</span>
                  <span className="text-[10px] text-stone-500 block">Chandausi Bold</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-stone-900">₹35 - ₹37 / kg</span>
                  <span className="text-[10px] text-purple-700 block font-semibold">Advance contracts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Become a Farmer Prompt if not registered */}
          {!user.isFarmerRegistered && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-100/70 to-lime-100/70 border border-emerald-300 shadow-xs">
              <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm mb-1">
                <Tractor className="w-4 h-4 text-[#2D5A27]" />
                <span>Do You Also Farm?</span>
              </div>
              <p className="text-xs text-emerald-900/80 mb-3 leading-relaxed">
                You can activate Farmer Mode on this very account without creating another login.
              </p>
              <button
                onClick={() => navigateToBuyer('become_a_farmer')}
                className="w-full py-2 bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
              >
                Register as Farmer
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
