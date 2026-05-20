import { Input } from "@/components/ui/input";
import { Bird, Leaf, Rabbit, Turtle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import React, { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SearchPlants({ onSearch, clearSearch, plants }) {
  const { t } = useLanguage();
  const [searchedString, setSearchedString] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current && suggestions.length > 0) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  }, [suggestions]);

  const handleInputChange = (event) => {
    const value = event.target.value;
    setSearchedString(value);
    setSelectedIndex(-1);
    if (!plants || !Array.isArray(plants) || !value.trim()) {
      setSuggestions([]);
      return;
    }
    const query = value.trim().toLowerCase();
    const filtered = [];
    const seen = new Set();
    plants.forEach((plant) => {
      if (
        plant.scientific_name &&
        plant.scientific_name.toLowerCase().includes(query) &&
        !seen.has(plant.scientific_name)
      ) {
        filtered.push(plant.scientific_name);
        seen.add(plant.scientific_name);
      }
      if (plant.common_names && Array.isArray(plant.common_names)) {
        plant.common_names.forEach((name) => {
          if (name.toLowerCase().includes(query) && !seen.has(name)) {
            filtered.push(name);
            seen.add(name);
          }
        });
      }
    });
    setSuggestions(filtered.slice(0, 10)); // limit to 10
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (suggestions.length > 0) {
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (suggestions.length > 0) {
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSuggestionClick(suggestions[selectedIndex]);
      } else {
        onSearch(searchedString);
      }
    } else if (event.key === "Escape") {
      setSuggestions([]);
      setSelectedIndex(-1);
    }
  };

  const handleSuggestionClick = (name) => {
    setSearchedString(name);
    setSuggestions([]);
    setSelectedIndex(-1);
    onSearch(name);
  };

  return (
    <fieldset className="w-[95%] h-[20%] flex justify-center items-center p-4 glassmorphism rounded-lg mb-5 border-none">
      <legend className="-ml-1 px-3 text-base tracking-wide font-medium text-white">
        {t("exploreHealing")}
      </legend>
      <div className="w-full sm:h-[20%] flex items-center justify-between">
        <div className="w-full sm:w-[400px] flex items-center relative">
          <Input
            ref={inputRef}
            className="w-full mr-5 glassmorphism rounded-full capitalize text-sm py-3 text-white px-4 shadow-lg outline-none focus-visible:ring-offset-0 focus-visible:ring-0 border-none"
            placeholder={t("searchPlaceholder")}
            value={searchedString}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          {searchedString.length ? (
            <button
              className="absolute right-[120px]"
              onClick={() => {
                setSearchedString("");
                setSuggestions([]);
                setSelectedIndex(-1);
                clearSearch();
              }}
            >
              <X className="text-white border-none w-4 h-4" />
            </button>
          ) : (
            ""
          )}
          <Button
            variant="secondary"
            className="btn-gradient text-black px-5 absolute right-1 rounded-full"
            onClick={() => onSearch(searchedString)}
          >
            <Leaf className="w-4 h-4 mr-2" /> {t("search")}
          </Button>
          {suggestions.length > 0 &&
            ReactDOM.createPortal(
              <ul
                className="fixed glassmorphism border border-gray-600 rounded-lg shadow-lg z-[9999] max-h-40 overflow-y-auto"
                style={{
                  top: dropdownPosition.top,
                  left: dropdownPosition.left,
                  width: dropdownPosition.width,
                }}
              >
                {suggestions.map((name, index) => (
                  <li
                    key={index}
                    className={`px-4 py-2 cursor-pointer text-white capitalize ${
                      index === selectedIndex
                        ? "bg-gray-700"
                        : "hover:bg-gray-700"
                    }`}
                    onClick={() => handleSuggestionClick(name)}
                  >
                    {name}
                  </li>
                ))}
              </ul>,
              document.body
            )}
        </div>
      </div>
    </fieldset>
  );
}
