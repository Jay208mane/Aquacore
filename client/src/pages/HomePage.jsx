import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import PurifierGrid from '../components/PurifierGrid';
import FiltrationSteps from '../components/FiltrationSteps';
import AMSPlans from '../components/AMSPlans';
import BookingSection from '../components/BookingSection';
import FeedbackSection from '../components/FeedbackSection';
import Testimonials from '../components/Testimonials';
import Footer from '../components/Footer';
import { FALLBACK_SITE_SETTINGS } from '../data/mockData';

export default function HomePage() {
  const [purifierModels, setPurifierModels] = useState([]);
  const [amsPlans, setAmsPlans] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null); // { label, name, price, years }
  const [selectionNote, setSelectionNote] = useState('');
  const [settings, setSettings] = useState(FALLBACK_SITE_SETTINGS);

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);

    fetch('/api/settings', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.data) {
          setSettings((prev) => ({ ...prev, ...payload.data }));
        }
      })
      .catch(() => {})
      .finally(() => window.clearTimeout(timeoutId));

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const scrollToBooking = () => {
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePurifiersLoaded = useCallback((list) => {
    setPurifierModels(list);
  }, []);

  const handlePlansLoaded = useCallback((list) => {
    setAmsPlans(list);
  }, []);

  const handleSelectModel = (modelName) => {
    setSelectedModel(modelName);
    setSelectionNote(`Selected Purifier: ${modelName}`);
    scrollToBooking();
  };

  const handleSelectPlan = (planObj) => {
    setSelectedPlan(planObj);
    setSelectionNote(`Selected AMS Plan: ${planObj.label}`);
    scrollToBooking();
  };

  const handleClearSelection = () => {
    setSelectedModel('');
    setSelectedPlan(null);
    setSelectionNote('');
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-slate-100">
      <Navbar />
      <main>
        <Hero settings={settings} />
        <PurifierGrid
          selectedModel={selectedModel}
          onSelectModel={handleSelectModel}
          onPurifiersLoaded={handlePurifiersLoaded}
        />
        <FiltrationSteps />
        <AMSPlans
          selectedPlan={selectedPlan?.label || ''}
          onSelectPlan={handleSelectPlan}
          onPlansLoaded={handlePlansLoaded}
        />
        <BookingSection
          purifierModels={purifierModels}
          amsPlans={amsPlans}
          selectedModel={selectedModel}
          selectedPlan={selectedPlan}
          selectionNote={selectionNote}
          onClearSelection={handleClearSelection}
          settings={settings}
        />
        <FeedbackSection />
        <Testimonials />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
