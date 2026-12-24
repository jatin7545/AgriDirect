import React from 'react';
import { useApp } from '../../context/AppContext';
import { BuyerPage, FarmerPage } from '../../types';
import { 
  LayoutDashboard, 
  Store, 
  PlusCircle, 
  CalendarClock, 
  ClipboardList, 
  PackageCheck, 
  UserCircle2, 
  Tractor, 
  Handshake, 
  Boxes, 
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { 
    currentRole, 
    buyerPage, 
    farmerPage, 
    navigateToBuyer, 
    navigateToFarmer,
    switchRole,
    user 
  } = useApp();

  const buyerNavItems: { id: BuyerPage; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'marketplace', label: 'Marketplace', icon: <Store className="w-4 h-4" /> },
    { id: 'bulk_order', label: 'Bulk Order', icon: <PlusCircle className="w-4 h-4" />, badge: 'Post' },
    { id: 'advance_booking', label: 'Advance Booking', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'my_requirements', label: 'My Requirements', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'my_orders', label: 'My Orders', icon: <PackageCheck className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <UserCircle2 className="w-4 h-4" /> },
  ];

  const farmerNavItems: { id: FarmerPage; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Farmer Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'buyer_requirements', label: 'Buyer Requirements', icon: <ClipboardList className="w-4 h-4" />, badge: 'Active' },
    { id: 'my_offers', label: 'My Offers', icon: <Handshake className="w-4 h-4" /> },
    { id: 'my_products', label: 'My Products', icon: <Boxes className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <PackageCheck className="w-4 h-4" /> },
    { id: 'farmer_profile', label: 'Farmer Profile', icon: <UserCircle2 className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-[61px] z-50 lg:z-20 h-screen lg:h-[calc(100vh-61px)] w-64 bg-[#FBF9F5] border-r border-[#E8E2D5] flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Navigation list */}
        <div className="p-4 flex-1 overflow-y-auto">
          {/* Header indicator */}
          <div className="mb-4 px-3 py-2 rounded-xl bg-[#F2EDE2] border border-[#E5DEC9] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${currentRole === 'buyer' ? 'bg-[#1B4D3E]' : 'bg-[#2D5A27]'} animate-pulse`} />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C2A24]">
                {currentRole === 'buyer' ? 'Buyer Workspace' : 'Farmer Workspace'}
              </span>
            </div>
            <span className="text-[10px] font-semibold text-stone-500 bg-white/70 px-1.5 py-0.5 rounded-md">
              v2.0
            </span>
          </div>

          <nav className="space-y-1">
            {currentRole === 'buyer' ? (
              buyerNavItems.map((item) => {
                const isActive = buyerPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      navigateToBuyer(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                      isActive
                        ? 'bg-[#1B4D3E] text-white shadow-xs'
                        : 'text-stone-700 hover:bg-[#F2EDE2] hover:text-[#1B4D3E]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={isActive ? 'text-emerald-300' : 'text-stone-500'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-emerald-800 text-emerald-100'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              farmerNavItems.map((item) => {
                const isActive = farmerPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      navigateToFarmer(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                      isActive
                        ? 'bg-[#2D5A27] text-white shadow-xs'
                        : 'text-stone-700 hover:bg-[#F2EDE2] hover:text-[#2D5A27]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={isActive ? 'text-lime-300' : 'text-stone-500'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-lime-900 text-lime-200'
                            : 'bg-lime-100 text-lime-900'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </nav>
        </div>

        {/* Bottom Mode Switch & Status Card */}
        <div className="p-4 border-t border-[#E8E2D5] bg-[#F7F4EB]">
          {currentRole === 'buyer' ? (
            user.isFarmerRegistered ? (
              <div className="p-3 bg-white rounded-xl border border-[#E2D9C8] shadow-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold text-stone-700 flex items-center gap-1.5">
                    <Tractor className="w-3.5 h-3.5 text-emerald-700" />
                    Farmer Account Ready
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                    Active
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 mb-2.5 leading-snug">
                  {user.farmDetails?.farmName || 'Kisan Farm Portal'}
                </p>
                <button
                  onClick={() => switchRole('farmer')}
                  className="w-full flex items-center justify-center gap-1.5 bg-[#2D5A27] hover:bg-[#23471E] text-white text-xs font-bold py-2 rounded-lg transition-colors shadow-xs"
                >
                  <span>Go to Farmer Mode</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-3 bg-gradient-to-br from-emerald-50 to-lime-50 rounded-xl border border-emerald-200 shadow-xs">
                <div className="flex items-center gap-1.5 mb-1 text-emerald-900 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Grow & Supply Crops?</span>
                </div>
                <p className="text-[11px] text-emerald-800/80 mb-2.5 leading-snug">
                  Activate Farmer Mode on this account to list products & fulfill buyer requirements.
                </p>
                <button
                  onClick={() => {
                    navigateToBuyer('become_a_farmer');
                    onCloseMobile();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold py-2 rounded-lg transition-colors shadow-xs"
                >
                  <span>Become a Farmer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          ) : (
            <div className="p-3 bg-white rounded-xl border border-[#E2D9C8] shadow-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-stone-700 flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />
                  Buyer Account
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                  Linked
                </span>
              </div>
              <p className="text-[11px] text-stone-500 mb-2.5 leading-snug">
                {user.businessName}
              </p>
              <button
                onClick={() => switchRole('buyer')}
                className="w-full flex items-center justify-center gap-1.5 bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold py-2 rounded-lg transition-colors shadow-xs"
              >
                <span>Go to Buyer Mode</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
