"use client";

import { StoreProvider } from "@/lib/store";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import FulfillmentModal from "./FulfillmentModal";
import ProductModal from "./ProductModal";
import Toasts from "./Toasts";
import ChatBot from "./ChatBot";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
      <FulfillmentModal />
      <ProductModal />
      <Toasts />
      <ChatBot />
    </StoreProvider>
  );
}
