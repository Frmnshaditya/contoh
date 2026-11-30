import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ToastContainer } from './components/common/ToastContainer';
import { MusicProvider } from './context/MusicContext';
import { ToastProvider } from './context/ToastContext';
import { InvitationPage } from './pages/InvitationPage';
import { PaymentFailedPage } from './pages/PaymentFailedPage';
import { PaymentPage } from './pages/PaymentPage';
import { PaymentPendingPage } from './pages/PaymentPendingPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <MusicProvider>
          <BrowserRouter>
            <ToastContainer />
            <Routes>
              <Route path="/" element={<InvitationPage />} />
              <Route path="/invite/:guestToken" element={<InvitationPage />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/payment/success" element={<PaymentSuccessPage />} />
              <Route path="/payment/pending" element={<PaymentPendingPage />} />
              <Route path="/payment/failed" element={<PaymentFailedPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </MusicProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
