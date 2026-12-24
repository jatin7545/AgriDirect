import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MarketplaceProduct } from '../../types';
import { 
  Search, 
  MapPin, 
  X, 
  Calendar,
  ArrowRight,
  ShieldCheck,
  Store,
  Info,
  Package,
  Layers
} from 'lucide-react';

export const MarketplaceScreen: React.FC = () => {
  const { products, sendRequirementFromProduct, navigateToBuyer } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedGrade, setSelectedGrade] = useState<string>('All');
  const [organicOnly, setOrganicOnly] = useState<boolean>(false);

  // View Details Modal state
  const [selectedProductForDetails, setSelectedProductForDetails] = useState<MarketplaceProduct | null>(null);

  const categories = ['All', 'Vegetables', 'Grains', 'Fruits', 'Pulses', 'Spices'];

  // Filter products
  const filteredProducts = products.filter((prod) => {
    const matchesSearch = 
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.variety.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.farmLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.farmerName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    const matchesGrade = selectedGrade === 'All' || prod.qualityGrade === selectedGrade;
    const matchesOrganic = !organicOnly || prod.isOrganic;

    return matchesSearch && matchesCategory && matchesGrade && matchesOrganic;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Produce Directory
            </span>
            <span className="text-xs text-stone-500 font-medium">B2B Wholesale Procurement</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
            Browse Farm Fresh Produce
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Verified farm-harvested crops. Send a requirement to receive competitive farmer supply offers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateToBuyer('bulk_order')}
            className="px-4 py-2 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            <span>Need Custom Quantity? Post Requirement</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#E8E2D5] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by crop name, variety (e.g. Red Onion, Sharbati Wheat), location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Grade filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-stone-600 whitespace-nowrap">Grade:</label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
            >
              <option value="All">All Grades</option>
              <option value="Grade A">Grade A</option>
              <option value="Premium">Premium</option>
              <option value="Organic">Organic</option>
            </select>

            <button
              onClick={() => setOrganicOnly(!organicOnly)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                organicOnly
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              🌱 Organic Only
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none border-t border-stone-100">
          <span className="text-xs font-bold text-stone-400 pr-2 shrink-0">Category:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all ${
                selectedCategory === cat
                  ? 'bg-[#1B4D3E] text-white shadow-2xs'
                  : 'bg-[#F2EDE2] text-stone-700 hover:bg-[#EAE3D4]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
            <Store className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-800">No products matching your search</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              Try adjusting your category or grade filters, or post a custom Bulk Requirement to invite farmers to supply you.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedGrade('All');
                setOrganicOnly(false);
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-3xl border border-[#E8E2D5] overflow-hidden shadow-xs hover:border-[#1B4D3E]/40 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Image & Badges */}
                <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs">
                      {product.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-700 text-white shadow-2xs">
                      {product.qualityGrade}
                    </span>
                    {product.isOrganic && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-600 text-white shadow-2xs">
                        Organic Certified
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-white/90 text-[10px] font-semibold text-stone-700 backdrop-blur-xs">
                    Harvest: {product.harvestDate}
                  </div>
                </div>

                {/* Details */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-extrabold text-base text-[#1C2A24] leading-snug">
                      {product.name}
                    </h3>
                  </div>
                  <p className="text-xs text-stone-500 font-medium mb-3">
                    Variety: {product.variety}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-stone-600 mb-3.5 bg-stone-50 px-2.5 py-1.5 rounded-xl border border-stone-100">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate">{product.farmLocation}</span>
                  </div>

                  <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-4">
                    {product.description}
                  </p>

                  {/* Pricing and Stock info */}
                  <div className="grid grid-cols-2 gap-2 p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                    <div>
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Price</span>
                      <span className="text-lg font-black text-[#1B4D3E]">₹{product.pricePerKg} <span className="text-xs font-normal text-stone-500">/ kg</span></span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">In Stock</span>
                      <span className="text-sm font-bold text-stone-800">{product.availableQuantity.toLocaleString()} kg</span>
                      <span className="text-[10px] text-stone-400 block">Min: {product.minOrderQuantity} kg</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons: View Details & Send Requirement only */}
              <div className="px-5 pb-5 pt-0 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProductForDetails(product)}
                  className="py-2.5 px-3 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Info className="w-3.5 h-3.5 text-stone-500" />
                  <span>View Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => sendRequirementFromProduct(product)}
                  className="py-2.5 px-3 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5"
                >
                  <span>Send Requirement</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Product Details Modal (Direct Ordering is disabled in AgriDirect) */}
      {selectedProductForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-2xl max-w-lg w-full p-6 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedProductForDetails(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Produce Header */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                {selectedProductForDetails.category} Produce
              </span>
              <span className="text-xs font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                {selectedProductForDetails.qualityGrade}
              </span>
              {selectedProductForDetails.isOrganic && (
                <span className="text-xs font-bold text-lime-800 bg-lime-100 px-2 py-0.5 rounded-full">
                  Organic Certified
                </span>
              )}
            </div>

            <h3 className="text-xl font-extrabold text-[#1C2A24] mb-1">
              {selectedProductForDetails.name}
            </h3>
            <p className="text-xs text-stone-500 mb-4 flex items-center gap-1.5">
              <span>Variety: <strong>{selectedProductForDetails.variety}</strong></span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                {selectedProductForDetails.farmLocation}
              </span>
            </p>

            {/* Image */}
            <div className="relative h-44 w-full rounded-2xl overflow-hidden mb-4 bg-stone-100">
              <img
                src={selectedProductForDetails.imageUrl}
                alt={selectedProductForDetails.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[11px] font-semibold backdrop-blur-xs">
                Harvest Date: {selectedProductForDetails.harvestDate}
              </div>
            </div>

            {/* Produce Specifications */}
            <div className="space-y-3 mb-5">
              <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-stone-500 block text-[10px] uppercase font-bold">Price</span>
                  <span className="text-base font-black text-[#1B4D3E]">
                    ₹{selectedProductForDetails.pricePerKg} <span className="text-xs font-normal text-stone-500">/ kg</span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-stone-500 block text-[10px] uppercase font-bold">Available In Stock</span>
                  <span className="text-base font-extrabold text-stone-900">
                    {selectedProductForDetails.availableQuantity.toLocaleString()} kg
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px] uppercase font-bold">Minimum Requirement</span>
                  <span className="font-semibold text-stone-800">{selectedProductForDetails.minOrderQuantity} kg</span>
                </div>
                <div className="text-right">
                  <span className="text-stone-500 block text-[10px] uppercase font-bold">Packaging</span>
                  <span className="font-semibold text-stone-800">{selectedProductForDetails.packagingType}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-stone-700 mb-1">Crop Description & Quality:</h4>
                <p className="text-xs text-stone-600 leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-100">
                  {selectedProductForDetails.description}
                </p>
              </div>

              {/* AgriDirect Flow Explainer */}
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200/80 text-[11px] text-emerald-950 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Direct Order Disabled:</strong> On AgriDirect, guaranteed transactions occur through requirements and farmer offers (Buyer posts Requirement → Farmer submits Offer → Buyer accepts Offer → Order created).
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedProductForDetails(null)}
                className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-bold transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const product = selectedProductForDetails;
                  setSelectedProductForDetails(null);
                  sendRequirementFromProduct(product);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Send Requirement</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
