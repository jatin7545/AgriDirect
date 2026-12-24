import React, { createContext, useContext, useEffect, useState } from 'react';
import { getProducts } from '../api';
import {
  UserProfile,
  UserRole,
  BuyerPage,
  FarmerPage,
  BuyerRequirement,
  FarmerOffer,
  MarketplaceProduct,
  Order,
  OrderStatus,
  FarmDetails,
  ToastNotification,
  PrefilledRequirementData,
  FarmerInventoryItem
} from '../types';
import {
  initialUserProfile,
  initialRequirements,
  initialOffers,
  initialProducts,
  initialOrders,
  initialFarmerInventory
} from '../data/mockData';

interface AppContextType {
  user: UserProfile;
  isLoggedIn: boolean;
  currentRole: UserRole;
  buyerPage: BuyerPage;
  farmerPage: FarmerPage;
  selectedRequirementId: string;
  requirements: BuyerRequirement[];
  offers: FarmerOffer[];
  products: MarketplaceProduct[];
  orders: Order[];
  toasts: ToastNotification[];
  prefilledRequirement: PrefilledRequirementData | null;
  farmerInventory: Record<string, FarmerInventoryItem>;
  getFarmerStock: (cropName: string) => FarmerInventoryItem;

  // Navigation
  setCurrentRole: (role: UserRole) => void;
  switchRole: (role: UserRole) => void;
  navigateToBuyer: (page: BuyerPage, requirementId?: string) => void;
  navigateToFarmer: (page: FarmerPage) => void;
  setSelectedRequirementId: (id: string) => void;

  // Auth / Registration
  login: (email?: string, password?: string) => void;
  signUp: (data: { fullName: string; businessName: string; email: string; phone: string; city: string; state: string }) => void;
  logout: () => void;
  registerFarmer: (details: Omit<FarmDetails, 'farmerName' | 'phone' | 'registeredDate' | 'email'>) => void;
  updateBuyerProfile: (data: Partial<UserProfile>) => void;
  updateFarmerProfile: (details: Partial<FarmDetails>) => void;
  restoreUserFromBackend: (data: any) => void;

