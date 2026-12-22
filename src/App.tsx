import { useActiveSection } from "@/hooks/use-active-section";
import { usePortfolioNavigation } from "@/hooks/use-portfolio-navigation";
import { MotionCanvas } from "@/components/animations/MotionCanvas";
import { lazy, Suspense, useState } from "react";
import { CommandPalette, useCommandPalette } from "@/components/layout/CommandPalette";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { HatchRule } from "@/components/layout/Section";
import { Hero } from "@/components/sections/Hero";
import { ThemeProvider } from "@/context/theme-context";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

// Lazy Load Below-the-fold Sections & Widgets for Initial Bundle Optimization
const About = lazy(() => import("@/components/sections/About").then((m) => ({ default: m.About })));
const Experience = lazy(() =>
  import("@/components/sections/Experience").then((m) => ({ default: m.Experience })),
);
const Projects = lazy(() =>
  import("@/components/sections/Projects").then((m) => ({ default: m.Projects })),
);
const Skills = lazy(() =>
  import("@/components/sections/Skills").then((m) => ({ default: m.Skills })),
);
const Achievements = lazy(() =>
  import("@/components/sections/Achievements").then((m) => ({ default: m.Achievements })),
);
const Contact = lazy(() =>
  import("@/components/sections/Contact").then((m) => ({ default: m.Contact })),
);
const Resume = lazy(() =>
  import("@/components/sections/Resume").then((m) => ({ default: m.Resume })),
);
const AkshChatbot = lazy(() =>
  import("@/components/common/AkshChatbot").then((m) => ({ default: m.AkshChatbot })),
);

import { SectionSkeleton } from "@/components/ui/SectionSkeleton";

function App({ fallback = false }: { fallback?: boolean }) {
  const [chatOpen, setChatOpen] = useState(false);
  const { open, setOpen } = useCommandPalette();
  const { view, main, navigate: handleNavigate } = usePortfolioNavigation();

  const active = useActiveSection(view);
  return (
    <ThemeProvider>
      <TooltipProvider delayDuration={150}>
        <SmoothScrollProvider>
          <div className="portfolio-shell flow-root min-h-screen w-full relative bg-black text-[#fcfdff] overflow-x-clip">
            {/* Emerald Depths Background with Top Glow */}
            <div
              className="absolute inset-0 z-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(16, 185, 129, 0.25), transparent 70%), #000000",
              }}
            />

            <div className="relative z-10">
              <a
                href="#main"
                className="focus:bg-[#101012] focus:ring-white/50 sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:border focus:border-white/14 focus:px-3 focus:py-2 focus:text-sm"
              >
                Skip to content
              </a>

              {/* Desktop Navigation Header */}
              <Navbar
                onOpenPalette={() => setOpen(true)}
                active={active}
                onNavigate={handleNavigate}
              />

              {/* Mobile navigation */}
              <MobileNav
                onChat={() => setChatOpen(true)}
                active={active}
                onNavigate={handleNavigate}
                onOpenPalette={() => setOpen(true)}
              />

              <CommandPalette open={open} onOpenChange={setOpen} />

              {/* Editorial Canvas Container */}
              <div className="portfolio-page mx-auto w-full max-w-6xl px-5 sm:px-8">
                <main ref={main} id="main" className="relative z-10 w-full flex flex-col">
                  {fallback && (
                    <div role="status" className="portfolio-notice">
                      Live updates unavailable. Showing the built-in portfolio.{" "}
                      <button onClick={() => window.location.reload()}>Retry</button>
                    </div>
                  )}
                  <MotionCanvas view={view}>
                    {view === "home" ? (
                      <>
                        {/* Above-the-fold Hero Section */}
                        <Hero />

                        <Suspense fallback={<SectionSkeleton />}>
                          <Projects />
                          <HatchRule />
                          <Experience />
                          <HatchRule />
                          <Skills />
                          <HatchRule />
                          <Achievements />
                          <HatchRule />
                          <About />
                          <HatchRule />
                          <Contact />
                        </Suspense>
                      </>
                    ) : (
                      <div className="py-4 min-h-[75vh]">
                        <Suspense fallback={<SectionSkeleton />}>
                          <Resume />
                        </Suspense>
                      </div>
                    )}
                  </MotionCanvas>
                </main>

                <Footer />
              </div>

              {/* Chatbot Widget Lazy Loaded */}
              <Suspense fallback={null}>
                <AkshChatbot isOpen={chatOpen} setIsOpen={setChatOpen} />
              </Suspense>
            </div>
          </div>
        </SmoothScrollProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;
