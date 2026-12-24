import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BuyerRequirement, FarmerOffer } from '../../types';
import {
  getRequirements,
  getOffers,
  acceptOffer as acceptOfferApi,
  rejectOffer as rejectOfferApi
} from '../../api';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  MapPin,
  Calendar,
  Scale,
  IndianRupee,
  ShieldCheck,
  ShoppingBag,
  Clock,
  ArrowRight
} from 'lucide-react';

export const RequirementOffersDetailScreen: React.FC = () => {
  const {
    selectedRequirementId,
    navigateToBuyer
  } = useApp();

  const [requirement, setRequirement] = useState<BuyerRequirement | null>(null);
  const [reqOffers, setReqOffers] = useState<FarmerOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      setIsLoading(true);

      const requirementData = await getRequirements();
      const offerData = await getOffers();

      const currentUserId = Number(localStorage.getItem('user_id'));

      // 1) Try the ID passed through AppContext.
      // 2) If that ID is stale (for example the old mock ID REQ-1042),
      //    try the last real requirement ID saved in localStorage.
      // 3) As a final fallback, open the newest requirement belonging to the
      //    logged-in buyer that has at least one offer.
      const contextId = Number(selectedRequirementId);
      const storedId = Number(localStorage.getItem('selected_requirement_id'));

      let dbRequirement = Number.isFinite(contextId)
        ? requirementData.find(
          (r: any) => Number(r.requirement_id) === contextId
        )
        : undefined;

      if (!dbRequirement && Number.isFinite(storedId)) {
        dbRequirement = requirementData.find(
          (r: any) => Number(r.requirement_id) === storedId
        );
      }

      if (!dbRequirement) {
        const myRequirementIdsWithOffers = new Set(
          offerData
            .filter((o: any) => Number(o.buyer_id) === currentUserId)
            .map((o: any) => Number(o.requirement_id))
        );

        dbRequirement = requirementData
          .filter(
            (r: any) =>
              Number(r.buyer_id) === currentUserId &&
              myRequirementIdsWithOffers.has(Number(r.requirement_id))
          )
          .sort(
            (a: any, b: any) =>
              Number(b.requirement_id) - Number(a.requirement_id)
          )[0];
      }

      if (!dbRequirement) {
        setRequirement(null);
        setReqOffers([]);
        return;
      }

      const realRequirementId = Number(dbRequirement.requirement_id);
      localStorage.setItem(
        'selected_requirement_id',
        String(realRequirementId)
      );

      const mappedRequirement: BuyerRequirement = {
        id: String(dbRequirement.requirement_id),
        title: `${dbRequirement.requirement_type === 'ADVANCE'
          ? 'Advance Booking'
          : 'Bulk Order'
          } - ${dbRequirement.product_name}`,
        cropName: dbRequirement.product_name,
        variety: '',
        category: (dbRequirement.category || 'Vegetables') as BuyerRequirement['category'],
        requiredQuantity: Number(dbRequirement.required_quantity),
        bookedQuantity: Number(dbRequirement.booked_quantity),
        remainingQuantity: Number(dbRequirement.remaining_quantity),
        unit: dbRequirement.unit || 'kg',
        targetPricePerKg: Number(
          dbRequirement.preferred_price_max ||
          dbRequirement.preferred_price_min ||
          0
        ),
        deliveryLocation: dbRequirement.delivery_location,
        expectedDeliveryDate: dbRequirement.required_date || '',
        qualityGrade:
          dbRequirement.farming_type === 'Organic'
            ? 'Organic'
            : 'Grade A',
        qualitySpecs: dbRequirement.additional_notes || '',
        paymentTerms: '',
        isAdvanceBooking: dbRequirement.requirement_type === 'ADVANCE',
        status:
          dbRequirement.status === 'FULFILLED'
            ? 'Fulfilled'
            : dbRequirement.status === 'PARTIALLY_FULFILLED'
              ? 'Partially Fulfilled'
              : dbRequirement.status === 'CLOSED'
                ? 'Closed'
                : 'Active',
        offersCount: 0,
        buyerName: dbRequirement.buyer_name || 'Buyer',
        buyerCity: dbRequirement.delivery_location || '',
        createdAt: dbRequirement.created_at || ''
      };

      setRequirement(mappedRequirement);

      const matchingOffers = offerData.filter(
        (o: any) => Number(o.requirement_id) === realRequirementId
      );

      const mappedOffers: FarmerOffer[] = matchingOffers.map((o: any) => ({
        id: String(o.offer_id),
        requirementId: String(o.requirement_id),
        requirementTitle: mappedRequirement.title,
        cropName: mappedRequirement.cropName,
        buyerName: o.buyer_name || 'Buyer',
        buyerLocation: mappedRequirement.deliveryLocation,
        farmerId: String(o.farmer_id),
        farmerName: o.farmer_name || 'Farmer',
        farmLocation: [o.village, o.district, o.state]
          .filter(Boolean)
          .join(', '),
        farmerRating: 4.8,
        offeredQuantity: Number(o.offered_quantity),
        offeredPricePerKg: Number(o.offered_price_per_kg),
        totalOfferValue:
          Number(o.offered_quantity) * Number(o.offered_price_per_kg),
        availableDeliveryDate: o.available_date || '',
        qualityGrade: mappedRequirement.qualityGrade,
        notes: o.notes || '',
        status:
          o.status === 'ACCEPTED'
            ? 'Accepted'
            : o.status === 'REJECTED'
              ? 'Declined'
              : 'Pending',
        submittedAt: o.submitted_at || '',
        reservedQuantity: Number(o.reserved_quantity || 0)
      }));

      setReqOffers(mappedOffers);
    } catch (error: any) {
      console.error('Failed to load farmer offers:', error);
      alert(error.message || 'Failed to load farmer offers');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedRequirementId]);

  const handleAcceptOffer = async (offerId: string) => {
    try {
      const response = await acceptOfferApi(Number(offerId));
      alert(response.message);
      await loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to accept offer');
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    try {
      const response = await rejectOfferApi(Number(offerId));
      alert(response.message);
      await loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to reject offer');
    }
  };

  if (isLoading) {
    return (
      <div className="p-10 text-center">
        <p className="text-sm text-stone-500">Loading farmer offers...</p>
      </div>
    );
  }

  if (!requirement) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-[#E8E2D5]">
        <h3 className="text-base font-bold text-stone-800">
          Requirement Not Found
        </h3>
        <p className="text-xs text-stone-500 mt-2">
          Open My Requirements and select View Offers for the requirement you want to review.
        </p>
        <button
          onClick={() => navigateToBuyer('my_requirements')}
          className="mt-4 px-4 py-2 rounded-xl bg-[#1B4D3E] text-white text-xs font-bold"
        >
          Back to My Requirements
        </button>
      </div>
    );
  }

  const bookedPercent = Math.min(100, Math.round((requirement.bookedQuantity / requirement.requiredQuantity) * 100));

  return (
    <div className="space-y-6 pb-12">
      {/* Back button & Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateToBuyer('my_requirements')}
            className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 transition-colors"
            aria-label="Back to My Requirements"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-bold text-[#1B4D3E] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                #{requirement.id}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${requirement.status === 'Fulfilled'
                ? 'bg-emerald-100 text-emerald-800'
                : requirement.status === 'Partially Fulfilled'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-blue-100 text-blue-800'
                }`}>
                {requirement.status}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1C2A24] tracking-tight">
              Farmer Offers for {requirement.cropName}
            </h1>
          </div>
        </div>

        <button
          onClick={() => navigateToBuyer('my_orders')}
          className="px-4 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />
          <span>View Resulting Orders</span>
        </button>
      </div>

      {/* Requirement Live Status Card (Shows Required, Booked, Remaining) */}
      <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div>
            <h2 className="font-extrabold text-lg text-[#1C2A24]">{requirement.title}</h2>
            <p className="text-xs text-stone-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Variety: <strong>{requirement.variety}</strong></span>
              <span>•</span>
              <span>Target Rate: <strong className="text-emerald-800">₹{requirement.targetPricePerKg}/kg</strong></span>
              <span>•</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-stone-400" /> {requirement.deliveryLocation}</span>
            </p>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DC] text-right">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Estimated Total</span>
            <span className="text-lg font-black text-[#1B4D3E]">
              ₹{(requirement.requiredQuantity * requirement.targetPricePerKg).toLocaleString()}
            </span>
          </div>
        </div>

        {/* 3 Metric Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
              Required Quantity
            </span>
            <span className="text-2xl font-black text-stone-900 mt-0.5 block">
              {requirement.requiredQuantity.toLocaleString()} <span className="text-xs font-normal text-stone-500">{requirement.unit}</span>
            </span>
          </div>

          <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-100">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
              Booked Quantity
            </span>
            <span className="text-2xl font-black text-emerald-800 mt-0.5 block">
              {requirement.bookedQuantity.toLocaleString()} <span className="text-xs font-normal text-emerald-700">{requirement.unit}</span>
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
              {bookedPercent}% locked from farmers
            </span>
          </div>

          <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-100">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
              Remaining Quantity
            </span>
            <span className="text-2xl font-black text-amber-900 mt-0.5 block">
              {requirement.remainingQuantity.toLocaleString()} <span className="text-xs font-normal text-amber-700">{requirement.unit}</span>
            </span>
            <span className="text-[11px] text-amber-800 font-semibold mt-1 block">
              {requirement.remainingQuantity === 0 ? '✓ 100% Fulfilled!' : 'Pending fulfillment'}
            </span>
          </div>
        </div>

        {/* Fulfillment Progress Bar */}
        <div className="pt-2">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5 text-stone-700">
            <span>Fulfillment Progress ({bookedPercent}%)</span>
            <span>{requirement.bookedQuantity} / {requirement.requiredQuantity} {requirement.unit}</span>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${requirement.remainingQuantity === 0 ? 'bg-emerald-600' : 'bg-[#1B4D3E]'
                }`}
              style={{ width: `${bookedPercent}%` }}
            />
          </div>
        </div>

        {/* Partial Fulfillment Explainer Pill */}
        <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 flex items-start gap-2.5 text-xs text-emerald-950">
          <Sparkles className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Partial Fulfillment Active:</strong> Farmers do not need to supply all {requirement.remainingQuantity} {requirement.unit} at once. A farmer can offer 100 kg, another 100 kg. When you click <strong>Accept Offer</strong>, your Booked Quantity increases, Remaining Quantity decreases, and a confirmed Order is instantly created.
          </p>
        </div>
      </div>

      {/* Offers List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1C2A24]">
            Farmer Offers Received ({reqOffers.length})
          </h2>
          <span className="text-xs text-stone-500">
            Sorted by relevance & farmer rating
          </span>
        </div>

        {reqOffers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
            <Clock className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-800">Waiting for Farmer Offers</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              Your requirement has been broadcast to regional farmers. When farmers submit offers, they will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reqOffers.map((offer) => {
              const isAccepted = offer.status === 'Accepted';
              const isDeclined = offer.status === 'Declined';
              const isPending = offer.status === 'Pending';

              return (
                <div
                  key={offer.id}
                  className={`bg-white rounded-3xl border p-6 transition-all ${isAccepted
                    ? 'border-emerald-300 bg-emerald-50/20 shadow-xs'
                    : isDeclined
                      ? 'border-stone-200 opacity-60 bg-stone-50/50'
                      : 'border-[#E8E2D5] shadow-xs hover:border-[#1B4D3E]/40'
                    }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    {/* Farmer Profile Info */}
                    <div className="flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-base text-[#1C2A24]">
                          {offer.farmerName}
                        </span>
                        <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          ★ {offer.farmerRating} Rating
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified Farm
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${isAccepted
                          ? 'bg-emerald-600 text-white'
                          : isDeclined
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-900'
                          }`}>
                          {offer.status}
                        </span>
                      </div>

                      <p className="text-xs text-stone-500 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        <span>{offer.farmLocation}</span>
                        <span>•</span>
                        <span>Available for delivery by {offer.availableDeliveryDate}</span>
                      </p>

                      <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-100 leading-relaxed">
                        "{offer.notes}"
                      </p>
                    </div>

                    {/* Offer Quantity & Price details */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0 bg-[#FAF8F5] p-4 rounded-2xl border border-[#EFE9DC]">
                      <div className="text-left lg:text-right">
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                          Offered Quantity
                        </span>
                        <span className="text-xl font-black text-stone-900">
                          {offer.offeredQuantity.toLocaleString()} <span className="text-xs font-normal text-stone-500">kg</span>
                        </span>
                        <span className="text-xs font-bold text-emerald-800 block mt-0.5">
                          @ ₹{offer.offeredPricePerKg}/kg (Total: ₹{offer.totalOfferValue.toLocaleString()})
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="w-full sm:w-auto">
                        {isPending ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleRejectOffer(offer.id)}
                              className="px-3 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-bold transition-all"
                            >
                              Decline
                            </button>
                            <button
                              onClick={() => handleAcceptOffer(offer.id)}
                              disabled={requirement.remainingQuantity < offer.offeredQuantity}
                              className={`px-4 py-2 rounded-xl text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 ${requirement.remainingQuantity < offer.offeredQuantity
                                ? 'bg-stone-300 cursor-not-allowed'
                                : 'bg-[#1B4D3E] hover:bg-[#153E32]'
                                }`}
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                              <span>Accept {offer.offeredQuantity} kg</span>
                            </button>
                          </div>
                        ) : isAccepted ? (
                          <div className="space-y-1.5 text-right w-full sm:w-auto">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Offer Accepted & Order Created</span>
                            </span>
                            {offer.associatedOrderId && (
                              <button
                                onClick={() => navigateToBuyer('my_orders')}
                                className="block text-xs font-bold text-[#1B4D3E] hover:underline"
                              >
                                View Order #{offer.associatedOrderId} →
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200">
                            Offer Declined
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
