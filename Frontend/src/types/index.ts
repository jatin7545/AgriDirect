export type UserRole = 'buyer' | 'farmer';

export type BuyerPage = 
  | 'dashboard'
  | 'marketplace'
  | 'bulk_order'
  | 'advance_booking'
  | 'my_requirements'
  | 'requirement_offers'
  | 'my_orders'
  | 'profile'
  | 'become_a_farmer';

export type FarmerPage = 
  | 'dashboard'
  | 'buyer_requirements'
  | 'my_offers'
  | 'my_products'
  | 'orders'
  | 'farmer_profile'
  | 'farmer_registration';

export type PageId = BuyerPage | FarmerPage;

export interface FarmDetails {
  farmName: string;
  farmerName: string;
  phone: string;
  email?: string;
  village: string;
  taluka?: string;
  tehsil?: string;
  district: string;
  state?: string;
  pincode?: string;
  farmSize?: number;
  farmSizeUnit?: 'Acres' | 'Hectares' | 'Bigha';
  landSizeAcres?: number;
  mainCrops?: string[];
  primaryCrops?: string[];
  farmingType?: 'Organic' | 'Conventional' | 'Mixed';
  soilType?: string;
  irrigationSource?: string;
  farmDescription?: string;
  bankAccount?: string;
  ifscCode?: string;
  upiId?: string;
  isKisanCreditCardHolder?: boolean;
  verificationDocumentName?: string;
  registeredDate: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  gstNumber?: string;
  tradeType: string;
  city: string;
  state: string;
  pincode: string;
  deliveryAddress: string;
  isFarmerRegistered: boolean;
  farmDetails?: FarmDetails;
  memberSince: string;
}

export interface BuyerRequirement {
  id: string;
  title: string;
  cropName: string;
  variety: string;
  category: 'Vegetables' | 'Grains' | 'Fruits' | 'Pulses' | 'Spices' | 'Oilseeds';
  requiredQuantity: number; // in kg
  bookedQuantity: number;   // in kg
  remainingQuantity: number;// in kg
  unit: string;             // kg, quintal, MT
  targetPricePerKg: number; // ₹/kg
  deliveryLocation: string;
  expectedDeliveryDate: string;
  qualityGrade: 'Grade A' | 'Standard' | 'Premium' | 'Organic';
  qualitySpecs: string;
  paymentTerms: string;
  isAdvanceBooking: boolean;
  advanceBookingDetails?: {
    expectedHarvestMonth: string;
    preBookingTokenPercent: number;
    fulfillmentWindowDays: number;
  };
  status: 'Active' | 'Partially Fulfilled' | 'Fulfilled' | 'Closed';
  offersCount: number;
  buyerName: string;
  buyerCity: string;
  createdAt: string;
}

export interface FarmerInventoryItem {
  cropName: string;
  totalStock: number;
  availableQuantity: number;
  reservedQuantity: number;
}

export interface FarmerOffer {
  id: string;
  requirementId: string;
  requirementTitle: string;
  cropName: string;
  buyerName: string;
  buyerLocation: string;
  farmerId: string;
  farmerName: string;
  farmLocation: string;
  farmerRating: number;
  offeredQuantity: number; // in kg (can be partial)
  offeredPricePerKg: number; // ₹/kg
  totalOfferValue: number; // offeredQuantity * offeredPricePerKg
  availableDeliveryDate: string;
  qualityGrade: string;
  notes: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  submittedAt: string;
  associatedOrderId?: string;
  reservedQuantity?: number;
}

export interface MarketplaceProduct {
  id: string;
  name: string;
  category: 'Vegetables' | 'Grains' | 'Fruits' | 'Pulses' | 'Spices' | 'Oilseeds';
  variety: string;
  farmerId: string;
  farmerName: string;
  farmLocation: string;
  pricePerKg: number;
  availableQuantity: number; // in kg
  reservedQuantity?: number; // in kg
  minOrderQuantity: number; // in kg
  harvestDate: string;
  qualityGrade: 'Grade A' | 'Standard' | 'Premium' | 'Organic';
  imageUrl: string;
  isOrganic: boolean;
  description: string;
  packagingType: string;
}

export type OrderStatus = 'Confirmed' | 'Preparing' | 'Dispatched' | 'Delivered';

export interface Order {
  id: string;
  orderNumber: string; // e.g. ORD-8421
  requirementId?: string;
  offerId?: string;
  buyerName: string;
  buyerContact: string;
  deliveryAddress: string;
  farmerName: string;
  farmerContact: string;
  farmLocation: string;
  cropName: string;
  variety: string;
  quantity: number; // in kg
  unitPrice: number; // ₹/kg
  totalAmount: number; // in ₹
  status: OrderStatus;
  orderDate: string;
  estimatedDeliveryDate: string;
  isAdvanceBooking: boolean;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

export interface PrefilledRequirementData {
  cropName: string;
  variety: string;
  category: 'Vegetables' | 'Grains' | 'Fruits' | 'Pulses' | 'Spices' | 'Oilseeds';
  targetPricePerKg: number;
  qualityGrade: 'Grade A' | 'Standard' | 'Premium' | 'Organic';
  qualitySpecs?: string;
}
