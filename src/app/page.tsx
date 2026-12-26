import { preload } from "react-dom";
import { CanvasRoot } from "@/components/canvas/CanvasRoot";
import { FoodImagesProvider } from "@/components/layout/FoodImagesProvider";
import { NavBar } from "@/components/layout/NavBar";
import { Preloader } from "@/components/layout/Preloader";
import { SoundManager } from "@/components/layout/SoundManager";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Stage } from "@/components/layout/Stage";
import { Build } from "@/components/sections/Build";
import { Chop } from "@/components/sections/chop/Chop";
import { Hero } from "@/components/sections/Hero";
import { Order } from "@/components/sections/order/Order";
import { foodImages, menu, menuOrder } from "@/config/site";
import { getAudioFiles } from "@/lib/getAudioFiles";
import { getFoodFiles } from "@/lib/getFoodFiles";

export default function Page() {
  const available = getFoodFiles();
  const firstItem = menuOrder[0];
  const firstImages = available.filter((id) => id === "hotplate" || (firstItem && id === menu[firstItem].image));
  // The canvas requests its textures with CORS, so the preload has to match.
  firstImages.forEach((id) => preload(foodImages[id].src, { as: "image", crossOrigin: "anonymous", fetchPriority: "high" }));

  return (
    <FoodImagesProvider available={available}>
      <Stage>
        <Preloader />
        <SmoothScroll />
        <SoundManager recordings={getAudioFiles()} />
        <NavBar />
        <CanvasRoot />
        <main>
          <Hero />
          <Build />
          <Chop />
          <Order />
        </main>
      </Stage>
    </FoodImagesProvider>
  );
}
