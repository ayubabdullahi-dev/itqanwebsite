import Hero from "@/components/Hero";
import ServicesSection from "@/components/ServicesSection";
import About from "@/components/About";
import Partner from "@/components/Partner";

export default function Home() {
  return (
    <main>
      <Hero />
      <Partner />
      <ServicesSection />
      <About />
    </main>
  );
}
