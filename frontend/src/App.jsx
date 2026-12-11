import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import HowItWorks from "./components/HowItWorks";
import DetectSection from "./components/DetectSection";
import { ModelMetricsSection } from "./components/AnalyticsCharts";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import { fetchCurrentUser } from "./services/api";

export default function App() {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("leukemia_token");
    if (!token) return;
    fetchCurrentUser()
      .then((u) => setUser(u))
      .catch(() => localStorage.removeItem("leukemia_token"));
  }, []);

  function handleLogout() {
    localStorage.removeItem("leukemia_token");
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-200/70 via-orange-100 to-amber-100/80 text-slate-900">
      <Navbar
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />
      <main>
        <Hero />
        <About />
        <HowItWorks />
        <DetectSection user={user} onOpenAuth={() => setAuthOpen(true)} />
        <ModelMetricsSection />
      </main>
      <Footer />
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />
    </div>
  );
}
