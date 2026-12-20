import { useCallback, useEffect, useRef, useState } from "react";
import { initLandingAnimations } from "./animations/motion";
import { AtmosphericBackground } from "./components/AtmosphericBackground";
import { PrivacyModal } from "./components/PrivacyModal";
import { WaitlistModal } from "./components/WaitlistModal";
import { useWaitlistCount } from "./hooks/useWaitlistCount";
import { BenefitsSection } from "./sections/BenefitsSection";
import { FinalCtaSection } from "./sections/FinalCtaSection";
import { Footer } from "./sections/Footer";
import { HeroSection } from "./sections/HeroSection";
import { HowItWorksSection } from "./sections/HowItWorksSection";
import { Navbar } from "./sections/Navbar";
import type { WaitlistCreateResponse } from "./types/waitlist";

export function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { count, setCount } = useWaitlistCount();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalEmail, setModalEmail] = useState("");
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return initLandingAnimations(root);
  }, []);

  const handleStartSignup = useCallback((email: string) => {
    setModalEmail(email);
    setModalOpen(true);
  }, []);

  const handleJoinClick = useCallback(() => {
    const section = document.getElementById("join");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setModalEmail("");
    setModalOpen(true);
  }, []);

  const handleSignupSuccess = useCallback(
    (result: WaitlistCreateResponse) => {
      setCount(result.position);
    },
    [setCount]
  );

  return (
    <div ref={rootRef} className="relative min-h-svh bg-canvas text-ink-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
      >
        Skip to content
      </a>

      <AtmosphericBackground />
      <Navbar onJoinClick={handleJoinClick} />

      <main id="main-content">
        <HeroSection waitlistCount={count} onStartSignup={handleStartSignup} />
        <BenefitsSection />
        <HowItWorksSection />
        <FinalCtaSection onSuccess={handleSignupSuccess} />
      </main>

      <Footer onOpenPrivacy={() => setPrivacyOpen(true)} />

      <WaitlistModal
        open={modalOpen}
        initialEmail={modalEmail}
        onClose={() => setModalOpen(false)}
        onSuccess={handleSignupSuccess}
      />

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}

export default App;
