import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import ListingPage from './pages/ListingPage';
import BagPage from './pages/BagPage';
import CouponsPage from './pages/CouponsPage';
import CheckoutPage from './pages/CheckoutPage';
import SuccessPage from './pages/SuccessPage';

export default function App() {
  return (
    <div className="app">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <Routes>
        <Route path="/" element={<ListingPage />} />
        <Route path="/bag" element={<BagPage />} />
        <Route path="/coupons" element={<CouponsPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer">Made with ❤️ by Mahender</footer>
    </div>
  );
}
