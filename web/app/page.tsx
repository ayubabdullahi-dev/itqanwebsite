import Hero from "@/components/Hero";
import ServicesSection from "@/components/ServicesSection";
import About from "@/components/About";
import Partner from "@/components/Partner";
import HomeProducts from "@/components/home/HomeProducts";
import HomeBlog from "@/components/home/HomeBlog";
import HomeFaqs from "@/components/home/HomeFaqs";

export default function Home() {
  return (
    <main>
      <Hero />
      <Partner />
      <ServicesSection />
      <About />
      <HomeProducts />
      <HomeBlog />
      <HomeFaqs />
    </main>
  );
}