  // Actions
  addRequirement: (req: Omit<BuyerRequirement, 'id' | 'bookedQuantity' | 'remainingQuantity' | 'offersCount' | 'status' | 'buyerName' | 'buyerCity' | 'createdAt'>) => string;
  submitFarmerOffer: (offerData: {
    requirementId: string;
    offeredQuantity: number;
    offeredPricePerKg: number;
    availableDeliveryDate: string;
    qualityGrade: string;
    notes: string;
  }) => string;
  acceptOffer: (offerId: string) => boolean;
  declineOffer: (offerId: string) => void;
  cancelFarmerOffer: (offerId: string) => void;
  addProduct: (product: Omit<MarketplaceProduct, 'id' | 'farmerId' | 'farmerName' | 'farmLocation'>, productId: number) => void;
  editProduct: (productId: string, data: Partial<MarketplaceProduct>) => void;
  deleteProduct: (productId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;

  // Marketplace -> Bulk Requirement connector
  sendRequirementFromProduct: (product: MarketplaceProduct) => void;
  clearPrefilledRequirement: () => void;

  // Toast
  showToast: (title: string, message: string, type?: ToastNotification['type']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Requirement 1: The website must always start on the Login / Create Account screen.
  // Do not automatically start with the user already logged in.
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  const [user, setUser] = useState<UserProfile>(initialUserProfile);
  const [currentRole, setCurrentRole] = useState<UserRole>('buyer');
  const [buyerPage, setBuyerPage] = useState<BuyerPage>('dashboard');
  const [farmerPage, setFarmerPage] = useState<FarmerPage>('dashboard');
  const [selectedRequirementId, setSelectedRequirementId] = useState<string>('REQ-1042');

  const [requirements, setRequirements] = useState<BuyerRequirement[]>(initialRequirements);
  const [offers, setOffers] = useState<FarmerOffer[]>(initialOffers);
  const [products, setProducts] = useState<MarketplaceProduct[]>(initialProducts);
  useEffect(() => {
    if (!isLoggedIn) return;

    let cancelled = false;

    const loadProducts = async () => {
      try {
        const data = await getProducts();

        if (!Array.isArray(data)) {
          throw new Error('Unexpected product response');
        }

        const loadedProducts: MarketplaceProduct[] = data.map((p: any) => ({
          id: String(p.product_id),
          name: p.product_name,
          category: p.category,
          farmerId: String(p.farmer_id),
          farmerName: p.farmer_name || '',
          farmLocation: p.location || '',
          availableQuantity: Number(p.available_quantity),
          reservedQuantity: Number(p.reserved_quantity || 0),
          pricePerKg: Number(p.price_per_kg),
          harvestDate: p.harvest_date
            ? new Date(p.harvest_date).toISOString().split('T')[0]
            : '',
          imageUrl: p.image_url || '',
          description: p.description || '',
          isOrganic: p.farming_type === 'Organic',

          // These fields are not returned by the current API.
          variety: p.variety ?? '',
          minOrderQuantity: Number(p.min_order_quantity ?? 100),
          qualityGrade: p.quality_grade ?? 'Grade A',
          packagingType: p.packaging_type ?? '',
        }));

        if (!cancelled) {
          setProducts(loadedProducts);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load products:', error);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [prefilledRequirement, setPrefilledRequirement] = useState<PrefilledRequirementData | null>(null);
  const [farmerInventory, setFarmerInventory] = useState<Record<string, FarmerInventoryItem>>(initialFarmerInventory);

  const getFarmerStock = (cropName: string): FarmerInventoryItem => {
    // Normalization to find matching crop
    const normalized = cropName.trim().toLowerCase();
    const foundKey = Object.keys(farmerInventory).find(
      (k) => k.toLowerCase() === normalized || normalized.includes(k.toLowerCase()) || k.toLowerCase().includes(normalized)
    );
    if (foundKey && farmerInventory[foundKey]) {
      return farmerInventory[foundKey];
    }
    // Default fallback stock for any unlisted crop
    return {
      cropName,
      totalStock: 1300,
      availableQuantity: 1300,
      reservedQuantity: 0,
    };
  };
  const restoreUserFromBackend = (data: any) => {
    const farmerRegistered =
      Boolean(data.is_farmer_registered);

    setUser((prev) => ({
      ...prev,

      id: String(data.user_id),
      fullName: data.full_name || '',
      businessName: data.business_name || '',
      email: data.email || '',
      phone: data.phone || '',
      city: data.city || '',
      state: data.state || '',
      pincode: data.pincode || '',
      deliveryAddress: data.delivery_address || '',

      isFarmerRegistered: farmerRegistered,

      farmDetails: farmerRegistered
        ? {
          farmName: data.farm_name || '',
          farmerName: data.full_name || '',
          phone: data.phone || '',
          email: data.email || '',
          village: data.village || '',
          taluka: data.taluka || '',
          district: data.district || '',
          state: data.farm_state || data.state || '',
          pincode: data.farm_pincode || '',
          farmSize: Number(data.farm_size || 0),
          farmSizeUnit: data.farm_size_unit || 'Acres',

          mainCrops: data.main_crops
            ? data.main_crops
              .split(',')
              .map((crop: string) => crop.trim())
            : [],

          farmingType: data.farming_type || 'Mixed',
          farmDescription: data.farm_description || '',
          registeredDate: 'October 2026'
        }
        : undefined
    }));

    if (data.farmer_id) {
      localStorage.setItem(
        'farmer_id',
        String(data.farmer_id)
      );
    }
  };

  const showToast = (title: string, message: string, type: ToastNotification['type'] = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const switchRole = (newRole: UserRole) => {
    if (newRole === 'farmer' && !user.isFarmerRegistered) {
      setBuyerPage('become_a_farmer');
      showToast('Registration Required', 'Please complete farm registration to activate Farmer Mode.', 'info');
      return;
    }
    setCurrentRole(newRole);
    if (newRole === 'buyer') {
      setBuyerPage('dashboard');
      showToast('Switched to Buyer Mode', 'Browsing requirements and orders as Buyer.');
    } else {
      setFarmerPage('dashboard');
      showToast('Switched to Farmer Mode', 'Managing crops, incoming buyer demands, and active orders.');
    }
  };

  const navigateToBuyer = (page: BuyerPage, requirementId?: string) => {
    if (requirementId) {
      setSelectedRequirementId(requirementId);
    }
    setBuyerPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToFarmer = (page: FarmerPage) => {
    setFarmerPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Requirement 1: Login always enters Buyer Dashboard
  const login = (email?: string, password?: string) => {
    setIsLoggedIn(true);
    setCurrentRole('buyer');
    setBuyerPage('dashboard');
    showToast('Welcome to AgriDirect!', `Signed in as ${user.fullName} (${user.businessName}).`);
  };

  const signUp = (data: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    city: string;
    state: string;
  }) => {
    localStorage.removeItem('farmer_id');
    localStorage.removeItem('selected_requirement_id');

    setUser({
      id: localStorage.getItem('user_id') || '',
      fullName: data.fullName,
      businessName: data.businessName,
      email: data.email,
      phone: data.phone,
      city: data.city,
      state: data.state,
      tradeType: '',
      pincode: '',
      deliveryAddress: '',
      isFarmerRegistered: false,
      farmDetails: undefined,
      memberSince: new Date().toISOString().split('T')[0],
    });

    setCurrentRole('buyer');
    setBuyerPage('dashboard');
    setFarmerPage('dashboard');
    setSelectedRequirementId('');
    setPrefilledRequirement(null);
    setRequirements([]);
    setOffers([]);
    setOrders([]);
    setProducts([]);
    setFarmerInventory({});
    setToasts([]);
    setIsLoggedIn(true);

    showToast(
      'Account Created!',
      `Welcome to AgriDirect, ${data.fullName}! You are in the Buyer Dashboard.`
    );
  };

  const logout = () => {
    localStorage.removeItem('user_id');
    localStorage.removeItem('farmer_id');
    localStorage.removeItem('selected_requirement_id');

    setIsLoggedIn(false);
    setCurrentRole('buyer');
    setBuyerPage('dashboard');
    setFarmerPage('dashboard');
    setSelectedRequirementId('');
    setPrefilledRequirement(null);

    setUser({
      id: '',
      fullName: '',
      businessName: '',
      email: '',
      phone: '',
      city: '',
      state: '',
      tradeType: '',
      pincode: '',
      deliveryAddress: '',
      isFarmerRegistered: false,
      farmDetails: undefined,
      memberSince: '',
    });

    setRequirements([]);
    setOffers([]);
    setOrders([]);
    setProducts([]);
    setFarmerInventory({});
    setToasts([]);

    showToast(
      'Signed Out',
      'You have been signed out.',
      'info'
    );
  };

  // Requirement 2 & 3: Farmer registration reuses Buyer info
  const registerFarmer = (details: Omit<FarmDetails, 'farmerName' | 'phone' | 'registeredDate' | 'email'>) => {
    const fullFarmDetails: FarmDetails = {
      ...details,
      farmerName: user.fullName,
      phone: user.phone,
      email: user.email,
      state: details.state || user.state,
      registeredDate: 'October 2026',
    };

    setUser((prev) => ({
      ...prev,
      isFarmerRegistered: true,
      farmDetails: fullFarmDetails,
    }));

    setCurrentRole('farmer');
    setFarmerPage('dashboard');
    showToast('Farmer Mode Activated!', 'Your farm details are registered. You can now supply crops and switch between Buyer Mode and Farmer Mode anytime.');
  };

  const updateBuyerProfile = (data: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...data }));
    showToast('Profile Updated', 'Your profile details have been saved.');
  };

  const updateFarmerProfile = (details: Partial<FarmDetails>) => {
    if (!user.farmDetails) return;
    setUser((prev) => ({
      ...prev,
      farmDetails: {
        ...prev.farmDetails!,
        ...details,
      },
    }));
    showToast('Farm Profile Updated', 'Your farm details have been updated.');
  };

  // 1. Post Bulk / Advance Requirement
  const addRequirement = (reqData: Omit<BuyerRequirement, 'id' | 'bookedQuantity' | 'remainingQuantity' | 'offersCount' | 'status' | 'buyerName' | 'buyerCity' | 'createdAt'>) => {
    const id = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReq: BuyerRequirement = {
      ...reqData,
      id,
      bookedQuantity: 0,
      remainingQuantity: reqData.requiredQuantity,
      offersCount: 0,
      status: 'Active',
      buyerName: user.businessName || user.fullName,
      buyerCity: `${user.city}, ${user.state}`,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setRequirements((prev) => [newReq, ...prev]);

    if (reqData.isAdvanceBooking) {
      showToast('Advance Booking Requirement Posted', `Your advance booking for ${reqData.cropName} (${reqData.requiredQuantity} ${reqData.unit}) is now live for farmers.`);
    } else {
      showToast('Buyer Requirement Posted', `Bulk requirement for ${reqData.cropName} (${reqData.requiredQuantity} ${reqData.unit}) posted to My Requirements.`);
    }

    return id;
  };

  // 2. Farmer submits an offer with safety validation and inventory reservation
  const submitFarmerOffer = (offerData: {
    requirementId: string;
    offeredQuantity: number;
    offeredPricePerKg: number;
    availableDeliveryDate: string;
    qualityGrade: string;
    notes: string;
  }) => {
    const req = requirements.find((r) => r.id === offerData.requirementId);
    if (!req) return '';

    const currentStock = getFarmerStock(req.cropName);

    // Validation 1: Farmer must not offer more than available stock
    if (offerData.offeredQuantity > currentStock.availableQuantity) {
      showToast(
        'Insufficient Stock',
        `You only have ${currentStock.availableQuantity} kg available.`,
        'warning'
      );
      return '';
    }

    // Validation 2: Farmer must not offer more than the buyer's remaining requirement
    if (offerData.offeredQuantity > req.remainingQuantity) {
      showToast(
        'Offer Exceeds Requirement',
        `Buyer only requires ${req.remainingQuantity} kg more.`,
        'warning'
      );
      return '';
    }

    const id = `OFF-${Math.floor(100 + Math.random() * 900)}`;
    const farmerName = user.farmDetails?.farmerName || user.fullName;
    const farmLoc = user.farmDetails ? `${user.farmDetails.village}, ${user.farmDetails.district}` : `${user.city}, ${user.state}`;

    // Inventory reservation logic:
    // Farmer stock: available decreases, reserved increases
    const newAvailable = currentStock.availableQuantity - offerData.offeredQuantity;
    const newReserved = currentStock.reservedQuantity + offerData.offeredQuantity;

    setFarmerInventory((prev) => ({
      ...prev,
      [currentStock.cropName]: {
        ...currentStock,
        availableQuantity: newAvailable,
        reservedQuantity: newReserved,
      },
    }));

    // Sync matching product in farmer's products inventory
    setProducts((prev) =>
      prev.map((p) => {
        if (p.name.toLowerCase().includes(req.cropName.toLowerCase()) || req.cropName.toLowerCase().includes(p.name.toLowerCase())) {
          return {
            ...p,
            availableQuantity: Math.max(0, p.availableQuantity - offerData.offeredQuantity),
            reservedQuantity: (p.reservedQuantity || 0) + offerData.offeredQuantity,
          };
        }
        return p;
      })
    );

    const newOffer: FarmerOffer = {
      id,
      requirementId: req.id,
      requirementTitle: req.title,
      cropName: req.cropName,
      buyerName: req.buyerName,
      buyerLocation: req.deliveryLocation,
      farmerId: user.id,
      farmerName,
      farmLocation: farmLoc,
      farmerRating: 4.9,
      offeredQuantity: offerData.offeredQuantity,
      offeredPricePerKg: offerData.offeredPricePerKg,
      totalOfferValue: offerData.offeredQuantity * offerData.offeredPricePerKg,
      availableDeliveryDate: offerData.availableDeliveryDate,
      qualityGrade: offerData.qualityGrade,
      notes: offerData.notes,
      status: 'Pending',
      submittedAt: new Date().toISOString().split('T')[0],
      reservedQuantity: offerData.offeredQuantity,
    };

    setOffers((prev) => [newOffer, ...prev]);

    // Update requirement offer count ONLY.
    // IMPORTANT: Buyer Booked Quantity remains unchanged until acceptance.
    setRequirements((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, offersCount: r.offersCount + 1 } : r))
    );

    showToast(
      'Farmer Offer Submitted',
      `Submitted offer for ${offerData.offeredQuantity} kg ${req.cropName}. ${offerData.offeredQuantity} kg moved to Reserved Quantity. Remaining available stock: ${newAvailable} kg.`
    );
    return id;
  };

  // 3. Buyer accepts farmer offer:
  // Converts reserved quantity into confirmed order quantity.
  // Increases buyer Booked Quantity and decreases buyer Remaining Quantity.
  const acceptOffer = (offerId: string): boolean => {
    const offer = offers.find((o) => o.id === offerId);
    if (!offer) return false;

    const req = requirements.find((r) => r.id === offer.requirementId);
    if (!req) return false;

    if (offer.offeredQuantity > req.remainingQuantity) {
      showToast(
        'Offer Exceeds Requirement',
        'This offer exceeds the remaining required quantity.',
        'warning'
      );
      return false;
    }

    const currentStock = getFarmerStock(offer.cropName);
    const reservedToConvert = offer.reservedQuantity || offer.offeredQuantity;

    // Keep deducted from available stock and convert reserved quantity into confirmed order
    setFarmerInventory((prev) => {
      const current = prev[currentStock.cropName] || currentStock;
      return {
        ...prev,
        [currentStock.cropName]: {
          ...current,
          reservedQuantity: Math.max(0, current.reservedQuantity - reservedToConvert),
          totalStock: Math.max(0, current.totalStock - offer.offeredQuantity),
        },
      };
    });

    // Sync matching product
    setProducts((prev) =>
      prev.map((p) => {
        if (p.name.toLowerCase().includes(offer.cropName.toLowerCase()) || offer.cropName.toLowerCase().includes(p.name.toLowerCase())) {
          return {
            ...p,
            reservedQuantity: Math.max(0, (p.reservedQuantity || 0) - reservedToConvert),
          };
        }
        return p;
      })
    );

    const newBooked = req.bookedQuantity + offer.offeredQuantity;
    const newRemaining = Math.max(0, req.requiredQuantity - newBooked);
    const newReqStatus = newRemaining === 0 ? 'Fulfilled' : 'Partially Fulfilled';

    // 1. Update buyer requirement quantities: Booked Quantity increases ONLY now!
    setRequirements((prev) =>
      prev.map((r) =>
        r.id === req.id
          ? {
            ...r,
            bookedQuantity: newBooked,
            remainingQuantity: newRemaining,
            status: newReqStatus,
          }
          : r
      )
    );

    // 2. Generate a new confirmed Order
    const orderNumber = `ORD-${Math.floor(8000 + Math.random() * 1999)}`;
    const newOrder: Order = {
      id: orderNumber,
      orderNumber,
      requirementId: req.id,
      offerId: offer.id,
      buyerName: req.buyerName,
      buyerContact: user.phone,
      deliveryAddress: user.deliveryAddress || req.deliveryLocation,
      farmerName: offer.farmerName,
      farmerContact: '+91 94220 18833',
      farmLocation: offer.farmLocation,
      cropName: req.cropName,
      variety: req.variety,
      quantity: offer.offeredQuantity,
      unitPrice: offer.offeredPricePerKg,
      totalAmount: offer.totalOfferValue,
      status: 'Confirmed',
      orderDate: new Date().toISOString().split('T')[0],
      estimatedDeliveryDate: offer.availableDeliveryDate || req.expectedDeliveryDate,
      isAdvanceBooking: req.isAdvanceBooking,
      statusHistory: [
        {
          status: 'Confirmed',
          timestamp: `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          note: `Buyer accepted farmer offer for ${offer.offeredQuantity} kg at ₹${offer.offeredPricePerKg}/kg.`,
        },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);

    // 3. Update offer status to Accepted
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: 'Accepted', associatedOrderId: orderNumber } : o))
    );

    showToast(
      'Farmer Offer Accepted!',
      `Accepted ${offer.offeredQuantity} kg from ${offer.farmerName}. Booked Quantity: ${newBooked} kg, Remaining: ${newRemaining} kg. Order #${orderNumber} created in My Orders.`
    );

    return true;
  };

  // 4. Buyer rejects/declines offer:
  // Return the reserved quantity to available stock.
  const declineOffer = (offerId: string) => {
    const offer = offers.find((o) => o.id === offerId);
    if (offer && offer.status === 'Pending') {
      const currentStock = getFarmerStock(offer.cropName);
      const releaseQty = offer.reservedQuantity || offer.offeredQuantity;

      setFarmerInventory((prev) => {
        const current = prev[currentStock.cropName] || currentStock;
        return {
          ...prev,
          [currentStock.cropName]: {
            ...current,
            availableQuantity: current.availableQuantity + releaseQty,
            reservedQuantity: Math.max(0, current.reservedQuantity - releaseQty),
          },
        };
      });

      setProducts((prev) =>
        prev.map((p) => {
          if (p.name.toLowerCase().includes(offer.cropName.toLowerCase()) || offer.cropName.toLowerCase().includes(p.name.toLowerCase())) {
            return {
              ...p,
              availableQuantity: p.availableQuantity + releaseQty,
              reservedQuantity: Math.max(0, (p.reservedQuantity || 0) - releaseQty),
            };
          }
          return p;
        })
      );
    }

    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: 'Declined' } : o))
    );
    showToast('Offer Declined', 'The offer was declined. Reserved stock has been released back to available quantity.', 'info');
  };

  // 5. Farmer cancels their pending offer:
  // Return the reserved quantity to available stock.
  const cancelFarmerOffer = (offerId: string) => {
    const offer = offers.find((o) => o.id === offerId);
    if (!offer) return;
    if (offer.status !== 'Pending') {
      showToast('Cannot Cancel', 'This offer has already been accepted or finalized.', 'warning');
      return;
    }

    const currentStock = getFarmerStock(offer.cropName);
    const releaseQty = offer.reservedQuantity || offer.offeredQuantity;

    setFarmerInventory((prev) => {
      const current = prev[currentStock.cropName] || currentStock;
      return {
        ...prev,
        [currentStock.cropName]: {
          ...current,
          availableQuantity: current.availableQuantity + releaseQty,
          reservedQuantity: Math.max(0, current.reservedQuantity - releaseQty),
        },
      };
    });

    setProducts((prev) =>
      prev.map((p) => {
        if (p.name.toLowerCase().includes(offer.cropName.toLowerCase()) || offer.cropName.toLowerCase().includes(p.name.toLowerCase())) {
          return {
            ...p,
            availableQuantity: p.availableQuantity + releaseQty,
            reservedQuantity: Math.max(0, (p.reservedQuantity || 0) - releaseQty),
          };
        }
        return p;
      })
    );

    // Decrement requirement offersCount
    setRequirements((prev) =>
      prev.map((r) => (r.id === offer.requirementId ? { ...r, offersCount: Math.max(0, r.offersCount - 1) } : r))
    );

    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: 'Declined' } : o))
    );

