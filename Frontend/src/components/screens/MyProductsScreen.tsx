import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { addProduct as addProductApi, updateProduct as updateProductApi, deleteProduct as deleteProductApi } from '../../api';
import { MarketplaceProduct } from '../../types';
import {
  Boxes,
  PlusCircle,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  MapPin,
  Store,
  Layers,
  Image as ImageIcon
} from 'lucide-react';

export const MyProductsScreen: React.FC = () => {
  const {
    products,
    addProduct: addProductLocal,
    editProduct,
    deleteProduct,
    user
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MarketplaceProduct | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  // Form states for Add / Edit
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'Vegetables' | 'Grains' | 'Fruits' | 'Pulses' | 'Spices' | 'Oilseeds'>('Vegetables');
  const [variety, setVariety] = useState('');
  const [pricePerKg, setPricePerKg] = useState<number>(25);
  const [availableQuantity, setAvailableQuantity] = useState<number>(1000);
  const [minOrderQuantity, setMinOrderQuantity] = useState<number>(100);
  const [harvestDate, setHarvestDate] = useState('2026-10-01');
  const [qualityGrade, setQualityGrade] = useState<'Grade A' | 'Standard' | 'Premium' | 'Organic'>('Grade A');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [isOrganic, setIsOrganic] = useState(false);
  const [description, setDescription] = useState('');
  const [packagingType, setPackagingType] = useState('20 kg crates');

  const sampleImages = [
    { label: 'Tomatoes', url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80' },
    { label: 'Onions', url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80' },
    { label: 'Wheat', url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80' },
    { label: 'Apples', url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80' },
    { label: 'Pulses', url: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=800&q=80' },
    { label: 'Chillies', url: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80' },
  ];

  const handleOpenAdd = () => {
    setName('');
    setCategory('Vegetables');
    setVariety('Grade A Fresh');
    setPricePerKg(25);
    setAvailableQuantity(1000);
    setMinOrderQuantity(100);
    setHarvestDate(new Date().toISOString().split('T')[0]);
    setQualityGrade('Grade A');
    setImageUrl(sampleImages[0].url);
    setCustomImageUrl('');
    setIsOrganic(false);
    setDescription('Farm-fresh harvest, sorted and graded at farm gate.');
    setPackagingType('20 kg crates');
    setShowAddModal(true);
  };

  const handleOpenEdit = (prod: MarketplaceProduct) => {
    setEditingProduct(prod);
    setName(prod.name);
    setCategory(prod.category);
    setVariety(prod.variety);
    setPricePerKg(prod.pricePerKg);
    setAvailableQuantity(prod.availableQuantity);
    setMinOrderQuantity(prod.minOrderQuantity);
    setHarvestDate(prod.harvestDate);
    setQualityGrade(prod.qualityGrade);
    const isPreset = sampleImages.some(img => img.url === prod.imageUrl);

    setImageUrl(isPreset ? prod.imageUrl : sampleImages[0].url);
    setCustomImageUrl(isPreset ? '' : prod.imageUrl);
    setIsOrganic(prod.isOrganic);
    setDescription(prod.description);
    setPackagingType(prod.packagingType);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalImageUrl = customImageUrl.trim() || imageUrl;
    const farmerId = localStorage.getItem('farmer_id');

    if (!farmerId) {
      alert('Farmer ID not found. Please log in again.');
      return;
    }

    if (editingProduct) {
      try {
        const productId = Number(editingProduct.id);

        if (!Number.isInteger(productId) || productId <= 0) {
          alert('Invalid product ID. Please refresh and try again.');
          return;
        }

        await updateProductApi(productId, {
          farmer_id: Number(farmerId),
          product_name: name,
          category,
          available_quantity: availableQuantity,
          unit: 'kg',
          price_per_kg: pricePerKg,
          harvest_date: harvestDate || null,
          location: editingProduct.farmLocation,
          farming_type: isOrganic ? 'Organic' : 'Conventional',
          image_url: finalImageUrl,
          description,
          variety,
          min_order_quantity: minOrderQuantity,
          quality_grade: qualityGrade,
          packaging_type: packagingType,

        });

        editProduct(editingProduct.id, {
          name,
          category,
          variety,
          pricePerKg,
          availableQuantity,
          minOrderQuantity,
          harvestDate,
          qualityGrade,
          imageUrl: finalImageUrl,
          isOrganic,
          description,
          packagingType,
        });

        setEditingProduct(null);
      } catch (error: any) {
        alert(error.message || 'Failed to update product');
      }

      return;
    }

    try {
      const farmLocation = user.farmDetails
        ? `${user.farmDetails.village}, ${user.farmDetails.district}, ${user.farmDetails.state || user.state}`
        : `${user.city}, ${user.state}`;

      const response = await addProductApi({
        farmer_id: Number(farmerId),
        product_name: name,
        category,
        available_quantity: availableQuantity,
        unit: 'kg',
        price_per_kg: pricePerKg,
        harvest_date: harvestDate || null,
        location: farmLocation,
        farming_type: isOrganic ? 'Organic' : 'Conventional',
        image_url: finalImageUrl,
        description,
        variety,
        min_order_quantity: minOrderQuantity,
        quality_grade: qualityGrade,
        packaging_type: packagingType,

      });

      addProductLocal({
        name,
        category,
        variety,
        pricePerKg,
        availableQuantity,
        minOrderQuantity,
        harvestDate,
        qualityGrade,
        imageUrl: finalImageUrl,
        isOrganic,
        description,
        packagingType,
      }, response.product_id);

      setShowAddModal(false);
      alert(response.message);
    } catch (error: any) {
      alert(error.message || 'Failed to add product');
    }
  };
  const currentFarmerId = localStorage.getItem('farmer_id');

  const myProducts = currentFarmerId
    ? products.filter(
      (product) => String(product.farmerId) === currentFarmerId
    )
    : [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Farm Inventory
            </span>
            <span className="text-xs text-stone-500 font-medium">Direct Marketplace Listings</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">
            My Listed Products
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Manage your harvest inventory, update pricing per kg, and list new crops visible to buyers nationwide
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Product List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {myProducts.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
            <Boxes className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-800">No products listed in your inventory</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              Add your harvested or upcoming produce to start receiving direct buyer orders.
            </p>
            <button
              onClick={handleOpenAdd}
              className="mt-4 px-4 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold"
            >
              Add Your First Product
            </button>
          </div>
        ) : (
          myProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-3xl border border-[#E8E2D5] overflow-hidden shadow-xs hover:border-[#2D5A27]/40 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Image */}
                <div className="relative h-44 w-full overflow-hidden bg-stone-100">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs">
                      {product.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-700 text-white">
                      {product.qualityGrade}
                    </span>
                    {product.isOrganic && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-600 text-white">
                        Organic
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-white/90 text-[10px] font-semibold text-stone-700">
                    ID: {product.id}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-bold text-base text-[#1C2A24] leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-xs text-stone-500 font-medium mb-3">
                    {product.variety}
                  </p>

                  <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-4">
                    {product.description}
                  </p>

                  {/* Price & Stock Card */}
                  <div className="grid grid-cols-2 gap-2 p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC]">
                    <div>
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Price</span>
                      <span className="text-lg font-black text-[#2D5A27]">₹{product.pricePerKg} <span className="text-xs font-normal text-stone-500">/ kg</span></span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Available</span>
                      <span className="text-sm font-bold text-stone-800">{product.availableQuantity.toLocaleString()} kg</span>
                      {Boolean(product.reservedQuantity) && (
                        <span className="text-[10px] text-amber-700 font-semibold block">
                          ({product.reservedQuantity} kg reserved)
                        </span>
                      )}
                      <span className="text-[10px] text-stone-400 block">Min: {product.minOrderQuantity} kg</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Edit / Delete Buttons */}
              <div className="px-5 pb-5 pt-0 flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(product)}
                  className="flex-1 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Product</span>
                </button>
                <button
                  onClick={() => setDeletingProductId(product.id)}
                  className="p-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors"
                  aria-label="Delete product"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {(showAddModal || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-2xl max-w-xl w-full p-6 sm:p-8 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setShowAddModal(false);
                setEditingProduct(null);
              }}
              className="absolute top-5 right-5 p-1.5 rounded-full text-stone-400 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                {editingProduct ? 'Edit Produce' : 'Add New Produce Listing'}
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-[#1C2A24] mb-4">
              {editingProduct ? `Edit ${editingProduct.name}` : 'List Farm Produce on Marketplace'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Product Title</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Nashik Red Onions (Garva)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Grains">Grains</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Pulses">Pulses</option>
                    <option value="Spices">Spices</option>
                    <option value="Oilseeds">Oilseeds</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Variety / Size</label>
                  <input
                    type="text"
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    required
                    placeholder="e.g. Garva Red 50mm+"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Price per kg (₹)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={1}
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold focus:outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Stock (kg)</label>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={availableQuantity}
                    onChange={(e) => setAvailableQuantity(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold focus:outline-none bg-[#FAF8F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Min. Order (kg)</label>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={minOrderQuantity}
                    onChange={(e) => setMinOrderQuantity(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Quality Grade</label>
                  <select
                    value={qualityGrade}
                    onChange={(e) => setQualityGrade(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  >
                    <option value="Grade A">Grade A</option>
                    <option value="Premium">Premium</option>
                    <option value="Standard">Standard</option>
                    <option value="Organic">Organic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Packaging Type</label>
                  <input
                    type="text"
                    value={packagingType}
                    onChange={(e) => setPackagingType(e.target.value)}
                    placeholder="e.g. 50 kg mesh bags"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                  />
                </div>
              </div>

              {/* Sample image picker */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">Photo Preset</label>
                <div className="flex flex-wrap gap-2">
                  {sampleImages.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${imageUrl === img.url
                        ? 'border-[#2D5A27] bg-lime-50 text-emerald-900 font-bold'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                    >
                      <span>{img.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label
                  htmlFor="product-image-url"
                  className="block text-xs font-bold text-stone-700 mb-1"
                >
                  Product Image URL (optional)
                </label>

                <input
                  id="product-image-url"
                  type="url"
                  pattern="https?://.+"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="https://example.com/product-photo.jpg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />

                <p className="text-xs text-stone-500 mt-1">
                  Leave empty to use the selected photo preset.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Crop Description
                </label>

                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe farm origin, taste, shelf-life, and harvesting method..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"
                />
              </div>


              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProduct(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingProduct ? 'Save Changes' : 'Publish Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingProductId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xl max-w-sm w-full p-6 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-[#1C2A24] mb-1">
              Delete Product Listing?
            </h3>
            <p className="text-xs text-stone-500 mb-5 leading-relaxed">
              This will remove the product from your inventory and the marketplace. This action cannot be undone.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDeletingProductId(null)}
                className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!deletingProductId) return;

                  const farmerId = Number(localStorage.getItem('farmer_id'));
                  const productId = Number(deletingProductId);

                  if (
                    !Number.isInteger(farmerId) || farmerId <= 0 ||
                    !Number.isInteger(productId) || productId <= 0
                  ) {
                    alert('Invalid farmer or product ID. Please refresh and log in again.');
                    return;
                  }

                  try {
                    await deleteProductApi(productId, farmerId);

                    deleteProduct(deletingProductId);
                    setDeletingProductId(null);
                  } catch (error: any) {
                    alert(error.message || 'Failed to remove product');
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
