import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { registerFarmer as registerFarmerApi } from '../../api';
import {
  Tractor,
  Sparkles,
  MapPin,
  CheckCircle2,
  Coins,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Building
} from 'lucide-react';

export const BecomeAFarmerScreen: React.FC = () => {
  const {
    user,
    registerFarmer: registerFarmerLocal,
    navigateToBuyer
  } = useApp();

  const [farmName, setFarmName] = useState('Vikram Kisan Natural Farms');
  const [village, setVillage] = useState('Khed Shivapur');
  const [tehsil, setTehsil] = useState('Haveli');
  const [district, setDistrict] = useState('Pune');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('412205');
  const [landSizeAcres, setLandSizeAcres] = useState<number>(12.5);
  const [soilType, setSoilType] = useState('Medium Black Alluvial');
  const [irrigationSource, setIrrigationSource] = useState('Canal & Drip Irrigation');
  const [primaryCrops, setPrimaryCrops] = useState('Tomatoes, Red Onions, Wheat, Soybean');
  const [bankAccount, setBankAccount] = useState('91820455120491');
  const [ifscCode, setIfscCode] = useState('SBIN0004521');
  const [upiId, setUpiId] = useState('vikram.kisan@oksbi');
  const [hasKCC, setHasKCC] = useState(true);
  const [agreedTerms, setAgreedTerms] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agreedTerms) return;

    try {
      const userId = localStorage.getItem('user_id');

      if (!userId) {
        alert('User ID not found. Please login again.');
        return;
      }

      const response = await registerFarmerApi({
        user_id: Number(userId),

        farm_name: farmName,
        village: village,
        taluka: tehsil,
        district: district,
        state: state,
        pincode: pincode,

        farm_size: landSizeAcres,
        farm_size_unit: 'acre',

        main_crops: primaryCrops,

        farming_type: 'Mixed',

        farm_description: '',

        verification_document: ''
      });

      alert(response.message);

      localStorage.setItem(
        'farmer_id',
        String(response.farmer_id)
      );

      // Keep existing frontend Farmer Mode navigation working
      registerFarmerLocal({
        farmName,
        village,
        tehsil,
        district,
        state,
        pincode,
        landSizeAcres,
        soilType,
        irrigationSource,
        primaryCrops: primaryCrops
          .split(',')
          .map((c) => c.trim()),
        bankAccount,
        ifscCode,
        upiId,
        isKisanCreditCardHolder: hasKCC,
      });

    } catch (error: any) {
      alert(error.message || 'Farmer registration failed');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Back button & Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigateToBuyer('profile')}
          className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 transition-colors"
          aria-label="Back to Profile"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Kisan Onboarding
            </span>
            <span className="text-xs text-stone-500 font-medium">Single-Account Dual Mode</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1C2A24] tracking-tight">
            Register as Farmer & Activate Farmer Mode
          </h1>
        </div>
      </div>

      {/* Hero Explainer Banner */}
      <div className="bg-gradient-to-br from-[#2D5A27] via-[#245D4C] to-[#1B4D3E] text-white p-6 rounded-3xl shadow-md relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-lime-200 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>No New Login Required!</span>
            </div>
            <h2 className="text-xl font-bold">Reuse Your Account ({user.fullName})</h2>
            <p className="text-xs text-emerald-100/90 mt-1 max-w-xl leading-relaxed">
              Upon activating Farmer Mode, you will immediately unlock the Farmer Dashboard, crop inventory management, buyer requirement matching, and direct payout settlements.
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-lime-300 shrink-0">
            <Tractor className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-6">

        {/* Section 1: Farm Identity */}
        <div>
          <h3 className="text-sm font-bold text-[#1C2A24] flex items-center gap-2 mb-3 pb-2 border-b border-stone-100">
            <Building className="w-4 h-4 text-[#2D5A27]" />
            <span>Farm & Land Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Farm / Orchard Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                placeholder="e.g. Vikram Kisan Natural Farms"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Land Size (Acres) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step={0.5}
                min={0.5}
                value={landSizeAcres}
                onChange={(e) => setLandSizeAcres(Number(e.target.value))}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Soil Classification</label>
              <input
                type="text"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                placeholder="e.g. Medium Black Alluvial, Red Sandy Loam"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Irrigation Source</label>
              <input
                type="text"
                value={irrigationSource}
                onChange={(e) => setIrrigationSource(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                placeholder="e.g. Drip Irrigation, Canal, Borewell"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Farm Location */}
        <div>
          <h3 className="text-sm font-bold text-[#1C2A24] flex items-center gap-2 mb-3 pb-2 border-b border-stone-100">
            <MapPin className="w-4 h-4 text-[#2D5A27]" />
            <span>Farm Gate Location & Village Address</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Village <span className="text-rose-500">*</span></label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Tehsil / Taluka</label>
              <input
                type="text"
                value={tehsil}
                onChange={(e) => setTehsil(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">District <span className="text-rose-500">*</span></label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">State <span className="text-rose-500">*</span></label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Pincode</label>
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Primary Crops Grown</label>
              <input
                type="text"
                value={primaryCrops}
                onChange={(e) => setPrimaryCrops(e.target.value)}
                placeholder="Comma separated"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Payout Banking */}
        <div>
          <h3 className="text-sm font-bold text-[#1C2A24] flex items-center gap-2 mb-3 pb-2 border-b border-stone-100">
            <Coins className="w-4 h-4 text-[#2D5A27]" />
            <span>Direct Payout & Bank Account</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Bank Account Number</label>
              <input
                type="text"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">IFSC Code</label>
              <input
                type="text"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">UPI ID for Direct Payouts</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
              />
            </div>
          </div>
        </div>

        {/* Checkbox agreements */}
        <div className="space-y-2.5 pt-2">
          <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={hasKCC}
              onChange={(e) => setHasKCC(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-700 border-stone-300"
            />
            <span>I have a valid Kisan Credit Card (KCC) or 7/12 Land Record Document</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              required
              className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-700 border-stone-300"
            />
            <span>I agree to AgriDirect’s transparent direct farm pricing and quality inspection norms</span>
          </label>
        </div>

        {/* Submit */}
        <div className="pt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateToBuyer('profile')}
            className="px-5 py-3 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!agreedTerms}
            className="flex-1 py-3.5 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-lime-300" />
            <span>Complete Registration & Open Farmer Dashboard</span>
          </button>
        </div>
      </form>
    </div>
  );
};
