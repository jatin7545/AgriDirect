import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Sprout, 
  ArrowLeftRight, 
  Bell, 
  Search, 
  Menu, 
  X, 
  User, 
  Tractor, 
  ShoppingBag, 
  LogOut,
  ChevronDown,
  CheckCircle2
} from 'lucide-react';

interface NavbarProps {
  onToggleMobileSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileSidebar }) => {
  const { 
    user, 
    currentRole, 
    switchRole, 
    navigateToBuyer, 
    navigateToFarmer, 
    logout 
  } = useApp();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5] border-b border-[#E8E2D5] px-4 lg:px-6 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Left: Mobile Toggle & Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 rounded-xl text-stone-700 hover:bg-[#EFEAE0] transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div 
            onClick={() => {
              if (currentRole === 'buyer') navigateToBuyer('dashboard');
              else navigateToFarmer('dashboard');
            }}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1B4D3E] flex items-center justify-center text-white shadow-sm group-hover:bg-[#153E32] transition-colors">
              <Sprout className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight text-[#1B4D3E]">AgriDirect</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Direct
                </span>
              </div>
              <p className="text-[10px] text-stone-500 font-medium tracking-wide -mt-0.5 hidden sm:block">
                Farm-to-Business Marketplace
              </p>
            </div>
          </div>
        </div>

        {/* Center: Universal Mode Switcher (Buyer Mode <-> Farmer Mode) */}
        <div className="flex items-center">
          <div className="bg-[#EFEAE0] p-1 rounded-2xl flex items-center gap-1 border border-[#E2D9C8]">
            <button
              onClick={() => switchRole('buyer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                currentRole === 'buyer'
                  ? 'bg-[#1B4D3E] text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Buyer Mode</span>
            </button>

            <button
              onClick={() => {
                if (!user.isFarmerRegistered) {
                  navigateToBuyer('become_a_farmer');
                } else {
                  switchRole('farmer');
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                currentRole === 'farmer'
                  ? 'bg-[#2D5A27] text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
              }`}
            >
              <Tractor className="w-3.5 h-3.5" />
              <span>{user.isFarmerRegistered ? 'Farmer Mode' : 'Become a Farmer'}</span>
            </button>
          </div>
        </div>

        {/* Right: Actions, Notification, Profile */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="p-2 rounded-xl text-stone-600 hover:bg-[#EFEAE0] hover:text-stone-900 transition-colors relative"
              aria-label="View notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-600 ring-2 ring-[#FBF9F5]" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-stone-200 shadow-xl py-3 z-50 animate-in fade-in zoom-in-95">
                <div className="px-4 pb-2 border-b border-stone-100 flex items-center justify-between">
                  <h4 className="font-bold text-sm text-[#1C2A24]">Notifications</h4>
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">3 New</span>
                </div>
                <div className="divide-y divide-stone-50 max-h-72 overflow-y-auto">
                  <div className="p-3 hover:bg-stone-50 transition-colors">
                    <p className="text-xs font-semibold text-stone-800">New Farmer Offer Received</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">Ramesh Patel offered 100 kg Tomatoes at ₹23/kg for #REQ-1042.</p>
                    <span className="text-[10px] text-stone-400 mt-1 block">15 mins ago</span>
                  </div>
                  <div className="p-3 hover:bg-stone-50 transition-colors">
                    <p className="text-xs font-semibold text-stone-800">Order #ORD-8415 Dispatched</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">Truck MH-15-EG-8291 carrying 3,000 kg Red Onions is in transit.</p>
                    <span className="text-[10px] text-stone-400 mt-1 block">2 hours ago</span>
                  </div>
                  <div className="p-3 hover:bg-stone-50 transition-colors">
                    <p className="text-xs font-semibold text-stone-800">Advance Harvest Window Open</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">New Sharbati Wheat harvesting contracts available for pre-booking.</p>
                    <span className="text-[10px] text-stone-400 mt-1 block">Yesterday</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 p-1.5 pl-2 rounded-2xl hover:bg-[#EFEAE0] transition-colors border border-transparent hover:border-[#E2D9C8]"
            >
              <div className="w-8 h-8 rounded-xl bg-[#1B4D3E]/10 border border-[#1B4D3E]/20 flex items-center justify-center text-[#1B4D3E] font-bold text-xs">
                {user.fullName.split(' ').map((n) => n[0]).join('')}
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-bold text-[#1C2A24] leading-none truncate max-w-[120px]">
                  {user.fullName}
                </p>
                <p className="text-[10px] text-stone-500 mt-0.5 leading-none font-medium">
                  {currentRole === 'buyer' ? user.businessName : (user.farmDetails?.farmName || 'Farmer')}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-stone-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-4 py-2.5 border-b border-stone-100">
                  <p className="text-xs font-bold text-[#1C2A24]">{user.fullName}</p>
                  <p className="text-[11px] text-stone-500 truncate">{user.email}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      currentRole === 'buyer' ? 'bg-emerald-50 text-emerald-800' : 'bg-lime-50 text-lime-800'
                    }`}>
                      <CheckCircle2 className="w-3 h-3" />
                      Active: {currentRole === 'buyer' ? 'Buyer Mode' : 'Farmer Mode'}
                    </span>
                  </div>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      if (currentRole === 'buyer') navigateToBuyer('profile');
                      else navigateToFarmer('farmer_profile');
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 flex items-center gap-2"
                  >
                    <User className="w-3.5 h-3.5 text-stone-500" />
                    <span>View Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      switchRole(currentRole === 'buyer' ? 'farmer' : 'buyer');
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 flex items-center gap-2"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-stone-500" />
                    <span>Switch to {currentRole === 'buyer' ? 'Farmer Mode' : 'Buyer Mode'}</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-stone-100">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  );
};
