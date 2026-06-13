import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WalletProvider } from './contexts/WalletContext';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login';
import TripPlanner from './pages/TripPlanner';
import UserProfile from './pages/UserProfile';
import AdminDashboard from './pages/AdimDashboard.jsx';
import UserManagement from './pages/UserManagement.jsx';
import Register from './pages/Register.jsx';
import DashboardHome from './pages/dashboard/DashboardHome';
import TalkWithAI from './pages/dashboard/TalkWithAI';
import BookFlights from './pages/dashboard/BookFlights.jsx';
import LocationPage from './pages/dashboard/LocationPage';
import DashboardLayout from './DashboardLayout.jsx';
import EcoTokens from './pages/dashboard/EcoTokens';
import Settings from './pages/dashboard/Settings';
import CategoryList from './pages/CategoryList';
import CategoryDetail from './pages/CategoryDetail';
import RecentActivityDetail from './pages/RecentActivityDetail';
import SettingsPage from './pages/SettingsPage';
import FAQsPage from './pages/FAQsPage';
import MapsPage from './pages/MapsPage';
import ContactPage from './pages/ContactPage';
import EcoTokensPage from './pages/EcoTokensPage';
import Travel from './pages/Travel';
import Hotels from './pages/Hotels';
import CartPage from './pages/Cart.jsx';
import PaymentPage from './pages/Payment.jsx';
import PackageDetailPage from './pages/PackageDetail.jsx';
import TravelPackageDetailPage from './pages/TravelPackageDetail.jsx';
import RecommendationsPage from './pages/RecommendationsPage.jsx';
import WalletPage from './pages/Wallet.jsx';
import PageTransition from './components/PageTransition.jsx';
import './App.css';

function AppRoutes() {
  const location = useLocation();
  
  return (
    <PageTransition>
      <Routes location={location}>
        {/* User Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/planner" element={<TripPlanner />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/register" element={<Register />} />

        {/* Category Routes */}
        <Route path="/categories" element={<CategoryList />} />
        <Route path="/category/:categoryId" element={<CategoryDetail />} />
        
        {/* Travel & Hotels Routes */}
        <Route path="/travel" element={<Travel />} />
        <Route path="/hotels" element={<Hotels />} />
        
        {/* Activity & Trip Routes */}
        <Route path="/recent-activity/:id" element={<RecentActivityDetail />} />
        
        {/* Settings & Support Routes */}
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/faqs" element={<FAQsPage />} />
        <Route path="/maps" element={<MapsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/eco-tokens" element={<EcoTokensPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/package/:categoryId/:packageId" element={<PackageDetailPage />} />
        <Route path="/travel-package/:packageId" element={<TravelPackageDetailPage />} />
        <Route path="/recommendations/:category" element={<RecommendationsPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        
        {/* Admin Routes  */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="ai-chat" element={<TalkWithAI />} />
          <Route path="flights" element={<BookFlights />} />
          <Route path="location" element={<LocationPage />} />
          {/* <Route path="local-travel" element={<LocalTravel />} /> */}
          {/* <Route path="map" element={<MapPage />} /> */}
          {/* <Route path="restaurants" element={<RestaurantBooking />} /> */}
          {/* <Route path="guides" element={<Guides />} /> */}
          <Route path="ecotokens" element={<EcoTokens />} />
          {/* <Route path="support" element={<Support />} /> */}
          <Route path="settings" element={<Settings />} />
          {/* <Route path="profile" element={<MyProfile />} /> */}
        </Route>
      </Routes>
    </PageTransition>
  );
}

function App() {
  return (
    <AuthProvider>
      <WalletProvider>
        <CartProvider>
          <Router>
            <Navbar />
            <AppRoutes />
          </Router>
        </CartProvider>
      </WalletProvider>
    </AuthProvider>
  );
}

export default App;