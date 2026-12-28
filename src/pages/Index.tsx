import { Navbar } from "@/components/Navbar";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeReplay } from "@/components/home/HomeReplay";
import { HomeSteps } from "@/components/home/HomeSteps";
import { HomeOffer } from "@/components/home/HomeOffer";
import { HomeClubs } from "@/components/home/HomeClubs";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="font-public min-h-screen bg-night">
      <Navbar />
      <main>
        <HomeHero />
        <HomeReplay />
        <HomeSteps />
        <HomeOffer />
        <HomeClubs />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
