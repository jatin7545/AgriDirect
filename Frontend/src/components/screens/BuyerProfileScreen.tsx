import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Tractor, 
  ArrowRight, 
  CheckCircle2, 
  Edit3, 
  Save, 
  X,
  Package,
  Scale,
  Award
} from 'lucide-react';

export const BuyerProfileScreen: React.FC = () => {
  const { 
    user, 
    updateBuyerProfile, 
    navigateToBuyer, 
    switchRole,
    requirements, 
    orders 
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [businessName, setBusinessName] = useState(user.businessName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [gstNumber, setGstNumber] = useState(user.gstNumber || '');
  const [deliveryAddress, setDeliveryAddress] = useState(user.deliveryAddress);
  const [city, setCity] = useState(user.city);
  const [state, setState] = useState(user.state);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateBuyerProfile({
      fullName,
      businessName,
      email,
      phone,
      gstNumber,
      deliveryAddress,
      city,
      state
    });
    setIsEditing(false);
  };

  const totalProcuredKg = orders.reduce((acc, o) => acc + o.quantity, 0);
  const totalSpend = orders.reduce((acc, o) => acc + o.totalAmount, 0);

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            Buyer Account
          </span>
          <span className="text-xs text-stone-500 font-medium">Business Identity & Settings</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
          Buyer Profile & Settings
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          Manage your trade profile, warehouse delivery addresses, and dual-mode farming privileges
        </p>
      </div>

      {/* Become a Farmer / Switch Mode Prominent Callout */}
      {!user.isFarmerRegistered ? (
        <div className="bg-gradient-to-r from-[#1B4D3E] via-[#245D4C] to-[#2D5A27] rounded-3xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 text-emerald-200 text-xs font-bold">
                <Tractor className="w-3.5 h-3.5" />
                <span>Dual-Role Account Feature</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Grow & Supply Agricultural Produce?
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                You do not need a separate account to sell crops. Register your farm lands to activate <strong>Farmer Mode</strong> right on this same account. Seamlessly switch between Buyer and Farmer anytime!
              </p>
            </div>

            <button
              onClick={() => navigateToBuyer('become_a_farmer')}
              className="px-5 py-3 rounded-2xl bg-white text-[#1B4D3E] hover:bg-emerald-50 text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-2 shrink-0 self-start md:self-center"
            >
              <span>Become a Farmer → Register Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-emerald-50 via-lime-50 to-emerald-50 rounded-3xl p-6 border border-emerald-300 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              <h3 className="text-sm font-extrabold text-emerald-950">
                Farmer Mode is Active on This Account
              </h3>
            </div>
            <p className="text-xs text-emerald-800">
              Farm: <strong>{user.farmDetails?.farmName}</strong> ({user.farmDetails?.landSizeAcres} Acres, {user.farmDetails?.district})
            </p>
          </div>

          <button
            onClick={() => switchRole('farmer')}
            className="px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 shrink-0"
          >
            <Tractor className="w-4 h-4" />
            <span>Switch to Farmer Mode</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Profile Details Card */}
      <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-6 sm:p-8">
        <div className="flex items-center justify-between pb-5 border-b border-stone-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#1B4D3E]/10 border border-[#1B4D3E]/20 flex items-center justify-center text-[#1B4D3E] font-black text-base">
              {user.fullName.split(' ').map((n) => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#1C2A24]">{user.fullName}</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Buyer
                </span>
              </div>
              <p className="text-xs text-stone-500 font-medium mt-0.5">
                {user.businessName} • Member since {user.memberSince}
              </p>
            </div>
          </div>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Details</span>
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="pt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Contact Person Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">GSTIN / Trade Registration</label>
                <input
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Primary Warehouse & Delivery Address</label>
              <textarea
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#1B4D3E] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
              <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">Business Name</span>
              <p className="font-extrabold text-stone-800 mt-1">{user.businessName}</p>
              <p className="text-stone-500 text-[11px] mt-0.5">{user.tradeType}</p>
            </div>

            <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
              <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">Contact Number</span>
              <p className="font-extrabold text-stone-800 mt-1">{user.phone}</p>
              <p className="text-stone-500 text-[11px] mt-0.5">{user.email}</p>
            </div>

            <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
              <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">GST Identification</span>
              <p className="font-extrabold text-stone-800 mt-1">{user.gstNumber || '27AABCU9603R1ZN'}</p>
              <p className="text-emerald-700 font-semibold text-[11px] mt-0.5">Verified Tax Entity</p>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
              <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">Warehouse Drop & Billing Address</span>
              <p className="font-semibold text-stone-800 mt-1">{user.deliveryAddress}</p>
              <p className="text-stone-500 text-[11px] mt-0.5">City: {user.city}, State: {user.state} (Pincode: {user.pincode})</p>
            </div>
          </div>
        )}
      </div>

      {/* Procurement Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Scale className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Volume Procured</span>
          </div>
          <span className="text-2xl font-black text-[#1C2A24]">{totalProcuredKg.toLocaleString()} <span className="text-xs font-normal text-stone-500">kg</span></span>
          <p className="text-[11px] text-stone-400 mt-1">Across all confirmed farmer orders</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Transacted</span>
          </div>
          <span className="text-2xl font-black text-[#1B4D3E]">₹{totalSpend.toLocaleString()}</span>
          <p className="text-[11px] text-stone-400 mt-1">Directly paid to supplying farmers</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Platform Rating</span>
          </div>
          <span className="text-2xl font-black text-amber-600">4.9 / 5.0</span>
          <p className="text-[11px] text-stone-400 mt-1">100% on-time payment release record</p>
        </div>
      </div>
    </div>
  );
};
