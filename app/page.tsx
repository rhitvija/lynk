import About from "@/components/About";
import Dashboard from "@/components/Dashboard";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import LinkNotice from "@/components/LinkNotice";
import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/components/ToastProvider";

export default function Home() {
  return (
    <ToastProvider>
      <LinkNotice />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Dashboard />
        <About />
      </main>
      <Footer />
    </ToastProvider>
  );
}
