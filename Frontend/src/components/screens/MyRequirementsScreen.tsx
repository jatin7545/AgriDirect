import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getRequirements, getOffers } from '../../api';
import { BuyerRequirement } from '../../types';
import {
  ClipboardList,
  PlusCircle,
  Search,
  Filter,
  MapPin,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Clock,
  CalendarClock,
  Sparkles,
  Info,
  X
} from 'lucide-react';

export const MyRequirementsScreen: React.FC = () => {
  const { navigateToBuyer } = useApp();

  const [requirements, setRequirements] = useState<BuyerRequirement[]>([]);

  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'partial' | 'fulfilled' | 'advance'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetailReq, setSelectedDetailReq] = useState<BuyerRequirement | null>(null);
  useEffect(() => {
    const loadRequirements = async () => {
      try {
        const userId = Number(localStorage.getItem('user_id'));

        const requirementData = await getRequirements();
        const offerData = await getOffers();

        const myRequirements = requirementData
          .filter((r: any) => Number(r.buyer_id) === userId)
          .map((r: any) => {
            const offerCount = offerData.filter(
              (o: any) =>
                Number(o.requirement_id) ===
                Number(r.requirement_id)
            ).length;

            return {
              id: String(r.requirement_id),

              title:
                `${r.requirement_type === 'ADVANCE'
                  ? 'Advance Booking'
                  : 'Bulk Order'} - ${r.product_name}`,

              cropName: r.product_name,

              variety: '',

              category:
                r.category || 'Vegetables',

              requiredQuantity:
                Number(r.required_quantity),

              bookedQuantity:
                Number(r.booked_quantity),

              remainingQuantity:
                Number(r.remaining_quantity),

              unit:
                r.unit || 'kg',

              targetPricePerKg:
                Number(
                  r.preferred_price_max ||
                  r.preferred_price_min ||
                  0
                ),

              deliveryLocation:
                r.delivery_location,

              expectedDeliveryDate:
                r.required_date || '',

              qualityGrade:
                r.farming_type === 'Organic'
                  ? 'Organic'
                  : 'Grade A',

              qualitySpecs:
                r.additional_notes || '',

              paymentTerms: '',

              isAdvanceBooking:
                r.requirement_type === 'ADVANCE',

              advanceBookingDetails:
                r.requirement_type === 'ADVANCE'
                  ? {
                    expectedHarvestMonth:
                      r.preferred_harvest_period || '',
                    preBookingTokenPercent: 0,
                    fulfillmentWindowDays: 0,
                  }
                  : undefined,

              status:
                r.status === 'FULFILLED'
                  ? 'Fulfilled'
                  : r.status === 'PARTIALLY_FULFILLED'
                    ? 'Partially Fulfilled'
                    : r.status === 'CLOSED'
                      ? 'Closed'
                      : 'Active',

              offersCount:
                offerCount,

              buyerName:
                r.buyer_name || 'Buyer',

              buyerCity:
                r.delivery_location || '',

              createdAt:
                r.created_at || ''
            } as BuyerRequirement;
          });

        setRequirements(myRequirements);

      } catch (error: any) {
        console.error(error);

        alert(
          error.message ||
          'Failed to load your requirements'
        );
      }
    };

    loadRequirements();
  }, []);
  const filteredRequirements = requirements.filter((req) => {
    const matchesSearch =
      req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.variety.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'active') return req.status === 'Active';
    if (activeFilter === 'partial') return req.status === 'Partially Fulfilled';
    if (activeFilter === 'fulfilled') return req.status === 'Fulfilled';
    if (activeFilter === 'advance') return req.isAdvanceBooking;
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Demand Management
            </span>
            <span className="text-xs text-stone-500 font-medium">Fulfillment Tracking</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
            My Posted Requirements
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Monitor booked vs remaining quantities, review farmer offers, and accept supplies in batches
          </p>
        </div>

        <button
          onClick={() => navigateToBuyer('bulk_order')}
          className="px-4 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Requirement</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-3xl border border-[#E8E2D5] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by crop, ID (#REQ-1042)..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeFilter === 'all'
              ? 'bg-[#1B4D3E] text-white'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            All ({requirements.length})
          </button>
          <button
            onClick={() => setActiveFilter('partial')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeFilter === 'partial'
              ? 'bg-[#1B4D3E] text-white'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            Partially Fulfilled
          </button>
          <button
            onClick={() => setActiveFilter('active')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeFilter === 'active'
              ? 'bg-[#1B4D3E] text-white'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            Active
          </button>
          <button
            onClick={() => setActiveFilter('fulfilled')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeFilter === 'fulfilled'
              ? 'bg-[#1B4D3E] text-white'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            Fulfilled
          </button>
          <button
            onClick={() => setActiveFilter('advance')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeFilter === 'advance'
              ? 'bg-[#1B4D3E] text-white'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            Advance Bookings
          </button>
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-4">
        {filteredRequirements.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
            <ClipboardList className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-800">No requirements found</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              You haven't posted any requirements matching this criteria yet.
            </p>
            <button
              onClick={() => navigateToBuyer('bulk_order')}
              className="mt-4 px-4 py-2 rounded-xl bg-[#1B4D3E] text-white text-xs font-bold transition-all"
            >
              Post Bulk Requirement
            </button>
          </div>
        ) : (
          filteredRequirements.map((req) => {
            const bookedPercent = Math.min(100, Math.round((req.bookedQuantity / req.requiredQuantity) * 100));
            const isTomatoes = req.id === 'REQ-1042';

            return (
              <div
                key={req.id}
                className={`bg-white rounded-3xl border p-6 transition-all ${isTomatoes
                  ? 'border-emerald-300 shadow-sm ring-1 ring-emerald-600/15'
                  : 'border-[#E8E2D5] shadow-xs hover:border-[#1B4D3E]/30'
                  }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-xs font-extrabold text-[#1B4D3E] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        #{req.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${req.status === 'Fulfilled'
                        ? 'bg-emerald-100 text-emerald-800'
                        : req.status === 'Partially Fulfilled'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                        }`}>
                        {req.status}
                      </span>
                      <span className="text-[10px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                        {req.qualityGrade}
                      </span>
                      {req.isAdvanceBooking && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 flex items-center gap-1">
                          <CalendarClock className="w-3 h-3" />
                          Advance: {req.advanceBookingDetails?.expectedHarvestMonth || 'Harvest Contract'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#1C2A24]">{req.title}</h3>
                    <p className="text-xs text-stone-500 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>Target Rate: <strong className="text-emerald-800 font-bold">₹{req.targetPricePerKg}/{req.unit}</strong></span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-stone-400" /> {req.deliveryLocation}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-stone-400" /> Expected: {req.expectedDeliveryDate}</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setSelectedDetailReq(req)}
                      className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold transition-all"
                    >
                      View Specs
                    </button>
                    <button
                      onClick={() => navigateToBuyer('requirement_offers', req.id)}
                      className="px-4 py-2 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <span>View Offers ({req.offersCount})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Quantitative Breakdown Grid (Required vs Booked vs Remaining) */}
                <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                      Required Quantity
                    </span>
                    <span className="text-lg font-black text-stone-900">
                      {req.requiredQuantity.toLocaleString()} <span className="text-xs font-normal text-stone-500">{req.unit}</span>
                    </span>
                  </div>

                  <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                      Booked Quantity
                    </span>
                    <span className="text-lg font-black text-emerald-800">
                      {req.bookedQuantity.toLocaleString()} <span className="text-xs font-normal text-emerald-700">{req.unit}</span>
                    </span>
                    <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                      {bookedPercent}% secured by farmers
                    </span>
                  </div>

                  <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-100">
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                      Remaining Quantity
                    </span>
                    <span className="text-lg font-black text-amber-900">
                      {req.remainingQuantity.toLocaleString()} <span className="text-xs font-normal text-amber-700">{req.unit}</span>
                    </span>
                    <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">
                      {req.remainingQuantity === 0 ? 'Fully completed!' : 'Open for farmer offers'}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 bg-stone-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${req.remainingQuantity === 0 ? 'bg-emerald-600' : 'bg-[#1B4D3E]'
                        }`}
                      style={{ width: `${bookedPercent}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-stone-600 shrink-0">
                    {bookedPercent}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Requirement Details Modal */}
      {selectedDetailReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-2xl max-w-xl w-full p-6 sm:p-8 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedDetailReq(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                Requirement Specs
              </span>
              <span className="text-xs font-semibold text-stone-400">#{selectedDetailReq.id}</span>
            </div>

            <h3 className="text-xl font-extrabold text-[#1C2A24] mb-1">
              {selectedDetailReq.title}
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Crop: <strong className="text-stone-800">{selectedDetailReq.cropName}</strong> ({selectedDetailReq.variety}) • Grade: {selectedDetailReq.qualityGrade}
            </p>

            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] space-y-3 text-xs mb-4">
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Required Quantity:</span>
                <span className="font-extrabold text-stone-900">{selectedDetailReq.requiredQuantity} {selectedDetailReq.unit}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Booked Quantity:</span>
                <span className="font-bold text-emerald-700">{selectedDetailReq.bookedQuantity} {selectedDetailReq.unit}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Remaining to Book:</span>
                <span className="font-bold text-amber-800">{selectedDetailReq.remainingQuantity} {selectedDetailReq.unit}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Target Price:</span>
                <span className="font-bold text-stone-900">₹{selectedDetailReq.targetPricePerKg} / {selectedDetailReq.unit}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Delivery Destination:</span>
                <span className="font-semibold text-stone-800">{selectedDetailReq.deliveryLocation}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Expected By:</span>
                <span className="font-semibold text-stone-800">{selectedDetailReq.expectedDeliveryDate}</span>
              </div>
            </div>

            <div className="space-y-3 mb-6 text-xs">
              <div>
                <h4 className="font-bold text-stone-700 mb-1">Quality & Packaging Specs:</h4>
                <p className="text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200 leading-relaxed">
                  {selectedDetailReq.qualitySpecs}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-stone-700 mb-1">Farmer Payment Terms:</h4>
                <p className="text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200 leading-relaxed">
                  {selectedDetailReq.paymentTerms}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedDetailReq(null)}
                className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-bold transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const id = selectedDetailReq.id;
                  setSelectedDetailReq(null);
                  navigateToBuyer('requirement_offers', id);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <span>View Farmer Offers ({selectedDetailReq.offersCount})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
