import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function SectionTitle({ children }) {
  return (
    <h3 className="text-white font-semibold text-base mt-6 mb-3 border-b border-white/10 pb-2">
      {children}
    </h3>
  );
}

// Comma-separated string ↔ array helpers
const arrToStr = (arr) => (Array.isArray(arr) ? arr.join(", ") : arr || "");
const strToArr = (str) =>
  str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const emptyPlant = {
  scientific_name: "",
  common_names: "",
  common_names_hi: "",
  family: "",
  genus: "",
  description: { size: "", size_hi: "" },
  habitat_distribution: {
    native_region: "",
    preferred_climate: "",
    soil_requirements: "",
    sunlight_needs: "",
    native_region_hi: "",
    preferred_climate_hi: "",
    soil_requirements_hi: "",
    sunlight_needs_hi: "",
  },
  medicinal_uses: {
    therapeutic_properties: "",
    therapeutic_properties_hi: "",
    part_used: "",
    part_used_hi: "",
    applications_in_ayush: {
      ayurveda: "",
      unani: "",
      siddha: "",
      ayurveda_hi: "",
      unani_hi: "",
      siddha_hi: "",
    },
  },
  phytochemistry: {
    active_compounds: "",
    active_compounds_hi: "",
    health_benefits: "",
    health_benefits_hi: "",
    dosage_forms: "",
    dosage_forms_hi: "",
  },
};

function plantToForm(plant) {
  if (!plant) return { ...emptyPlant };
  return {
    scientific_name: plant.scientific_name || "",
    common_names: arrToStr(plant.common_names),
    common_names_hi: arrToStr(plant.common_names_hi),
    family: plant.family || "",
    genus: plant.genus || "",
    description: {
      size: plant.description?.size || "",
      size_hi: plant.description?.size_hi || "",
    },
    habitat_distribution: {
      native_region: plant.habitat_distribution?.native_region || "",
      preferred_climate: plant.habitat_distribution?.preferred_climate || "",
      soil_requirements: plant.habitat_distribution?.soil_requirements || "",
      sunlight_needs: plant.habitat_distribution?.sunlight_needs || "",
      native_region_hi: plant.habitat_distribution?.native_region_hi || "",
      preferred_climate_hi:
        plant.habitat_distribution?.preferred_climate_hi || "",
      soil_requirements_hi:
        plant.habitat_distribution?.soil_requirements_hi || "",
      sunlight_needs_hi: plant.habitat_distribution?.sunlight_needs_hi || "",
    },
    medicinal_uses: {
      therapeutic_properties: arrToStr(
        plant.medicinal_uses?.therapeutic_properties
      ),
      therapeutic_properties_hi: arrToStr(
        plant.medicinal_uses?.therapeutic_properties_hi
      ),
      part_used: plant.medicinal_uses?.part_used || "",
      part_used_hi: plant.medicinal_uses?.part_used_hi || "",
      applications_in_ayush: {
        ayurveda: plant.medicinal_uses?.applications_in_ayush?.ayurveda || "",
        unani: plant.medicinal_uses?.applications_in_ayush?.unani || "",
        siddha: plant.medicinal_uses?.applications_in_ayush?.siddha || "",
        ayurveda_hi:
          plant.medicinal_uses?.applications_in_ayush?.ayurveda_hi || "",
        unani_hi: plant.medicinal_uses?.applications_in_ayush?.unani_hi || "",
        siddha_hi: plant.medicinal_uses?.applications_in_ayush?.siddha_hi || "",
      },
    },
    phytochemistry: {
      active_compounds: arrToStr(plant.phytochemistry?.active_compounds),
      active_compounds_hi: arrToStr(plant.phytochemistry?.active_compounds_hi),
      health_benefits: arrToStr(plant.phytochemistry?.health_benefits),
      health_benefits_hi: arrToStr(plant.phytochemistry?.health_benefits_hi),
      dosage_forms: arrToStr(plant.phytochemistry?.dosage_forms),
      dosage_forms_hi: arrToStr(plant.phytochemistry?.dosage_forms_hi),
    },
  };
}

function formToPlantData(form, keptImages) {
  return {
    scientific_name: form.scientific_name,
    common_names: strToArr(form.common_names),
    common_names_hi: strToArr(form.common_names_hi),
    family: form.family,
    genus: form.genus,
    description: form.description,
    habitat_distribution: form.habitat_distribution,
    medicinal_uses: {
      ...form.medicinal_uses,
      therapeutic_properties: strToArr(
        form.medicinal_uses.therapeutic_properties
      ),
      therapeutic_properties_hi: strToArr(
        form.medicinal_uses.therapeutic_properties_hi
      ),
    },
    phytochemistry: {
      active_compounds: strToArr(form.phytochemistry.active_compounds),
      active_compounds_hi: strToArr(form.phytochemistry.active_compounds_hi),
      health_benefits: strToArr(form.phytochemistry.health_benefits),
      health_benefits_hi: strToArr(form.phytochemistry.health_benefits_hi),
      dosage_forms: strToArr(form.phytochemistry.dosage_forms),
      dosage_forms_hi: strToArr(form.phytochemistry.dosage_forms_hi),
    },
    kept_images: keptImages,
  };
}

