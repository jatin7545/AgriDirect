import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  getRequirements,
  getProducts,
  submitOffer as submitOfferApi
} from '../../api';
import { BuyerRequirement } from '../../types';
import {
  ClipboardList,
  Search,
  MapPin,
  Calendar,
  Scale,
  CheckCircle2,
  X,
  Sparkles,
  Filter,
  CalendarClock,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

export const BuyerRequirementsScreen: React.FC = () => {
  const { requirements, submitFarmerOffer, navigateToFarmer, getFarmerStock } = useApp();
  const [dbRequirements, setDbRequirements] = useState<BuyerRequirement[]>([]);
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Offer modal state
  const [selectedReq, setSelectedReq] = useState<BuyerRequirement | null>(null);
  const [offeredQty, setOfferedQty] = useState<number>(500);
  const [offeredPrice, setOfferedPrice] = useState<number>(24);
  const [deliveryDate, setDeliveryDate] = useState<string>('2026-10-18');
  const [offerNotes, setOfferNotes] = useState<string>('Ready for dispatch, sorted and packed according to specs.');

  // Freeze background page scrolling when the popup opens
  useEffect(() => {
    if (selectedReq) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [selectedReq]);

  const categories = ['All', 'Vegetables', 'Grains', 'Fruits', 'Pulses', 'Spices'];

  const filteredRequirements = dbRequirements.filter((req) => {
    const matchesSearch =
      req.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.buyerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.deliveryLocation.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || req.category === selectedCategory;

    return matchesSearch && matchesCategory && req.remainingQuantity > 0;
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const requirementData = await getRequirements();
        const productData = await getProducts();

        const mappedRequirements: BuyerRequirement[] =
          requirementData.map((r: any) => ({
            id: String(r.requirement_id),

            title:
              `${r.requirement_type === 'ADVANCE'
                ? 'Advance Booking'
                : 'Bulk Order'} - ${r.product_name}`,

            cropName: r.product_name,

            variety: '',

            category: r.category || 'Vegetables',

            requiredQuantity:
              Number(r.required_quantity),

            bookedQuantity:
              Number(r.booked_quantity),

            remainingQuantity:
              Number(r.remaining_quantity),

            unit: r.unit || 'kg',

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

            qualityGrade: 'Grade A',

            qualitySpecs:
              r.additional_notes || '',

            paymentTerms: '',

            isAdvanceBooking:
              r.requirement_type === 'ADVANCE',

            status:
              r.status === 'FULFILLED'
                ? 'Fulfilled'
                : r.status === 'PARTIALLY_FULFILLED'
                  ? 'Partially Fulfilled'
                  : r.status === 'CLOSED'
                    ? 'Closed'
                    : 'Active',

            offersCount: 0,

            buyerName:
              r.buyer_name || 'Buyer',

            buyerCity:
              r.delivery_location || '',

            createdAt:
              r.created_at || ''
          }));

        setDbRequirements(mappedRequirements);
        setDbProducts(productData);

      } catch (error: any) {
        console.error(
          'Failed to load buyer requirements:',
          error
        );

        alert(
          error.message ||
          'Failed to load buyer requirements'
        );

      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const farmerId =
    Number(localStorage.getItem('farmer_id'));

  const selectedProduct = selectedReq
    ? dbProducts.find(
      (product: any) =>
        Number(product.farmer_id) === farmerId &&
        product.product_name
          .trim()
          .toLowerCase() ===
        selectedReq.cropName
          .trim()
          .toLowerCase()
    )
    : null;

  const farmerStock = {
    cropName:
      selectedReq?.cropName || '',

    totalStock:
      selectedProduct
        ? Number(selectedProduct.available_quantity) +
        Number(selectedProduct.reserved_quantity)
        : 0,

    availableQuantity:
      selectedProduct
        ? Number(selectedProduct.available_quantity)
        : 0,

    reservedQuantity:
      selectedProduct
        ? Number(selectedProduct.reserved_quantity)
        : 0,
  };

  const isExceedingStock = selectedReq ? (offeredQty || 0) > farmerStock.availableQuantity : false;
  const isExceedingRequirement = selectedReq ? (offeredQty || 0) > selectedReq.remainingQuantity : false;
  const isInvalidQty = !offeredQty || offeredQty <= 0 || isExceedingStock || isExceedingRequirement;
  const balanceAvailable = farmerStock.availableQuantity - (offeredQty || 0);

  const handleOpenOfferModal = (
    req: BuyerRequirement
  ) => {

    const farmerId =
      Number(
        localStorage.getItem('farmer_id')
      );

    const product =
      dbProducts.find(
        (p: any) =>
          Number(p.farmer_id) === farmerId &&
          p.product_name
            .trim()
            .toLowerCase() ===
          req.cropName
            .trim()
            .toLowerCase()
      );

    if (!product) {
      alert(
        `You currently do not have ${req.cropName} in My Products. Add the product first before submitting an offer.`
      );

      return;
    }

    const available =
      Number(
        product.available_quantity
      );

    setSelectedReq(req);

    setOfferedQty(
      Math.min(
        500,
        req.remainingQuantity,
        available
      )
    );

    setOfferedPrice(
      req.targetPricePerKg
    );
  };

  const handleSendOffer = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!selectedReq || isInvalidQty) {
      return;
    }

    const farmerId =
      localStorage.getItem('farmer_id');

    if (!farmerId) {
      alert(
        'Farmer ID not found. Please activate Farmer Mode again.'
      );
      return;
    }

    if (!selectedProduct) {
      alert(
        `You do not have ${selectedReq.cropName} listed in My Products.`
      );
      return;
    }

    try {
      const response =
        await submitOfferApi({

          requirement_id:
            Number(selectedReq.id),

          farmer_id:
            Number(farmerId),

          product_id:
            Number(selectedProduct.product_id),

          offered_quantity:
            offeredQty,

          offered_price_per_kg:
            offeredPrice,

          available_date:
            deliveryDate,

          notes:
            offerNotes
        });

      alert(response.message);

      // Keep current frontend My Offers working
      submitFarmerOffer({
        requirementId:
          selectedReq.id,

        offeredQuantity:
          offeredQty,

        offeredPricePerKg:
          offeredPrice,

        availableDeliveryDate:
          deliveryDate,

        qualityGrade:
          selectedReq.qualityGrade,

        notes:
          offerNotes,
      });

      setSelectedReq(null);

      navigateToFarmer(
        'my_offers'
      );

    } catch (error: any) {

      alert(
        error.message ||
        'Failed to submit offer'
      );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            Farmer Discovery
          </span>
          <span className="text-xs text-stone-500 font-medium">Direct B2B Inquiries</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
          Explore Buyer Requirements
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          Find verified corporate buyers & retailers seeking fresh crops. Supply partially or fully at fair farm-gate rates.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#E8E2D5] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by crop, buyer name, delivery location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/20 focus:border-[#2D5A27] bg-[#FAF8F5]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all ${selectedCategory === cat
                  ? 'bg-[#2D5A27] text-white shadow-2xs'
                  : 'bg-[#F2EDE2] text-stone-700 hover:bg-[#EAE3D4]'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-4">
        {filteredRequirements.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
            <ClipboardList className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-800">No active requirements found</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              Try adjusting your search criteria or explore other crop categories.
            </p>
          </div>
        ) : (
          filteredRequirements.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs hover:border-[#2D5A27]/40 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-xs font-extrabold text-[#2D5A27] bg-lime-50 px-2 py-0.5 rounded-md border border-lime-200">
                      #{req.id}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {req.qualityGrade}
                    </span>
                    <span className="text-[10px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                      {req.category}
                    </span>
                    {req.isAdvanceBooking && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 flex items-center gap-1">
                        <CalendarClock className="w-3 h-3" />
                        Advance Booking
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-[#1C2A24]">{req.title}</h3>
                  <p className="text-xs text-stone-500 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>Buyer: <strong className="text-stone-800">{req.buyerName}</strong></span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-stone-400" /> {req.deliveryLocation}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-stone-400" /> By {req.expectedDeliveryDate}</span>
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Buyer Target Price</span>
                  <span className="text-xl font-black text-emerald-800">₹{req.targetPricePerKg} / {req.unit}</span>
                </div>
              </div>

              {/* Quantities breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] text-xs">
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Total Demand</span>
                  <span className="font-extrabold text-stone-900 text-sm">{req.requiredQuantity} {req.unit}</span>
                </div>
                <div>
                  <span className="text-emerald-700 block text-[10px] uppercase font-bold">Already Booked</span>
                  <span className="font-extrabold text-emerald-700 text-sm">{req.bookedQuantity} {req.unit}</span>
                </div>
                <div className="bg-amber-100/70 p-2 rounded-xl border border-amber-200">
                  <span className="text-amber-900 block text-[10px] uppercase font-bold">Remaining to Fulfill</span>
                  <span className="font-extrabold text-amber-950 text-base">{req.remainingQuantity} {req.unit}</span>
                </div>
              </div>

              {/* Quality & Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-xs text-stone-600 line-clamp-1">
                  <strong>Specs:</strong> {req.qualitySpecs}
                </p>

                <button
                  onClick={() => handleOpenOfferModal(req)}
                  className="px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0"
                >
                  <span>Submit Farmer Offer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Offer Modal (Standard Lightbox Popup) */}
      {selectedReq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-hidden"
          onClick={() => setSelectedReq(null)}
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
                  <span className="text-xs text-stone-400">#{selectedReq.id}</span>
                </div>
                <h3 className="text-xl font-extrabold text-[#1C2A24] truncate">
                  Supply {selectedReq.cropName}
                </h3>
                <p className="text-xs text-stone-500 truncate">
                  Buyer: <strong>{selectedReq.buyerName}</strong> • Target Price: ₹{selectedReq.targetPricePerKg}/kg
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReq(null)}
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
                    Required Quantity: {selectedReq.requiredQuantity} {selectedReq.unit}
                  </span>
                  <span className="text-[11px] text-amber-800 font-semibold block mt-0.5">
                    Remaining to Fulfill: {selectedReq.remainingQuantity} {selectedReq.unit}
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
                      step={1}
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
                        <span>Buyer only requires {selectedReq.remainingQuantity} kg more.</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Offered Price (₹/kg) <span className="text-rose-500">*</span>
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
                    Availability / Delivery Date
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
                    Quality Notes & Vehicle Availability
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
                    <span className="text-[11px] text-stone-500 block">Total Offer Amount:</span>
                    <span className="text-xs font-bold text-stone-800">{offeredQty} kg × ₹{offeredPrice}/kg</span>
                  </div>
                  <span className="text-xl font-black text-[#2D5A27]">
                    ₹{((offeredQty || 0) * (offeredPrice || 0)).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReq(null)}
                    className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold hover:bg-stone-50 transition-colors"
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
                    <span>Submit Offer</span>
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
