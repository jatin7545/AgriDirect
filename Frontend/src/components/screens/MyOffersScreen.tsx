import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getOffers, getRequirements, getProducts } from '../../api';
import type { FarmerOffer } from '../../types';
import {
  Handshake,
  Search,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  TrendingUp,
  PackageCheck
} from 'lucide-react';

export const MyOffersScreen: React.FC = () => {
  const { user, navigateToFarmer } = useApp();

  const [offers, setOffers] = useState<FarmerOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadOffers = async () => {
      setIsLoading(true);
      setLoadError('');
      setOffers([]);

      try {
        const farmerId = Number(localStorage.getItem('farmer_id'));

        if (!Number.isInteger(farmerId) || farmerId <= 0) {
          throw new Error(
            'Farmer ID not found. Please log in again.'
          );
        }

        const [offerData, requirementData, productData] =
          await Promise.all([
            getOffers(),
            getRequirements(),
            getProducts(),
          ]);

        if (
          !Array.isArray(offerData) ||
          !Array.isArray(requirementData) ||
          !Array.isArray(productData)
        ) {
          throw new Error('Unexpected response from the backend.');
        }

        const myOffers: FarmerOffer[] = offerData
          .filter((o: any) => Number(o.farmer_id) === farmerId)
          .map((o: any) => {
            const requirement = requirementData.find(
              (r: any) =>
                Number(r.requirement_id) === Number(o.requirement_id)
            );

            const product = productData.find(
              (p: any) =>
                Number(p.product_id) === Number(o.product_id)
            );

            const quantity = Number(o.offered_quantity);
            const price = Number(o.offered_price_per_kg);

            return {
              id: String(o.offer_id),
              requirementId: String(o.requirement_id),
              requirementTitle: requirement
                ? `${requirement.requirement_type === 'ADVANCE'
                  ? 'Advance Booking'
                  : 'Bulk Order'} - ${requirement.product_name}`
                : o.product_name || 'Buyer requirement',
              cropName: o.product_name || '',
              buyerName: o.buyer_name || 'Buyer',
              buyerLocation: requirement?.delivery_location || '',
              farmerId: String(o.farmer_id),
              farmerName: o.farmer_name || '',
              farmLocation: [o.village, o.district, o.state]
                .filter(Boolean)
                .join(', '),
              farmerRating: 0,
              offeredQuantity: quantity,
              offeredPricePerKg: price,
              totalOfferValue: quantity * price,
              availableDeliveryDate: o.available_date
                ? String(o.available_date)
                : '',
              qualityGrade: product?.quality_grade || 'Not specified',
              notes: o.notes || '',
              status:
                o.status === 'ACCEPTED'
                  ? 'Accepted'
                  : o.status === 'REJECTED'
                    ? 'Declined'
                    : 'Pending',
              submittedAt: o.submitted_at
                ? String(o.submitted_at)
                : '',
              reservedQuantity: Number(o.reserved_quantity || 0),
            };
          });

        if (!cancelled) {
          setOffers(myOffers);
        }
      } catch (error: unknown) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Failed to load offers.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadOffers();

    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'accepted' | 'declined'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.buyerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (activeTab === 'pending') return offer.status === 'Pending';
    if (activeTab === 'accepted') return offer.status === 'Accepted';
    if (activeTab === 'declined') return offer.status === 'Declined';
    return true;
  });
  if (isLoading) {
    return (
      <div className="p-10 text-center">
        Loading your offers...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-10 text-center text-rose-700">
        {loadError}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Kisan Proposals
            </span>
            <span className="text-xs text-stone-500 font-medium">Fulfillment Tracking</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
            My Submitted Offers
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Monitor farmer supply offers sent to buyers. Accepted offers automatically convert into active orders.
          </p>
        </div>

        <button
          onClick={() => navigateToFarmer('buyer_requirements')}
          className="px-4 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto"
        >
          <span>Find More Requirements</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#E8E2D5] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search offer #OFF..., crop, buyer..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/20 focus:border-[#2D5A27] bg-[#FAF8F5]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeTab === 'all'
              ? 'bg-[#2D5A27] text-white shadow-2xs'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            All Offers ({offers.length})
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeTab === 'pending'
              ? 'bg-[#2D5A27] text-white shadow-2xs'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            Pending Review ({offers.filter(o => o.status === 'Pending').length})
          </button>
          <button
            onClick={() => setActiveTab('accepted')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeTab === 'accepted'
              ? 'bg-[#2D5A27] text-white shadow-2xs'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            Accepted ({offers.filter(o => o.status === 'Accepted').length})
          </button>
          <button
            onClick={() => setActiveTab('declined')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${activeTab === 'declined'
              ? 'bg-[#2D5A27] text-white shadow-2xs'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
          >
            Declined
          </button>
        </div>
      </div>

      {/* Offers List */}
      <div className="space-y-4">
        {filteredOffers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
            <Handshake className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-800">
              {offers.length === 0
                ? 'No offers submitted yet'
                : 'No offers match this filter'}
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              You haven't submitted any offers matching this filter. Browse open buyer demands to supply produce.
            </p>
            <button
              onClick={() => navigateToFarmer('buyer_requirements')}
              className="mt-4 px-4 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold transition-all"
            >
              Browse Buyer Demands
            </button>
          </div>
        ) : (
          filteredOffers.map((offer) => {
            const isAccepted = offer.status === 'Accepted';
            const isPending = offer.status === 'Pending';
            const isDeclined = offer.status === 'Declined';

            return (
              <div
                key={offer.id}
                className={`bg-white rounded-3xl border p-6 transition-all space-y-4 ${isAccepted
                  ? 'border-emerald-300 shadow-sm ring-1 ring-emerald-600/15'
                  : isDeclined
                    ? 'border-stone-200 opacity-60'
                    : 'border-[#E8E2D5] shadow-xs'
                  }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-extrabold text-[#2D5A27] bg-lime-50 px-2 py-0.5 rounded-md border border-lime-200">
                        #{offer.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${isAccepted
                        ? 'bg-emerald-600 text-white'
                        : isDeclined
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-900'
                        }`}>
                        {offer.status === 'Pending' ? 'Pending Buyer Review' : offer.status}
                      </span>
                      {isPending && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                          🔒 {offer.offeredQuantity} kg Reserved Stock
                        </span>
                      )}
                      <span className="text-xs text-stone-400">
                        Submitted: {offer.submittedAt}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#1C2A24]">
                      {offer.cropName} Supply Proposal
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Target Demand: <strong className="text-stone-700">{offer.requirementTitle}</strong>
                    </p>
                    <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                      <span>Buyer: <strong className="text-stone-800">{offer.buyerName}</strong></span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-stone-400" /> {offer.buyerLocation}</span>
                    </p>
                  </div>

                  <div className="flex flex-col items-start sm:items-end justify-between gap-2 text-left sm:text-right">
                    <div>
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                        Total Offer Value
                      </span>
                      <span className="text-xl font-black text-[#2D5A27]">
                        ₹{offer.totalOfferValue.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-stone-600 block mt-0.5">
                        {offer.offeredQuantity} kg @ ₹{offer.offeredPricePerKg}/kg
                      </span>
                    </div>


                  </div>
                </div>

                {/* Notes & Delivery terms */}
                <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Available For Delivery By:</span>
                    <span className="font-bold text-stone-800">{offer.availableDeliveryDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Offered Quality Grade:</span>
                    <span className="font-semibold text-emerald-800">{offer.qualityGrade}</span>
                  </div>
                  {offer.notes && (
                    <p className="text-stone-600 pt-1 border-t border-stone-200/60 mt-1">
                      "{offer.notes}"
                    </p>
                  )}
                </div>

                {/* Accepted Banner */}
                {isAccepted && (
                  <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-emerald-950 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>
                        Offer Accepted by Buyer! Consignment order generated.
                      </span>
                    </div>

                    <button
                      onClick={() => navigateToFarmer('orders')}
                      className="px-4 py-2 bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Manage Order </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
