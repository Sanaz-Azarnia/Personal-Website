import HeroSection from "@/components/hero/HeroSection";
import MainPage from "@/components/ui/MainPage";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden relative">
      {/* Subtle grid background */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      ></div>

      <section className="relative z-10 flex flex-col items-center justify-center mt-6 px-4">

        <MainPage />

        {/* Hero Component */}
        <div className="relative w-full mx-auto">
          <HeroSection />
        </div>
      </section>
    </div>
  );
}