export default function PlantForm({ plantId, onBack, onSaved }) {
  const { token } = useAuth();
  const { t } = useLanguage();

  const [form, setForm] = useState({ ...emptyPlant });
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!plantId);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isEdit = !!plantId;

  // Load existing plant data for edit
  useEffect(() => {
    if (!plantId) return;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/plants/${plantId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (res.ok) {
          setForm(plantToForm(json.plant));
          setExistingImages(json.plant.org_images || []);
        } else {
          setError(json.error || "Failed to load plant.");
        }
      } catch {
        setError("Failed to load plant.");
      } finally {
        setLoading(false);
      }
    })();
  }, [plantId, token]);

  // Preview new files
  useEffect(() => {
    const urls = newFiles.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [newFiles]);

  const updateField = (path, value) => {
    setForm((prev) => {
      const keys = path.split(".");
      const copy = JSON.parse(JSON.stringify(prev));
      let obj = copy;
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return copy;
    });
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setNewFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  };

  const removeNewFile = (idx) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (imgUrl) => {
    setExistingImages((prev) => prev.filter((u) => u !== imgUrl));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.scientific_name.trim() || !form.common_names.trim()) {
      setError(t("plantFormRequired"));
      return;
    }

    setSaving(true);
    try {
      const plantData = formToPlantData(form, existingImages);
      const fd = new FormData();
      fd.append("plantData", JSON.stringify(plantData));
      for (const file of newFiles) {
        fd.append("images", file);
      }

      const url = isEdit
        ? `${API_BASE}/api/admin/plants/${plantId}`
        : `${API_BASE}/api/admin/plants`;

      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const json = await res.json();
      if (res.ok) {
        setSuccess(isEdit ? t("plantFormUpdated") : t("plantFormAdded"));
        if (onSaved) setTimeout(() => onSaved(), 1200);
      } else {
        setError(json.error || "Failed to save.");
      }
    } catch (err) {
      setError("Failed to save plant.");
    } finally {
      setSaving(false);
    }
  };

  // Render helper (NOT a component) — avoids remount on re-render
  const renderInput = (label, inputPath, placeholder, textarea) => {
    const value = inputPath.includes(".")
      ? inputPath.split(".").reduce((o, k) => o?.[k], form) ?? ""
      : form[inputPath] ?? "";
    return (
      <div>
        <label className="block text-xs text-gray-400 mb-1">{label}</label>
        {textarea ? (
          <textarea
            value={value}
            onChange={(e) => updateField(inputPath, e.target.value)}
            placeholder={placeholder}
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-lime-400/50 resize-none"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => updateField(inputPath, e.target.value)}
            placeholder={placeholder}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-lime-400/50"
          />
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="text-gray-400 text-center py-20">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
        {t("adminLoading")}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold text-white">
          {isEdit ? t("plantFormEditTitle") : t("plantFormAddTitle")}
        </h2>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 rounded-lg bg-lime-500/10 border border-lime-500/30 text-lime-400 text-sm">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-1">
        {/* ── BASIC INFO ── */}
        <SectionTitle>{t("plantFormBasicInfo")}</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderInput(
            `${t("plantFormScientificName")} *`,
            "scientific_name",
            "e.g. Ocimum tenuiflorum"
          )}
          {renderInput(
            `${t("plantFormCommonNames")} * (${t("plantFormCommaSep")})`,
            "common_names",
            "Holy Basil, Tulsi, Sacred Basil"
          )}
          {renderInput(
            `${t("plantFormCommonNamesHi")} (${t("plantFormCommaSep")})`,
            "common_names_hi",
            "पवित्र तुलसी, तुलसी"
          )}
          {renderInput(t("plantFormFamily"), "family", "Lamiaceae")}
          {renderInput(t("plantFormGenus"), "genus", "Ocimum")}
        </div>

        {/* ── DESCRIPTION ── */}
        <SectionTitle>{t("plantFormDescription")}</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderInput(
            t("plantFormSize"),
            "description.size",
            "Typically grows up to 60 cm"
          )}
          {renderInput(
            `${t("plantFormSize")} (हिंदी)`,
            "description.size_hi",
            "आमतौर पर 60 सेमी तक बढ़ता है"
          )}
        </div>

        {/* ── HABITAT ── */}
        <SectionTitle>{t("plantFormHabitat")}</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderInput(
            t("plantFormNativeRegion"),
            "habitat_distribution.native_region",
            "Indian subcontinent"
          )}
          {renderInput(
            `${t("plantFormNativeRegion")} (हिंदी)`,
            "habitat_distribution.native_region_hi"
          )}
          {renderInput(
            t("plantFormClimate"),
            "habitat_distribution.preferred_climate"
          )}
          {renderInput(
            `${t("plantFormClimate")} (हिंदी)`,
            "habitat_distribution.preferred_climate_hi"
          )}
          {renderInput(
            t("plantFormSoil"),
            "habitat_distribution.soil_requirements"
          )}
          {renderInput(
            `${t("plantFormSoil")} (हिंदी)`,
            "habitat_distribution.soil_requirements_hi"
          )}
          {renderInput(
            t("plantFormSunlight"),
            "habitat_distribution.sunlight_needs"
          )}
          {renderInput(
            `${t("plantFormSunlight")} (हिंदी)`,
            "habitat_distribution.sunlight_needs_hi"
          )}
        </div>

        {/* ── MEDICINAL ── */}
        <SectionTitle>{t("plantFormMedicinal")}</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderInput(
            `${t("plantFormTherapeutic")} (${t("plantFormCommaSep")})`,
            "medicinal_uses.therapeutic_properties",
            "Adaptogenic, Antioxidant, Anti-inflammatory"
          )}
          {renderInput(
            `${t("plantFormTherapeutic")} (हिंदी, ${t("plantFormCommaSep")})`,
            "medicinal_uses.therapeutic_properties_hi"
          )}
          {renderInput(
            t("plantFormPartUsed"),
            "medicinal_uses.part_used",
            "Leaves"
          )}
          {renderInput(
            `${t("plantFormPartUsed")} (हिंदी)`,
            "medicinal_uses.part_used_hi"
          )}
        </div>

        <h4 className="text-sm font-medium text-gray-300 mt-4 mb-2">
          {t("plantFormAyush")}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderInput(
            "Ayurveda",
            "medicinal_uses.applications_in_ayush.ayurveda"
          )}
          {renderInput(
            "Ayurveda (हिंदी)",
            "medicinal_uses.applications_in_ayush.ayurveda_hi"
          )}
          {renderInput("Unani", "medicinal_uses.applications_in_ayush.unani")}
          {renderInput(
            "Unani (हिंदी)",
            "medicinal_uses.applications_in_ayush.unani_hi"
          )}
          {renderInput("Siddha", "medicinal_uses.applications_in_ayush.siddha")}
          {renderInput(
            "Siddha (हिंदी)",
            "medicinal_uses.applications_in_ayush.siddha_hi"
          )}
        </div>

        {/* ── PHYTOCHEMISTRY ── */}
        <SectionTitle>{t("plantFormPhytochem")}</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderInput(
            `${t("plantFormCompounds")} (${t("plantFormCommaSep")})`,
            "phytochemistry.active_compounds",
            "Eugenol, Rosmarinic acid"
          )}
          {renderInput(
            `${t("plantFormCompounds")} (हिंदी, ${t("plantFormCommaSep")})`,
            "phytochemistry.active_compounds_hi"
          )}
          {renderInput(
            `${t("plantFormBenefits")} (${t("plantFormCommaSep")})`,
            "phytochemistry.health_benefits",
            "Helps in stress relief..."
          )}
          {renderInput(
            `${t("plantFormBenefits")} (हिंदी, ${t("plantFormCommaSep")})`,
            "phytochemistry.health_benefits_hi"
          )}
          {renderInput(
            `${t("plantFormDosage")} (${t("plantFormCommaSep")})`,
            "phytochemistry.dosage_forms",
            "Tea, Capsules, Tinctures"
          )}
          {renderInput(
            `${t("plantFormDosage")} (हिंदी, ${t("plantFormCommaSep")})`,
            "phytochemistry.dosage_forms_hi"
          )}
        </div>

        {/* ── IMAGES ── */}
        <SectionTitle>{t("plantFormImages")}</SectionTitle>

        {/* Existing images */}
        {existingImages.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">
              {t("plantFormExistingImages")}
            </p>
            <div className="flex flex-wrap gap-3">
              {existingImages.map((url, i) => (
                <div key={i} className="relative group">
                  <img
                    src={url.startsWith("http") ? url : `${API_BASE}${url}`}
                    alt={`Plant ${i + 1}`}
                    className="w-24 h-24 object-cover rounded-lg border border-white/10"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(url)}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* New images preview */}
        {previews.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">
              {t("plantFormNewImages")}
            </p>
            <div className="flex flex-wrap gap-3">
              {previews.map((url, i) => (
                <div key={i} className="relative group">
                  <img
                    src={url}
                    alt={`New ${i + 1}`}
                    className="w-24 h-24 object-cover rounded-lg border border-lime-400/30"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewFile(i)}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload button */}
        <label className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-dashed border-white/20 rounded-lg text-sm text-gray-300 hover:border-lime-400/50 hover:text-lime-400 transition-colors cursor-pointer">
          <Upload className="h-4 w-4" />
          {t("plantFormUploadImages")}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        {/* ── SUBMIT ── */}
        <div className="pt-6 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-lime-500 hover:bg-lime-600 text-black font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving
              ? t("plantFormSaving")
              : isEdit
              ? t("plantFormUpdate")
              : t("plantFormAdd")}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2.5 bg-white/5 text-gray-300 hover:text-white rounded-lg transition-colors"
          >
            {t("cancel")}
          </button>
        </div>
      </form>
    </div>
  );
}
