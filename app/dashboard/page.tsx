import type { Metadata } from "next";
import Dashboard from "@/components/Dashboard";
import Footer from "@/components/Footer";
import LinkNotice from "@/components/LinkNotice";
import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/components/ToastProvider";

export const metadata: Metadata = {
  title: "Dashboard — LYNK",
  description:
    "Create short links, copy them, and track clicks in your LYNK dashboard.",
};

export default function DashboardPage() {
  return (
    <ToastProvider>
      <LinkNotice />
      <Navbar />
      <main>
        <Dashboard />
      </main>
      <Footer />
    </ToastProvider>
  );
}
