"use client";

import { AuthProvider, CartProvider, FulfillmentProvider, ToastProvider, useAuth, useCart, useFulfillment } from "@/lib/oasis/providers";
import SmoothScroll from "./oasis/SmoothScroll";
import LoadingScreen from "./oasis/LoadingScreen";
import CartDrawer from "./oasis/CartDrawer";
import FulfillmentModal from "./oasis/FulfillmentModal";
import Navbar from "./oasis/Navbar";
import Footer from "./oasis/Footer";
import ChatBot from "./ChatBot";

function AppFrame({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuth();
  const { isCartDrawerOpen } = useCart();
  const { isFulfillmentModalOpen } = useFulfillment();
  return (
    <div className="min-h-screen flex flex-col bg-pearl text-obsidian selection:bg-crimson selection:text-pearl overflow-x-clip">
      <SmoothScroll isOverlayOpen={isLoading || isCartDrawerOpen || isFulfillmentModalOpen} />
      <LoadingScreen isLoading={isLoading} message="Welcome to Oasis Pizza" subMessage="Wood-Stone Fired · Handcrafted to Order" />
      <CartDrawer />
      <FulfillmentModal />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatBot />
    </div>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <FulfillmentProvider>
            <AppFrame>{children}</AppFrame>
          </FulfillmentProvider>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
