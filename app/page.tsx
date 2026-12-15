import Hero from "@/components/home/Hero";
import SetTable from "@/components/home/SetTable";
import { ArtOfOasis, Combos, Offers, Sides } from "@/components/home/Sections";
import MenuBook from "@/components/home/MenuBook";
import FireSteam from "@/components/home/FireSteam";
import Moods from "@/components/home/Moods";

export default function Home() {
  return (
    <>
      <Hero />
      <SetTable />
      <Combos />
      <ArtOfOasis />
      <Sides />
      <Offers />
      <MenuBook />
      <FireSteam />
      <Moods />
    </>
  );
}
