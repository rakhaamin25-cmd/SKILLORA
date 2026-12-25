import { LandingHeader } from "@/components/landing/LandingHeader";
import { HeroCollageScene } from "@/components/landing/HeroCollageScene";
import { TiltWallScene } from "@/components/landing/TiltWallScene";
import { HorizontalGamesScene } from "@/components/landing/HorizontalGamesScene";
import { SplitRevealScene } from "@/components/landing/SplitRevealScene";
import { FacilitatorEditorialSection } from "@/components/landing/FacilitatorEditorialSection";

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F2FB] text-[#2E1A4D]">
      <LandingHeader />
      <main>
        <HeroCollageScene />
        <TiltWallScene />
        <HorizontalGamesScene />
        <SplitRevealScene />
        <FacilitatorEditorialSection />
      </main>
    </div>
  );
}
