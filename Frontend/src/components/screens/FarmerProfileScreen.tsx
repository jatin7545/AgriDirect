import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Tractor, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  ShoppingBag, 
  ArrowRight, 
  Edit3, 
  Save, 
  X,
  Coins,
  Building,
  Scale,
  Award,
  CheckCircle2
} from 'lucide-react';

export const FarmerProfileScreen: React.FC = () => {
  const { 
    user, 
    updateFarmerProfile, 
    switchRole, 
    orders, 
    offers 
  } = useApp();

  const farm = user.farmDetails || {
    farmName: 'Vikram Kisan Natural Farms',
    farmerName: user.fullName,
    phone: user.phone,
    village: 'Khed Shivapur',
    tehsil: 'Haveli',
    district: 'Pune',
    state: 'Maharashtra',
    pincode: '412205',
    landSizeAcres: 12.5,
    soilType: 'Medium Black Alluvial',
    irrigationSource: 'Canal & Drip Irrigation',
    primaryCrops: ['Tomatoes', 'Red Onions', 'Soybean', 'Sweet Corn'],
    bankAccount: '91820455120491',
    ifscCode: 'SBIN0004521',
    upiId: 'vikram.kisan@oksbi',
    isKisanCreditCardHolder: true,
    registeredDate: 'October 2026',
  };

  const [isEditing, setIsEditing] = useState(false);
  const [farmName, setFarmName] = useState(farm.farmName);
  const [village, setVillage] = useState(farm.village);
  const [tehsil, setTehsil] = useState(farm.tehsil);
  const [district, setDistrict] = useState(farm.district);
  const [state, setState] = useState(farm.state);
  const [pincode, setPincode] = useState(farm.pincode);
  const [landSizeAcres, setLandSizeAcres] = useState(farm.landSizeAcres);
  const [soilType, setSoilType] = useState(farm.soilType);
  const [irrigationSource, setIrrigationSource] = useState(farm.irrigationSource);
  const [bankAccount, setBankAccount] = useState(farm.bankAccount);
  const [ifscCode, setIfscCode] = useState(farm.ifscCode);
  const [upiId, setUpiId] = useState(farm.upiId);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateFarmerProfile({
      farmName,
      village,
      tehsil,
      district,
      state,
      pincode,
      landSizeAcres,
      soilType,
      irrigationSource,
      bankAccount,
      ifscCode,
      upiId,
    });
    setIsEditing(false);
  };

  const totalEarnings = orders.reduce((acc, o) => acc + o.totalAmount, 0);

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-lime-900 bg-lime-100 px-2.5 py-0.5 rounded-full">
              Kisan Profile
            </span>
            <span className="text-xs text-stone-500 font-medium">Verified Farm Land Identity</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
            Farmer Profile
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Manage your land records, primary crop acreage, and bank payout information
          </p>
        </div>

        {/* Seamless switch to Buyer Mode */}
        <button
          onClick={() => switchRole('buyer')}
          className="px-5 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto"
        >
          <ShoppingBag className="w-4 h-4 text-emerald-300" />
          <span>Switch to Buyer Mode</span>
        </button>
      </div>

      {/* Main Farm Card */}
      <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-6 sm:p-8">
        <div className="flex items-center justify-between pb-5 border-b border-stone-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#2D5A27]/10 border border-[#2D5A27]/20 flex items-center justify-center text-[#2D5A27]">
              <Tractor className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-[#1C2A24]">{farm.farmName}</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-100 text-lime-900 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Farm Gate
                </span>
              </div>
              <p className="text-xs text-stone-500 font-medium mt-0.5">
                Farmer: <strong className="text-stone-800">{user.fullName}</strong> • {farm.village}, {farm.district} ({farm.state})
              </p>
            </div>
          </div>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Farm Details</span>
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="pt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Farm Name</label>
                <input
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Land Size (Acres)</label>
                <input
                  type="number"
                  step={0.5}
                  value={landSizeAcres}
                  onChange={(e) => setLandSizeAcres(Number(e.target.value))}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Soil Type</label>
                <input
                  type="text"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Irrigation Source</label>
                <input
                  type="text"
                  value={irrigationSource}
                  onChange={(e) => setIrrigationSource(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Village</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Bank Account</label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 bg-[#FAF8F5]"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Farm Profile</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="pt-6 space-y-6 text-xs">
            {/* Farm Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">Land Size</span>
                <p className="font-extrabold text-stone-800 text-base mt-1">{farm.landSizeAcres} Acres</p>
                <p className="text-stone-500 text-[11px] mt-0.5">Cultivable Land</p>
              </div>

              <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">Soil Type</span>
                <p className="font-extrabold text-stone-800 text-sm mt-1">{farm.soilType}</p>
                <p className="text-stone-500 text-[11px] mt-0.5">High nutrient retention</p>
              </div>

              <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">Irrigation</span>
                <p className="font-extrabold text-stone-800 text-sm mt-1">{farm.irrigationSource}</p>
                <p className="text-stone-500 text-[11px] mt-0.5">Year-round assured</p>
              </div>

              <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block">Kisan Credit Card</span>
                <p className="font-extrabold text-emerald-800 text-sm mt-1">Verified (KCC)</p>
                <p className="text-stone-500 text-[11px] mt-0.5">7/12 Land Record Validated</p>
              </div>
            </div>

            {/* Crops cultivated */}
            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
              <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] block mb-2">Primary Cultivated Crops</span>
              <div className="flex flex-wrap gap-2">
                {(farm.primaryCrops || (farm as any).mainCrops || []).map((c: string) => (
                  <span key={c} className="px-3 py-1 rounded-xl bg-white border border-[#E5DEC9] font-bold text-stone-800">
                    🌾 {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Payout Banking Info */}
            <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 font-bold text-emerald-950 mb-1">
                  <Coins className="w-4 h-4 text-emerald-700" />
                  <span>Direct Bank Payout Account</span>
                </div>
                <p className="text-stone-600">
                  Account: <strong>{farm.bankAccount}</strong> • IFSC: <strong>{farm.ifscCode}</strong>
                </p>
                <p className="text-stone-500 text-[11px]">
                  UPI VPA: {farm.upiId}
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 shrink-0">
                Direct Payout Enabled
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Farming Performance Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Building className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Crop Earnings</span>
          </div>
          <span className="text-2xl font-black text-[#2D5A27]">₹{totalEarnings.toLocaleString()}</span>
          <p className="text-[11px] text-stone-400 mt-1">Directly credited to bank</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Scale className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Completed Supplies</span>
          </div>
          <span className="text-2xl font-black text-stone-900">{orders.filter(o => o.status === 'Delivered').length} Orders</span>
          <p className="text-[11px] text-stone-400 mt-1">100% fulfillment rate</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E2D5] shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Kisan Trust Score</span>
          </div>
          <span className="text-2xl font-black text-amber-600">4.9 / 5.0</span>
          <p className="text-[11px] text-stone-400 mt-1">Certified quality ratings</p>
        </div>
      </div>
    </div>
  );
};
