import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./contexts/CartContext";
import SmoothScroll from "./components/SmoothScroll";
import Header from "./components/Header";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import MobileStickyBar from "./components/MobileStickyBar";
import Home from "./pages/Home";
import BestSellers from "./pages/BestSellers";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Social from "./pages/Social";
import ProductDetail from "./pages/ProductDetail";
import AdminShopify from "./pages/AdminShopify";
import Health from "./pages/Health";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Millets from "./pages/Millets";
import GrainPassport from "./pages/GrainPassport";
import FindYourMillet from "./pages/FindYourMillet";
import FinderResult from "./pages/FinderResult";
import Recipes from "./pages/Recipes";
import RecipeDetail from "./pages/RecipeDetail";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <SmoothScroll>
        <CartProvider>
          <Header />
          <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/collections/:slug" element={<BestSellers />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/admin/shopify" element={<AdminShopify />} />
            <Route path="/millets" element={<Millets />} />
            <Route path="/millets/:slug" element={<GrainPassport />} />
            <Route path="/find-your-millet" element={<FindYourMillet />} />
            <Route path="/find-your-millet/result" element={<FinderResult />} />
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/recipes/:slug" element={<RecipeDetail />} />
            <Route path="/health" element={<Health />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/about" element={<About />} />
            <Route path="/social" element={<Social />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </main>
          <Footer />
          <WhatsAppButton />
          <MobileStickyBar />
        </CartProvider>
        </SmoothScroll>
      </BrowserRouter>
    </div>
  );
}

export default App;
