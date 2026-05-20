import React, { useState, useEffect, useRef } from "react";
import SearchPlants from "./SearchPlants";
import PlantCard from "./PlantCard";
import { useLoaderData } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const SCROLL_POSITION_KEY = "explorePlantsScrollPosition";

export default function ExplorePlants() {
  const plants = useLoaderData() ?? [];
  const { t } = useLanguage();
  const [searchedPlant, setSearchedPlant] = useState(null);
  const [isSearched, setIsSearched] = useState(false);
  const scrollContainerRef = useRef(null);

  // Restore scroll position on mount
  useEffect(() => {
    const savedPosition = sessionStorage.getItem(SCROLL_POSITION_KEY);
    if (savedPosition && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = parseInt(savedPosition, 10);
    }
  }, []);

  // Save scroll position before unmount
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      sessionStorage.setItem(
        SCROLL_POSITION_KEY,
        container.scrollTop.toString()
      );
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const onSearch = async (searchedString) => {
    setIsSearched(true);
    try {
      const query = String(searchedString || "")
        .trim()
        .toLowerCase();
      if (!query) {
        setSearchedPlant(null);
        setIsSearched(false);
        return;
      }

      // Search within the already loaded list (filtered by loader)
      const list = Array.isArray(plants) ? plants : [];

      // Prefer exact matches first to avoid accidental substring hits ("bala" vs "myrobalan")
      const exactMatch = list.find((p) => {
        const byId = String(p.plant_id).toLowerCase() === query;
        const scientific = (p.scientific_name || "").toLowerCase();
        const byScientific = scientific === query;
        const byCommonNames = Array.isArray(p.common_names)
          ? p.common_names.some((n) => String(n).trim().toLowerCase() === query)
          : false;
        return byId || byScientific || byCommonNames;
      });

      // If nothing matches exactly, fall back to substring search
      const partialMatch =
        exactMatch ||
        list.find((p) => {
          const byScientific = (p.scientific_name || "")
            .toLowerCase()
            .includes(query);
          const byCommonNames = Array.isArray(p.common_names)
            ? p.common_names.some((n) =>
                String(n).trim().toLowerCase().includes(query)
              )
            : false;
          return byScientific || byCommonNames;
        });

      setSearchedPlant(partialMatch || null);
    } catch (err) {
      console.error(err.message);
      setSearchedPlant(null);
    }
  };

  return (
    <section className="w-screen p-5 sm:px-10 px-5 h-[90vh] flex flex-col justify-evenly items-center">
      <SearchPlants
        plants={plants}
        onSearch={onSearch}
        clearSearch={() => {
          setSearchedPlant(null);
          setIsSearched(false);
        }}
      />

      <div
        ref={scrollContainerRef}
        className="w-full h-[85%] gap-y-14 overflow-y-scroll grid grid-cols-1 sm:grid-cols-4 justify-items-center"
      >
        {isSearched ? (
          searchedPlant ? (
            <PlantCard
              plantDetails={searchedPlant}
              key={searchedPlant.plant_id}
            />
          ) : (
            <h1 className="mx-auto my-auto">{t("noPlantFound")}</h1>
          )
        ) : (
          Array.isArray(plants) &&
          plants.map((p) => <PlantCard plantDetails={p} key={p.plant_id} />)
        )}
      </div>
    </section>
  );
}
