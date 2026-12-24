import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { createRequirement as createRequirementApi } from '../../api';
import {
  CalendarClock,
  Sparkles,
  PlusCircle,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Scale,
  ArrowRight,
  TrendingUp,
  Clock,
  Coins
} from 'lucide-react';

export const AdvanceBookingScreen: React.FC = () => {
  const {
    user,
    requirements,
    addRequirement: addRequirementLocal,
    navigateToBuyer
  } = useApp();

  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('create');

  // Form fields
  const [cropName, setCropName] = useState('Sharbati Wheat');
  const [variety, setVariety] = useState('Chandausi Bold C-306');
  const [category, setCategory] = useState<'Vegetables' | 'Grains' | 'Fruits' | 'Pulses' | 'Spices' | 'Oilseeds'>('Grains');
  const [requiredQuantity, setRequiredQuantity] = useState<number>(5000);
  const [unit, setUnit] = useState<string>('kg');
  const [targetPricePerKg, setTargetPricePerKg] = useState<number>(36);
  const [harvestMonth, setHarvestMonth] = useState('Late November 2026');
  const [tokenPercent, setTokenPercent] = useState<number>(25);
  const [fulfillmentDays, setFulfillmentDays] = useState<number>(14);
  const [deliveryLocation, setDeliveryLocation] = useState(user.deliveryAddress || `${user.city} Silo Depot, ${user.state}`);
  const [qualityGrade, setQualityGrade] = useState<'Grade A' | 'Standard' | 'Premium' | 'Organic'>('Premium');
  const [qualitySpecs, setQualitySpecs] = useState('Cleaned, moisture below 10%, bold golden grain, minimal broken grain (<1%).');

  const advanceRequirements = requirements.filter((r) => r.isAdvanceBooking);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const userId = localStorage.getItem('user_id');

    if (!userId) {
      alert('User ID not found. Please login again.');
      return;
    }

    try {
      const response = await createRequirementApi({
        buyer_id: Number(userId),

        requirement_type: 'ADVANCE',

        product_name: cropName,
        category: category,

        required_quantity: requiredQuantity,
        unit: unit,

        preferred_price_min: targetPricePerKg,
        preferred_price_max: targetPricePerKg,

        delivery_location: deliveryLocation,

        required_date: '2026-11-30',

        preferred_harvest_period: harvestMonth,

        farming_type:
          qualityGrade === 'Organic'
            ? 'Organic'
            : 'Any',

        additional_notes:
          `Variety: ${variety}. ` +
          `Quality: ${qualityGrade}. ` +
          `${qualitySpecs}. ` +
          `Advance token: ${tokenPercent}%. ` +
          `Fulfillment window: ${fulfillmentDays} days.`
      });

      alert(response.message);

      // Keep existing frontend display working
      addRequirementLocal({
        title: `Advance Harvest Booking: ${cropName} (${harvestMonth})`,
        cropName,
        variety,
        category,
        requiredQuantity,
        unit,
        targetPricePerKg,
        deliveryLocation,
        expectedDeliveryDate: '2026-11-30',
        qualityGrade,
        qualitySpecs,
        paymentTerms: `${tokenPercent}% token on booking, balance on delivery verification`,
        isAdvanceBooking: true,

        advanceBookingDetails: {
          expectedHarvestMonth: harvestMonth,
          preBookingTokenPercent: tokenPercent,
          fulfillmentWindowDays: fulfillmentDays,
        },
      });

      navigateToBuyer('my_requirements');

    } catch (error: any) {
      alert(error.message || 'Failed to create advance requirement');
    }
  };

  const estimatedValue = requiredQuantity * targetPricePerKg;
  const tokenAmount = (estimatedValue * tokenPercent) / 100;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <CalendarClock className="w-3.5 h-3.5" />
              Pre-Harvest Contracts
            </span>
            <span className="text-xs text-stone-500 font-medium">Locked Price & Guaranteed Yield</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
            Advance Crop Booking
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Pre-book upcoming harvest yields directly with farmers before harvesting with fixed rates and token deposits
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#EFEAE0] border border-[#E2D9C8]">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'create'
              ? 'bg-[#1B4D3E] text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
              }`}
          >
            Create Advance Requirement
          </button>
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'browse'
              ? 'bg-[#1B4D3E] text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
              }`}
          >
            Active Advance Bookings ({advanceRequirements.length})
          </button>
        </div>
      </div>

      {activeTab === 'create' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="p-3.5 bg-purple-50/70 rounded-2xl border border-purple-200/80 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                <div className="text-xs text-purple-900">
                  <strong className="block font-bold">Why Use Advance Harvest Booking?</strong>
                  Lock in crop prices 30–90 days ahead of harvest. Farmers get guaranteed demand, and you protect your business against spot market volatility.
                </div>
              </div>

              {/* Crop & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Crop Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    required
                    placeholder="e.g. Sharbati Wheat, Alphonso Mango"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  >
                    <option value="Grains">Grains</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Pulses">Pulses</option>
                    <option value="Spices">Spices</option>
                    <option value="Oilseeds">Oilseeds</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Variety / Cultivar</label>
                  <input
                    type="text"
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    placeholder="e.g. C-306 Bold Grain"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                  />
                </div>
              </div>

              {/* Quantity, Unit, Price, Grade */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Required Quantity <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={100}
                      step={50}
                      value={requiredQuantity}
                      onChange={(e) => setRequiredQuantity(Number(e.target.value))}
                      required
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    />
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-24 shrink-0 px-2 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-semibold focus:outline-none bg-[#FAF8F5]"
                    >
                      <option value="kg">kg</option>
                      <option value="quintal">quintal</option>
                      <option value="MT">MT</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5 whitespace-nowrap">
                    Advance Price (₹/kg) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs pointer-events-none">₹</span>
                    <input
                      type="number"
                      min={1}
                      step={0.5}
                      value={targetPricePerKg}
                      onChange={(e) => setTargetPricePerKg(Number(e.target.value))}
                      required
                      className="w-full pl-7 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Quality Grade</label>
                  <select
                    value={qualityGrade}
                    onChange={(e) => setQualityGrade(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  >
                    <option value="Premium">Premium</option>
                    <option value="Grade A">Grade A</option>
                    <option value="Organic">Organic</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
              </div>

              {/* Advance specifics: Harvest timeline & Token Deposit */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Expected Harvest Month
                  </label>
                  <input
                    type="text"
                    value={harvestMonth}
                    onChange={(e) => setHarvestMonth(e.target.value)}
                    placeholder="e.g. Late November 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Pre-Booking Deposit Token (%)
                  </label>
                  <select
                    value={tokenPercent}
                    onChange={(e) => setTokenPercent(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-white font-semibold"
                  >
                    <option value={15}>15% Advance Token</option>
                    <option value={20}>20% Advance Token</option>
                    <option value={25}>25% Advance Token</option>
                    <option value={30}>30% Advance Token</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Fulfillment Delivery Window
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={60}
                    value={fulfillmentDays}
                    onChange={(e) => setFulfillmentDays(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-white"
                    placeholder="Days after harvest"
                  />
                </div>
              </div>

              {/* Delivery Location & Specs */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Delivery Destination / Depot Location <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Pre-Harvest Specifications & Storage Standards
                </label>
                <textarea
                  rows={2}
                  value={qualitySpecs}
                  onChange={(e) => setQualitySpecs(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-purple-900 hover:bg-purple-950 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <CalendarClock className="w-4 h-4 text-purple-300" />
                  <span>Post Advance Booking Requirement</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Summary */}
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Contract Summary</span>
                <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full">
                  Advance Locked
                </span>
              </div>

              <div>
                <h3 className="font-extrabold text-lg text-[#1C2A24]">{cropName}</h3>
                <p className="text-xs text-stone-500 mt-0.5">{variety} • {category}</p>
              </div>

              <div className="p-3.5 bg-purple-50/50 rounded-2xl border border-purple-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-600">Expected Harvest:</span>
                  <span className="font-bold text-purple-950">{harvestMonth}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-600">Total Quantity:</span>
                  <span className="font-bold text-stone-900">{requiredQuantity.toLocaleString()} {unit}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-600">Locked Base Price:</span>
                  <span className="font-bold text-emerald-800">₹{targetPricePerKg} / {unit}</span>
                </div>
              </div>

              {/* Financial token breakdown */}
              <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-600">Total Contract Value:</span>
                  <span className="font-extrabold text-stone-900">₹{estimatedValue.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-600">Pre-Booking Deposit ({tokenPercent}%):</span>
                  <span className="font-extrabold text-purple-900">₹{tokenAmount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-stone-200">
                  <span className="text-stone-500">Balance on Harvest Delivery:</span>
                  <span className="font-semibold text-stone-800">₹{(estimatedValue - tokenAmount).toLocaleString()}</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-stone-50 text-xs text-stone-500 leading-relaxed border border-stone-200">
                ✓ Locked prices assure farmer dedication and guarantee crop delivery without spot market escalation.
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Browse Active Advance Bookings */
        <div className="space-y-4">
          {advanceRequirements.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
              <CalendarClock className="w-10 h-10 text-stone-400 mx-auto mb-3" />
              <h3 className="font-bold text-base text-stone-800">No Advance Bookings Posted Yet</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
                Create an advance crop booking to secure harvest quantities before market season starts.
              </p>
              <button
                onClick={() => setActiveTab('create')}
                className="mt-4 px-4 py-2 rounded-xl bg-purple-900 hover:bg-purple-950 text-white text-xs font-bold transition-all"
              >
                Create Advance Booking
              </button>
            </div>
          ) : (
            advanceRequirements.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-bold text-stone-400">#{req.id}</span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 flex items-center gap-1">
                      <CalendarClock className="w-3 h-3" />
                      Harvest: {req.advanceBookingDetails?.expectedHarvestMonth || 'Upcoming Season'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {req.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#1C2A24]">{req.title}</h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Locked Rate: <strong className="text-emerald-800">₹{req.targetPricePerKg}/kg</strong> • Delivery: {req.deliveryLocation}
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-xs">
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-bold">Total Contract</span>
                      <span className="font-extrabold text-stone-800">{req.requiredQuantity} {req.unit}</span>
                    </div>
                    <div>
                      <span className="text-emerald-600 block text-[10px] uppercase font-bold">Booked</span>
                      <span className="font-extrabold text-emerald-700">{req.bookedQuantity} {req.unit}</span>
                    </div>
                    <div>
                      <span className="text-amber-700 block text-[10px] uppercase font-bold">Remaining</span>
                      <span className="font-extrabold text-amber-800">{req.remainingQuantity} {req.unit}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => navigateToBuyer('requirement_offers', req.id)}
                    className="px-4 py-2 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs"
                  >
                    View Offers ({req.offersCount})
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
