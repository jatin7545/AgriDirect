import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { loginUser, signupUser } from '../../api';
import {
  Sprout,
  ArrowRight,
  ShieldCheck,
  Lock,
  Mail,
  Phone,
  User,
  Building2,
  MapPin,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export const LoginSignUpScreen: React.FC = () => {
  const { login, signUp, restoreUserFromBackend } = useApp();
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await loginUser(email, password);

      localStorage.setItem(
        'agridirect_user',
        JSON.stringify(response.user)
      );

      localStorage.setItem(
        'user_id',
        String(response.user.user_id)
      );

      if (response.user.farmer_id) {
        localStorage.setItem(
          'farmer_id',
          String(response.user.farmer_id)
        );
      }

      // First mark user as logged in
      login(email, password);

      // Then restore real backend/MySQL user data
      restoreUserFromBackend(response.user);

    } catch (error: any) {
      alert(error.message || 'Login failed');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await signupUser({
        full_name: fullName,
        business_name: businessName,
        email: email,
        phone: phone,
        password: password,
        city: city,
        state: state
      });

      localStorage.setItem(
        'user_id',
        String(response.user_id)
      );
      localStorage.removeItem('farmer_id');
      localStorage.removeItem('selected_requirement_id');

      signUp({
        fullName,
        businessName,
        email,
        phone,
        city,
        state
      });

    } catch (error: any) {
      alert(error.message || 'Account creation failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] flex flex-col justify-between">
      {/* Top Header */}
      <header className="px-6 py-4 border-b border-[#E8E2D5] bg-[#FBF9F5]/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#1B4D3E] flex items-center justify-center text-white shadow-sm">
              <Sprout className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-[#1B4D3E]">AgriDirect</span>
              <p className="text-[11px] text-stone-500 font-medium">Agricultural Marketplace</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-stone-600 bg-white px-3 py-1.5 rounded-full border border-stone-200 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Verified Agricultural Marketplace</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16">

        {/* Left Hero Card */}
        <div className="flex-1 max-w-xl text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-4 border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Connect with Verified Indian Farmers</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#16251E] tracking-tight leading-tight mb-4">
            Farm-to-Business <span className="text-[#1B4D3E]">Agricultural Marketplace</span>
          </h1>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
            Post bulk requirements, receive farmer offers with partial quantity fulfillment, lock advance crop bookings, and procure fresh farm produce.
          </p>

          {/* Value Props */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-2">
            <div className="p-3.5 bg-white rounded-xl border border-[#E8E2D5] shadow-xs flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Partial Fulfillment</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">Multiple farmers can supply your requirement in parts.</p>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#E8E2D5] shadow-xs flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Advance Harvest Booking</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">Lock pre-harvest bookings with verified farmers.</p>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#E8E2D5] shadow-xs flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Unified Account</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">Start in Buyer Mode and activate Farmer Mode from your profile.</p>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#E8E2D5] shadow-xs flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Live Order Tracking</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">Confirmed → Preparing → Dispatched → Delivered.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E8E2D5] shadow-xl p-6 sm:p-8">
          {/* Sign In vs Sign Up Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F2EDE2] border border-[#E5DEC9] mb-6">
            <button
              onClick={() => setActiveTab('signin')}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${activeTab === 'signin'
                ? 'bg-white text-[#1B4D3E] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
                }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('signup')}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${activeTab === 'signup'
                ? 'bg-white text-[#1B4D3E] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
                }`}
            >
              Create Account
            </button>
          </div>

          {activeTab === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Email / Mobile Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="name@business.com or mobile"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-stone-700">Password</label>
                  <span className="text-[11px] text-emerald-800 font-semibold cursor-pointer hover:underline">
                    Forgot Password?
                  </span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="Enter password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue to AgriDirect</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-stone-500 pt-2">
                By continuing, you agree to AgriDirect’s marketplace terms and guidelines.
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Business / Firm Name</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="e.g. GreenGro Mart"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="email@work.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="+91 Mobile"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Password
                </label>

                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="Create password"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"
                    placeholder="State"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-3 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-stone-500 pt-1">
                Every account opens in Buyer Mode. Farmer Mode can be activated anytime from your profile.
              </p>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-[#E8E2D5] bg-[#F7F4EB] text-center text-xs text-stone-500">
        © 2026 AgriDirect Platforms. Transparent agricultural marketplace across India.
      </footer>
    </div>
  );
};
