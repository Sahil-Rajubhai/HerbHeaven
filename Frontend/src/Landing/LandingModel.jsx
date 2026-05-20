import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowRight, Leaf, Sprout } from "lucide-react";
import LeafPot from "../assets/icons/LeafPot.png";
import FlowerPot from "../assets/icons/FlowerPot.png";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

export default function LandingModel() {
  const { t } = useLanguage();
  return (
    <main className="sm:h-[90vh] h-max w-screen flex justify-center items-center flex-wrap-reverse bg-[url('https://www.3daistudio.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2FBackground.86dd7208.png&w=3840&q=75')] bg-top">
      <div className="relative w-[90%] sm:w-[40%] sm:my-0 my-10 h-max">
        <Badge
          className="sm:block absolute hidden -top-16 left-0 text-secondary-foreground"
          variant="secondary"
        >
          🍀 {t("greenVerse")}
        </Badge>
        <h1 className="sm:text-7xl text-5xl font-bold text-primary mb-4">
          {t("herbHeaven")}
          <span className="text-card-foreground  text-white block text-3xl mt-2">
            {t("discoverHealing")}
          </span>
        </h1>
        <p className="sm:text-lg text-base font-medium text-white my-7">
          {t("exploreVirtualGarden")}{" "}
          <span className="text-primary">{t("uncoverSecrets")}</span>{" "}
          {t("ancientHealing")}
        </p>
        <div className="relative sm:w-[70%] w-full flex items-center justify-between my-5">
          <Input
            className="bg-gray-100 capitalize text-base backdrop-filter backdrop-blur-sm bg-opacity-5 py-6 rounded-full text-white px-5 shadow-lg outline-none focus-visible:ring-offset-0 focus-visible:ring-0 border border-[#f9fafb24]"
            placeholder={t("findPlant")}
          />
          <Button className="py-6 rounded-full bg-gradient-to-r from-lime-200 to-primary text-black absolute right-0 px-0 z-10 hover:bg-gradient-to-tr hover:from-primary hover:to-lime-200 ease-in-out">
            <Link className="flex py-7 px-7" to="/explore-plants">
              <Leaf className="w-4 h-4 mr-2" /> {t("search")}
            </Link>
          </Button>
        </div>
        <div className="flex mt-10 items-center -ml-2">
          <img src={LeafPot} alt="Leaf Pot" width={50} />
          <img src={FlowerPot} alt="Flower Pot" width={50} />
          <Link to="/explore-plants">
            <Button
              className="ml-5 rounded-tl-[50px] text-white bg-transparent leaf-shape shadow-lg hover:bg-gradient-to-r from-lime-200 to-primary hover:text-black"
              variant="outline"
            >
              {t("explore")}
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
