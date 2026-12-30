import { CategoryStrip } from "@/components/sections/CategoryStrip";
import { Collections } from "@/components/sections/Collections";
import { CurveCards } from "@/components/sections/CurveCards";
import { Gram } from "@/components/sections/Gram";
import { Hero } from "@/components/sections/Hero";
import { JustIn } from "@/components/sections/JustIn";
import { Looks } from "@/components/sections/Looks";
import { ProductRail } from "@/components/sections/ProductRail";
import { Stories } from "@/components/sections/Stories";
import { Studio } from "@/components/sections/Studio";
import { Trending } from "@/components/sections/Trending";
import { bestSellers, freshFinds } from "@/data/catalog";

export default function Home() {
  return (
    <>
      <h1 className="sr-only">Fashionista Engine: customized T-shirts</h1>
      <Hero />
      <CategoryStrip />
      <Stories />
      <Looks />
      <JustIn />
      <Trending />
      <Collections />
      <Studio />
      <ProductRail title="Fresh Finds" subtitle="New colours and prints to try" items={freshFinds} />
      <ProductRail title="Best Sellers" subtitle="Start with the favourites" items={bestSellers} />
      <Gram />
      <CurveCards />
    </>
  );
}
