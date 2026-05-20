import React, { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Bean,
  Citrus,
  Leaf,
  PillBottle,
  ShieldPlus,
  TreePalm,
  X,
  FlaskConical,
  Stethoscope,
  BookOpen,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { useLanguage, uiLabels } from "@/contexts/LanguageContext";

export default function PlantMedicinal({
  plantId,
  plantParts,
  activeCompunds,
  therapeutics,
  dosages,
}) {
  const { language } = useLanguage();
  const t = (key) => uiLabels[language]?.[key] || uiLabels.en[key] || key;
  const [medicinalData, setMedicinalData] = useState(null);
  const [selectedPart, setSelectedPart] = useState(null);
  const [selectedPartLabel, setSelectedPartLabel] = useState("");
  const [selectedPartMatches, setSelectedPartMatches] = useState([]);
  const [isFallbackResult, setIsFallbackResult] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetch("/plant_medicinal_parts.json")
      .then((res) => res.json())
      .then((data) => {
        const plants = data?.plants_medicinal_parts || [];
        const match = plants.find(
          (p) => String(p.plant_id) === String(plantId)
        );
        if (match) {
          setMedicinalData(match);
        }
      })
      .catch((err) => console.error("Failed to load medicinal parts:", err));
  }, [plantId]);

  const normalizePartText = (value = "") =>
    value
      .toLowerCase()
      .replace(/[()]/g, " ")
      .replace(/[&/]/g, ",")
      .replace(/\band\b/g, ",")
      .replace(/[^a-z0-9,\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const normalizeWord = (word = "") => {
    const irregularMap = {
      leaves: "leaf",
      leaf: "leaf",
      roots: "root",
      root: "root",
      fruits: "fruit",
      fruit: "fruit",
      seeds: "seed",
      seed: "seed",
      stems: "stem",
      stem: "stem",
      flowers: "flower",
      flower: "flower",
      barks: "bark",
      bark: "bark",
      rhizomes: "rhizome",
      rhizome: "rhizome",
    };

    if (irregularMap[word]) return irregularMap[word];
    if (word.endsWith("ies") && word.length > 3) {
      return `${word.slice(0, -3)}y`;
    }
    if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) {
      return word.slice(0, -1);
    }
    return word;
  };

  const buildWordTokens = (value = "") => {
    const skipWords = new Set([
      "inner",
      "outer",
      "whole",
      "fresh",
      "dried",
      "mature",
      "tender",
      "common",
      "wild",
      "part",
      "parts",
      "tops",
      "top",
      "plant",
      "plants",
      "vs",
      "and",
    ]);

    return normalizePartText(value)
      .split(/[\s,-]+/)
      .map((token) => normalizeWord(token.trim()))
      .filter((token) => token && !skipWords.has(token));
  };

  const buildPartTokens = (value = "") =>
    normalizePartText(value)
      .split(/[,&]/)
      .map((token) => token.trim())
      .filter(Boolean);

  const matchesPart = (sourcePart, clickedPart) => {
    const source = normalizePartText(sourcePart);
    const target = normalizePartText(clickedPart);

    if (!source || !target) return false;
    if (source === target) return true;
    if (source.includes(target) || target.includes(source)) return true;

    const sourceTokens = buildPartTokens(sourcePart);
    const targetTokens = buildPartTokens(clickedPart);

    const tokenLevelMatch = targetTokens.some((token) =>
      sourceTokens.some(
        (sourceToken) =>
          sourceToken === token ||
          sourceToken.includes(token) ||
          token.includes(sourceToken)
      )
    );

    if (tokenLevelMatch) return true;

    const sourceWordSet = new Set(buildWordTokens(sourcePart));
    const targetWords = buildWordTokens(clickedPart);
    const commonWordCount = targetWords.filter((word) =>
      sourceWordSet.has(word)
    ).length;

    if (!targetWords.length) return false;
    return commonWordCount >= Math.min(2, targetWords.length);
  };

  const handlePartClick = (partName) => {
    if (!medicinalData) return;
    const trimmed = partName.trim();
    const partDetails = medicinalData.detailed_uses?.filter((u) =>
      matchesPart(u.part, trimmed)
    );

    if (partDetails?.length) {
      setSelectedPartLabel(trimmed);
      setSelectedPartMatches(partDetails);
      setSelectedPart(partDetails[0]);
      setIsFallbackResult(false);
      setShowModal(true);
      return;
    }

    const allDetailedUses = medicinalData.detailed_uses || [];
    if (allDetailedUses.length) {
      setSelectedPartLabel(trimmed);
      setSelectedPartMatches(allDetailedUses);
      setSelectedPart(allDetailedUses[0]);
      setIsFallbackResult(true);
      setShowModal(true);
    }
  };

  function getBadgeIcon(plantParts) {
    switch (plantParts) {
      case "Whole plants":
        return <TreePalm className="h-4 w-4 mr-2" />;
      case "Leaves":
        return <Leaf className="h-4 w-4 mr-2" />;
      case "Seeds":
        return <Bean className="h-4 w-4 mr-2" />;
      case "Fruits":
        return <Citrus className="h-4 w-4 mr-2" />;
      default:
        return <PillBottle className="h-4 w-4 mr-2" />;
    }
  }

  return (
    <>
      <div className="w-full sm:w-[400px] h-full sm:p-4 px-0 flex flex-col sm:gap-y-0 gap-y-5 items-center justify-between">
        <fieldset className="w-full h-max p-3 flex items-center justify-between glassmorphism rounded-lg shadow-lg flex-wrap gap-1 gap-y-2">
          <legend className="text-primary px-3 font-medium text-[14px]">
            {t("partUsedInMedicinal")}
          </legend>

          {plantParts.split(",").map((elem, index) => {
            return (
              <PlantPart
                icon={getBadgeIcon(elem.trim())}
                key={index}
                text={elem.trim()}
                onClick={() => handlePartClick(elem)}
                hasDetail={!!medicinalData}
              />
            );
          })}
        </fieldset>
        <fieldset className="w-full h-max p-3 flex items-center justify-evenly glassmorphism rounded-lg shadow-lg flex-wrap gap-1 gap-y-2">
          <legend className="text-primary px-3 font-medium text-[14px]">
            {t("activeCompoundsInPlants")}
          </legend>

          {activeCompunds.map((elem, index) => {
            return <ActiveCompundBadge key={index} text={elem} />;
          })}
        </fieldset>
        <fieldset className="w-full h-max p-3 flex items-center justify-evenly glassmorphism rounded-lg shadow-lg flex-wrap gap-1 gap-y-2">
          <legend className="text-primary px-3 font-medium text-[14px]">
            {t("therapeuticPropertiesInPlants")}
          </legend>

          {therapeutics.map((elem, index) => {
            return <ActiveCompundBadge key={index} text={elem} />;
          })}
        </fieldset>
        <fieldset className="w-full h-max p-3 flex items-center justify-evenly glassmorphism rounded-lg shadow-lg flex-wrap gap-1 gap-y-2">
          <legend className="text-primary px-3 font-medium text-[14px]">
            {t("dosageForm")}
          </legend>

          {dosages.map((elem, index) => {
            return <ActiveCompundBadge key={index} text={elem} />;
          })}
        </fieldset>
      </div>

      {/* Part Detail Modal */}
      {showModal && selectedPart && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2 sm:p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-primary/20 bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-800 shadow-[0_20px_60px_-20px_rgba(122,243,126,0.28)] p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

            {/* Close button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5 text-slate-300 hover:text-white" />
            </button>

            {/* Header */}
            <div className="mb-6 pr-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/15 px-3 py-1 mb-3">
                <Leaf className="h-4 w-4 text-primary" />
                <span className="text-[11px] uppercase tracking-wider text-primary">
                  Medicinal Details
                </span>
              </div>

              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
                  {selectedPartLabel || selectedPart.part}
                </h2>
              </div>
              {medicinalData?.scientific_name && (
                <p className="text-sm text-slate-300 italic">
                  {medicinalData.scientific_name}
                </p>
              )}
              {isFallbackResult && (
                <p className="text-xs text-primary mt-2 rounded-lg border border-primary/35 bg-primary/10 px-2.5 py-1.5 inline-block">
                  Exact part match not found. Showing available medicinal data
                  for this plant.
                </p>
              )}
              {selectedPartMatches.length > 1 && (
                <p className="text-xs text-slate-400 mt-2">
                  {selectedPartMatches.length} matching uses found
                </p>
              )}
            </div>

            <div className="space-y-4 sm:space-y-5">
              {selectedPartMatches.map((partItem, index) => (
                <div
                  key={`${partItem.part}-${index}`}
                  className="rounded-2xl border border-white/10 bg-slate-800/65 backdrop-blur-sm p-4 sm:p-5 shadow-sm"
                >
                  {selectedPartMatches.length > 1 && (
                    <div className="mb-4 flex items-center gap-2">
                      <Leaf className="h-4 w-4 text-primary" />
                      <h3 className="text-sm font-semibold text-white">
                        {partItem.part}
                      </h3>
                    </div>
                  )}

                  {partItem.primary_compounds && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2.5">
                        <FlaskConical className="h-4 w-4 text-cyan-300" />
                        <h3 className="text-sm font-semibold text-cyan-300 uppercase tracking-wide">
                          Primary Compounds
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2 ml-0 sm:ml-6">
                        {partItem.primary_compounds
                          .split(",")
                          .map((compound, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-100"
                            >
                              {compound.trim()}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                  {partItem.therapeutic_actions && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2.5">
                        <Stethoscope className="h-4 w-4 text-violet-300" />
                        <h3 className="text-sm font-semibold text-violet-300 uppercase tracking-wide">
                          Therapeutic Actions
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2 ml-0 sm:ml-6">
                        {partItem.therapeutic_actions
                          .split(",")
                          .map((action, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-400/25 text-violet-100"
                            >
                              {action.trim()}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                  {partItem.preparations &&
                    partItem.preparations.length > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2.5">
                          <BookOpen className="h-4 w-4 text-primary" />
                          <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
                            Preparations & Methods
                          </h3>
                        </div>
                        <div className="space-y-3 ml-0 sm:ml-2">
                          {partItem.preparations.map((prep, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-white/10 bg-gradient-to-r from-slate-900/80 to-slate-800/70 p-3 sm:p-4"
                            >
                              <div className="flex items-start gap-2 mb-1.5">
                                <ChevronRight className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                                <h4 className="text-sm font-semibold text-white">
                                  {prep.method}
                                </h4>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed ml-0 sm:ml-6 mb-3">
                                {prep.instructions}
                              </p>
                              <div className="flex flex-wrap gap-2 ml-0 sm:ml-6">
                                {prep.dosage && (
                                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary">
                                    Dose: {prep.dosage}
                                  </span>
                                )}
                                {prep.frequency && (
                                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 text-sky-100">
                                    Frequency: {prep.frequency}
                                  </span>
                                )}
                                {prep.duration && (
                                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-100">
                                    Duration: {prep.duration}
                                  </span>
                                )}
                                {prep.timing && (
                                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/25 text-indigo-100">
                                    Timing: {prep.timing}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {partItem.clinical_notes && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2.5">
                        <Activity className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
                          Clinical Notes
                        </h3>
                      </div>
                      <p className="text-xs text-slate-100 leading-relaxed ml-0 sm:ml-6 bg-primary/10 border border-primary/30 rounded-xl p-3 sm:p-4">
                        {partItem.clinical_notes}
                      </p>
                    </div>
                  )}

                  {partItem.contraindications && (
                    <div>
                      <div className="flex items-center gap-2 mb-2.5">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                        <h3 className="text-sm font-semibold text-destructive uppercase tracking-wide">
                          Contraindications
                        </h3>
                      </div>
                      <p className="text-xs text-red-200 leading-relaxed ml-0 sm:ml-6 bg-destructive/10 border border-destructive/35 rounded-xl p-3 sm:p-4">
                        {partItem.contraindications}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export const PlantPart = ({ icon, text, onClick, hasDetail }) => {
  return (
    <Badge
      className={`glassmorphism text-white text-[13px] px-4 py-2 hover:text-black hover:bg-white cursor-pointer rounded-full transition-all ${
        hasDetail ? "hover:ring-2 hover:ring-lime-400/50 active:scale-95" : ""
      }`}
      variant="secondary"
      onClick={onClick}
    >
      {icon} {text}
    </Badge>
  );
};

export const ActiveCompundBadge = ({ text }) => {
  return (
    <Badge
      className="text-[13px] px-3 glassmorphism text-white hover:text-black hover:bg-white cursor-pointer rounded-full"
      variant="secondary"
    >
      {text}
    </Badge>
  );
};
