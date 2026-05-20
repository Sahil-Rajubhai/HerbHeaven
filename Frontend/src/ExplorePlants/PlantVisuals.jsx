import React, { useEffect, useState } from "react";
import {
  Box,
  Images,
  MoonStar,
  Sprout,
  Sun,
  TvMinimalPlay,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import AloveraModel from "@/ModelView/ModelView";
import ModelViewer from "@/Landing/ModelViewer";
import LandingModel from "@/Landing/LandingModel";
import ModelCanvas from "@/Landing/ModelCanvas";
import CommingSoon from "../assets/CommingSoon.png";
import PlantCanvas from "./PlantCanvas";
import { useLanguage } from "@/contexts/LanguageContext";
import AloeImg from "../assets/plantsImage/aloe_vera_ai2.png";
import NeemImg from "../assets/plantsImage/neem.png";
import GarlicImg from "../assets/plantsImage/garlic.png";
import BrahmiImg from "../assets/plantsImage/brahmi.png";
import NagkesarImg from "../assets/plantsImage/nagkesar.png";
import KapurImg from "../assets/plantsImage/kapur.png";
import GingerImg from "../assets/plantsImage/ginger.png";

// Dynamically import any images placed under per-plant folders inside plantsImage
// Example folder: ../assets/plantsImage/TulsiImages/*.png
const plantFolderImages = import.meta.glob(
  "../assets/plantsImage/**/**.{png,jpg,jpeg,webp}",
  { eager: true, query: "?url", import: "default" }
);

// Build a map of folderName -> [imageUrls]
const folderNameToImages = Object.entries(plantFolderImages).reduce(
  (acc, [path, url]) => {
    // Normalize separators and extract folder segment just above the filename
    const normalized = path.replaceAll("\\", "/");
    // Match .../plantsImage/<folder>/<file>
    const match = normalized.match(/plantsImage\/([^\/]+)\//);
    const folder = match ? match[1] : null;
    // Skip the root-level images directly under plantsImage (no subfolder)
    if (!folder || folder.toLowerCase() === "plantsimage") return acc;
    if (!acc[folder]) acc[folder] = [];
    acc[folder].push(url);
    return acc;
  },
  {}
);

export default function PlantVisuals({
  images,
  videos,
  models,
  plantName,
  plantNameEnglish,
}) {
  const { t } = useLanguage();
  // Fallback images by plant name
  const getFallbackImagesForPlant = (name) => {
    const rawName =
      (typeof plantNameEnglish === "string" &&
        plantNameEnglish.trim().length > 0 &&
        plantNameEnglish) ||
      (typeof name === "string" && name.trim().length > 0 && name) ||
      "";
    if (!rawName || String(rawName).trim().length === 0) return null;
    const lowerName = String(rawName).toLowerCase().trim();

    // Normalize: remove "images" suffix if present, remove spaces
    const normalizedName = lowerName.replace(/images$/, "").replace(/\s+/g, "");

    // Prefer folder-based sets if a folder exists for this plant
    // Try to match folder keys (e.g., TulsiImages, NeemImages)
    const folderHit = Object.entries(folderNameToImages).find(([folder]) => {
      const f = folder
        .toLowerCase()
        .replace(/images$/, "")
        .replace(/\s+/g, "");
      // Check both directions: folder contains name OR name contains folder
      return f.includes(normalizedName) || normalizedName.includes(f);
    });
    if (folderHit) {
      const [, urls] = folderHit;
      // Sort by filename to have stable order
      const sorted = [...urls].sort((a, b) => a.localeCompare(b));
      return sorted;
    }

    // Try to find a folder that matches common keywords (e.g. "tulsi" for "holy basil")
    if (normalizedName.includes("holybasil")) {
      const tulsiKey = Object.keys(folderNameToImages).find((k) =>
        k.toLowerCase().includes("tulsi")
      );
      if (tulsiKey) {
        return [...folderNameToImages[tulsiKey]].sort((a, b) =>
          a.localeCompare(b)
        );
      }
    }

    // Indian Gooseberry / Amla
    if (
      normalizedName.includes("indiangooseberry") ||
      normalizedName.includes("amla")
    ) {
      const amlaKey = Object.keys(folderNameToImages).find(
        (k) =>
          k.toLowerCase().includes("gooseberry") ||
          k.toLowerCase().includes("amla")
      );
      if (amlaKey) {
        return [...folderNameToImages[amlaKey]].sort((a, b) =>
          a.localeCompare(b)
        );
      }
    }

    // Single-image fallbacks (ensure these imports exist above)
    if (normalizedName.includes("aloe")) return [AloeImg];
    if (normalizedName.includes("neem")) return [NeemImg];
    if (normalizedName.includes("garlic")) return [GarlicImg];
    if (normalizedName.includes("brahmi")) return [BrahmiImg];
    if (normalizedName.includes("nagkesar")) return [NagkesarImg];
    if (normalizedName.includes("kapur")) return [KapurImg];
    if (normalizedName.includes("ginger")) return [GingerImg];

    return null;
  };

  const [visualMode, setVisualMode] = useState({
    mode: "Images",
    file:
      images && images.length > 0
        ? images
        : getFallbackImagesForPlant(plantName),
  });

  useEffect(() => {
    setVisualMode((prev) => {
      const mode = prev?.mode || "Images";
      let file;
      switch (mode) {
        case "Images":
          file =
            images && images.length > 0
              ? images
              : getFallbackImagesForPlant(plantName);
          break;
        case "Videos":
          file = videos;
          break;
        case "3D View":
          file = models;
          break;
        default:
          file = images;
      }
      return { ...prev, mode, file };
    });
  }, [plantName, plantNameEnglish, images, videos, models]);

  const [isDayMode, setDayNightMode] = useState(true);

  function updateDayNightMode() {
    console.info(isDayMode);
    setDayNightMode(!isDayMode);
  }

  const updateVisualMode = (mode) => {
    const updatedVisualMode = { mode: mode };
    switch (mode) {
      case "Images":
        updatedVisualMode.file =
          images && images.length > 0
            ? images
            : getFallbackImagesForPlant(plantName);
        break;
      case "Videos":
        updatedVisualMode.file = videos;
        break;
      case "3D View":
        updatedVisualMode.file = models;
        break;
      default:
        updatedVisualMode.file = images;
    }
    setVisualMode(updatedVisualMode);
  };

  return (
    <section className="relative w-full sm:w-[400px] h-[400px] glassmorphism border-none rounded-lg shadow-lg p-4 flex flex-col">
      <div className="w-full h-max flex justify-between items-center">
        <div>
          <VisualModeButton
            updateVisualMode={updateVisualMode}
            modeId="3D View"
            hoverText={t("3dView")}
            icon={<Box className="h-4 w-4" />}
          />
          <VisualModeButton
            updateVisualMode={updateVisualMode}
            modeId="Images"
            hoverText={t("images")}
            icon={<Images className="h-4 w-4" />}
          />
          <VisualModeButton
            updateVisualMode={updateVisualMode}
            modeId="Videos"
            hoverText={t("videos")}
            icon={<TvMinimalPlay className="h-4 w-4" />}
          />
        </div>
        {visualMode.mode == "3D View" ? (
          <VisualModeButton
            hoverText={t("dayNightMode")}
            isDayNightMode={true}
            setDayNightMode={updateDayNightMode}
            icon={
              isDayMode ? (
                <MoonStar className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )
            }
          />
        ) : (
          ""
        )}
      </div>
      <div className="w-full h-[95%] flex items-center justify-center">
        <VisualCarousel
          visualMode={visualMode}
          isDayMode={isDayMode}
          fallbackFiles={getFallbackImagesForPlant(plantName)}
        />
      </div>
      <Badge
        className="absolute -bottom-3 left-[50%] -translate-x-[50%] w-max mx-auto px-2 py-1"
        variant="secondary"
      >
        <Sprout className="h-4 w-4 mr-1" />
        {plantName}
      </Badge>
    </section>
  );
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const resolveImg = (url) =>
  typeof url === "string" && url.startsWith("/uploads/")
    ? `${API_BASE}${url}`
    : url;

export const PlantImages = ({ file }) => {
  return (
    <img className="m-auto" src={resolveImg(file)} alt="Plant" width={200} />
  );
};

export const PlantVideos = ({ file }) => {
  return (
    <video
      controls
      className="w-[220px] h-[300px] mx-auto rounded-lg shadow-lg object-cover"
    >
      <source src={resolveImg(file)} />
    </video>
  );
};

export const VisualCarousel = ({ visualMode, isDayMode, fallbackFiles }) => {
  console.warn(isDayMode);

  // Get the appropriate files to display
  const getDisplayFiles = () => {
    if (visualMode.file && visualMode.file.length > 0) {
      return visualMode.file;
    }
    // If no files, use provided fallback images for this plant
    if (
      visualMode.mode === "Images" &&
      fallbackFiles &&
      fallbackFiles.length > 0
    )
      return fallbackFiles;
    return null;
  };

  const displayFiles = getDisplayFiles();

  return (
    <Carousel className="w-[300px] mb-2 max-w-xs mx-auto ">
      <CarouselContent>
        {displayFiles ? (
          Array.from(displayFiles).map((url, index) => (
            <CarouselItem key={index}>
              <div className="p-1">
                {visualMode.mode == "Images" ? (
                  <PlantImages file={url} />
                ) : visualMode.mode == "Videos" ? (
                  <PlantVideos file={visualMode.file} />
                ) : (
                  <PlantCanvas
                    file={visualMode.file}
                    dayNightMode={isDayMode}
                  />
                )}
              </div>
            </CarouselItem>
          ))
        ) : visualMode.mode == "3D View" ? (
          <PlantCanvas dayNightMode={isDayMode} />
        ) : (
          <img className="mx-auto mb-28" src={CommingSoon} width={200} />
        )}
      </CarouselContent>
      <CarouselPrevious className="glassmorphism  ml-8" />
      <CarouselNext className="glassmorphism  mr-8" />
    </Carousel>
  );
};

export const VisualModeButton = ({
  icon,
  isDayNightMode,
  hoverText,
  modeId,
  updateVisualMode,
  setDayNightMode,
}) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <Badge
            onClick={() => {
              setDayNightMode != undefined
                ? setDayNightMode()
                : updateVisualMode(modeId || hoverText);
            }}
            className={`glassmorphism text-white text-sm p-[10px] hover:text-black hover:bg-white cursor-pointer rounded-full ${
              !isDayNightMode ? "mr-3" : ""
            }`}
            variant="secondary"
          >
            {icon}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="rounded-full font-medium text-[12px] glassmorphism text-white shadow-xl relative -left-2">
          <p>{hoverText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
