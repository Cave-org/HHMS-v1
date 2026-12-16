import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Rooms from "@/components/landing/Rooms";
import Statement from "@/components/landing/Statement";
import Highlights from "@/components/landing/Highlights";
import Testimonial from "@/components/landing/Testimonial";
import Faq from "@/components/landing/Faq";
import Footer from "@/components/landing/Footer";
import { RoomSearchProvider } from "@/components/landing/RoomSearch";
import HomeScrollReset from "@/components/nav/HomeScrollReset";

export default function Home() {
  return (
    <>
      <HomeScrollReset />
      <Navbar />
      <main className="flex-1">
        <RoomSearchProvider>
          <Hero />
          <Rooms />
        </RoomSearchProvider>
        <div id="how">
          <Statement />
          <Highlights />
        </div>
        <Testimonial />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
