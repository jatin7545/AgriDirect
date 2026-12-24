import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { ToastContainer } from './components/common/ToastContainer';

// Screens
import { LoginSignUpScreen } from './components/screens/LoginSignUpScreen';
import { BuyerDashboardScreen } from './components/screens/BuyerDashboardScreen';
import { MarketplaceScreen } from './components/screens/MarketplaceScreen';
import { CreateBulkRequirementScreen } from './components/screens/CreateBulkRequirementScreen';
import { AdvanceBookingScreen } from './components/screens/AdvanceBookingScreen';
import { MyRequirementsScreen } from './components/screens/MyRequirementsScreen';
import { RequirementOffersDetailScreen } from './components/screens/RequirementOffersDetailScreen';
import { MyOrdersScreen } from './components/screens/MyOrdersScreen';
import { BuyerProfileScreen } from './components/screens/BuyerProfileScreen';
import { BecomeAFarmerScreen } from './components/screens/BecomeAFarmerScreen';
import { FarmerDashboardScreen } from './components/screens/FarmerDashboardScreen';
import { BuyerRequirementsScreen } from './components/screens/BuyerRequirementsScreen';
import { MyOffersScreen } from './components/screens/MyOffersScreen';
import { MyProductsScreen } from './components/screens/MyProductsScreen';
import { FarmerOrdersScreen } from './components/screens/FarmerOrdersScreen';
import { FarmerProfileScreen } from './components/screens/FarmerProfileScreen';

const MainLayout: React.FC = () => {
  const { isLoggedIn, currentRole, buyerPage, farmerPage, user } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // If not logged in, show Login/Sign Up
  if (!isLoggedIn) {
    return (
      <>
        <LoginSignUpScreen />
        <ToastContainer />
      </>
    );
  }

  // Render active screen according to role & page
  const renderCurrentScreen = () => {
    if (currentRole === 'buyer') {
      switch (buyerPage) {
        case 'dashboard':
          return <BuyerDashboardScreen />;
        case 'marketplace':
          return <MarketplaceScreen />;
        case 'bulk_order':
          return <CreateBulkRequirementScreen />;
        case 'advance_booking':
          return <AdvanceBookingScreen />;
        case 'my_requirements':
          return <MyRequirementsScreen />;
        case 'requirement_offers':
          return <RequirementOffersDetailScreen />;
        case 'my_orders':
          return <MyOrdersScreen />;
        case 'profile':
          return <BuyerProfileScreen />;
        case 'become_a_farmer':
          return <BecomeAFarmerScreen />;
        default:
          return <BuyerDashboardScreen />;
      }
    } else {
      switch (farmerPage) {
        case 'dashboard':
          return <FarmerDashboardScreen />;
        case 'buyer_requirements':
          return <BuyerRequirementsScreen />;
        case 'my_offers':
          return <MyOffersScreen />;
        case 'my_products':
          return <MyProductsScreen />;
        case 'orders':
          return <FarmerOrdersScreen />;
        case 'farmer_profile':
          return <FarmerProfileScreen />;
        case 'farmer_registration':
          return <BecomeAFarmerScreen />;
        default:
          return <FarmerDashboardScreen />;
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] flex flex-col font-sans">
      {/* Top Bar */}
      <Navbar onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

      {/* Main Workspace with Sidebar & Screen Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Left Sidebar */}
        <Sidebar 
          mobileOpen={mobileSidebarOpen} 
          onCloseMobile={() => setMobileSidebarOpen(false)} 
        />

        {/* Right Main Screen View */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {renderCurrentScreen()}
        </main>
      </div>

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