    showToast(
      'Offer Cancelled',
      `Your offer for ${releaseQty} kg ${offer.cropName} was cancelled. ${releaseQty} kg returned to your available stock (${currentStock.availableQuantity + releaseQty} kg available).`,
      'info'
    );
  };

  // 4. Products: Add, Edit, Delete (Farmer inventory)
  const addProduct = (
    prodData: Omit<
      MarketplaceProduct,
      'id' | 'farmerId' | 'farmerName' | 'farmLocation'
    >,
    productId: number
  ) => {
    const id = String(productId);
    const farmerName = user.farmDetails?.farmerName || user.fullName;
    const farmLocation = user.farmDetails
      ? `${user.farmDetails.village}, ${user.farmDetails.district}`
      : `${user.city}, ${user.state}`;

    const newProd: MarketplaceProduct = {
      ...prodData,
      id,
      farmerId: localStorage.getItem('farmer_id') || '',
      farmerName,
      farmLocation,
    };

    setProducts((prev) => [newProd, ...prev]);
    showToast('Product Added', `${prodData.name} (${prodData.availableQuantity} kg) has been added to My Products.`);
  };

  const editProduct = (productId: string, data: Partial<MarketplaceProduct>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...data } : p))
    );
    showToast('Product Updated', 'Product stock, price and details updated successfully.');
  };

  const deleteProduct = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Product Removed', `${prod?.name || 'Product'} has been deleted from your inventory.`, 'info');
  };

  // Requirement 4: Send Requirement from Marketplace (takes buyer to Bulk Order form pre-filled)
  const sendRequirementFromProduct = (product: MarketplaceProduct) => {
    setPrefilledRequirement({
      cropName: product.name.replace(/^(Fresh |Organic |Desi |Nashik |Himachal )/i, ''),
      variety: product.variety,
      category: product.category,
      targetPricePerKg: product.pricePerKg,
      qualityGrade: product.qualityGrade,
      qualitySpecs: product.description,
    });
    setBuyerPage('bulk_order');
    showToast('Requirement Form Pre-filled', `Pre-filled bulk requirement details for ${product.name}. Adjust quantity and submit.`);
  };

  const clearPrefilledRequirement = () => {
    setPrefilledRequirement(null);
  };

  // Update Order Status (Confirmed -> Preparing -> Dispatched -> Delivered)
  const updateOrderStatus = (orderId: string, newStatus: OrderStatus, note?: string) => {
    const now = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const defaultNotes: Record<OrderStatus, string> = {
      Confirmed: 'Order confirmed and scheduled for fulfillment.',
      Preparing: 'Crop harvest, cleaning, grading and packing in progress at farm.',
      Dispatched: 'Packed produce loaded onto freight transport and in transit.',
      Delivered: 'Consignment arrived at delivery location, weighed and verified.',
    };

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            status: newStatus,
            statusHistory: [
              ...o.statusHistory,
              {
                status: newStatus,
                timestamp: now,
                note: note || defaultNotes[newStatus],
              },
            ],
          };
        }
        return o;
      })
    );

    showToast(`Order Status: ${newStatus}`, `Order #${orderId} is now marked as "${newStatus}".`);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isLoggedIn,
        currentRole,
        buyerPage,
        farmerPage,
        selectedRequirementId,
        requirements,
        offers,
        products,
        orders,
        toasts,
        prefilledRequirement,
        setCurrentRole,
        switchRole,
        navigateToBuyer,
        navigateToFarmer,
        setSelectedRequirementId,
        login,
        signUp,
        logout,
        registerFarmer,
        restoreUserFromBackend,
        updateBuyerProfile,
        updateFarmerProfile,
        addRequirement,
        submitFarmerOffer,
        acceptOffer,
        declineOffer,
        cancelFarmerOffer,
        farmerInventory,
        getFarmerStock,
        addProduct,
        editProduct,
        deleteProduct,
        updateOrderStatus,
        sendRequirementFromProduct,
        clearPrefilledRequirement,
        showToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
