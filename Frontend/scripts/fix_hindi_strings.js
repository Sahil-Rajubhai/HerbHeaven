const fs = require("fs");
const path = require("path");

const inputPath = path.join(__dirname, "..", "public", "plant.json");

function normalizeHindi(text) {
  if (!text || typeof text !== "string") return text;
  let t = text;

  // Fix mixed English fragments
  t = t.replace(/sub\s*उष्णकटिबंधीय|subउष्णकटिबंधीय/gi, "उपोष्णकटिबंधीय");
  t = t.replace(/semi-\s*शुष्क/gi, "अर्ध-शुष्क");
  t = t.replace(/\ban\b/gi, "");
  // Remove stray English article 'a' in common phrases
  t = t.replace(
    /के रूप में कार्य करता है\s+a\s+/g,
    "के रूप में कार्य करता है "
  );
  t = t.replace(/\ba\s+प्राकृतिक/gi, "प्राकृतिक");
  t = t.replace(/\b a \b/gi, " ");

  // Soil phrase grammar improvement
  t = t.replace(
    /उपजाऊ मिट्टी से भरपूर जैविक पदार्थ/gi,
    "जैविक पदार्थ से भरपूर उपजाऊ मिट्टी"
  );

  // Replace ASCII period at end with Hindi danda
  t = t.replace(/[.]\s*$/g, "।");

  // Convert vitamin letters to Devanagari when grouped
  t = t.replace(/विटामिन\s*A\s*,\s*C\s*,\s*E/gi, "विटामिन ए, सी, ई");

  // Normalize multiple spaces
  t = t.replace(/\s{2,}/g, " ");

  // Trim
  t = t.trim();

  return t;
}

function normalizeArray(arr) {
  if (!Array.isArray(arr)) return arr;
  return arr.map((s) => normalizeHindi(s));
}

function processPlant(p) {
  const out = { ...p };

  // description.size_hi
  if (out.description && out.description.size_hi) {
    out.description.size_hi = normalizeHindi(out.description.size_hi);
  }

  // habitat_distribution *_hi
  if (out.habitat_distribution) {
    [
      "native_region_hi",
      "preferred_climate_hi",
      "soil_requirements_hi",
      "sunlight_needs_hi",
    ].forEach((k) => {
      if (out.habitat_distribution[k]) {
        out.habitat_distribution[k] = normalizeHindi(
          out.habitat_distribution[k]
        );
      }
    });
  }

  // medicinal_uses
  if (out.medicinal_uses) {
    if (out.medicinal_uses.therapeutic_properties_hi) {
      out.medicinal_uses.therapeutic_properties_hi = normalizeArray(
        out.medicinal_uses.therapeutic_properties_hi
      );
    }
    if (out.medicinal_uses.part_used_hi) {
      out.medicinal_uses.part_used_hi = normalizeHindi(
        out.medicinal_uses.part_used_hi
      );
    }
    if (out.medicinal_uses.applications_in_ayush) {
      ["ayurveda_hi", "unani_hi", "siddha_hi"].forEach((k) => {
        if (out.medicinal_uses.applications_in_ayush[k]) {
          out.medicinal_uses.applications_in_ayush[k] = normalizeHindi(
            out.medicinal_uses.applications_in_ayush[k]
          );
        }
      });
    }
  }

  // phytochemistry
  if (out.phytochemistry) {
    if (out.phytochemistry.active_compounds_hi) {
      out.phytochemistry.active_compounds_hi = normalizeArray(
        out.phytochemistry.active_compounds_hi
      );
    }
    if (out.phytochemistry.health_benefits_hi) {
      out.phytochemistry.health_benefits_hi = normalizeArray(
        out.phytochemistry.health_benefits_hi
      );
    }
    if (out.phytochemistry.dosage_forms_hi) {
      out.phytochemistry.dosage_forms_hi = normalizeArray(
        out.phytochemistry.dosage_forms_hi
      );
    }
  }

  // common_names_hi
  if (out.common_names_hi) {
    out.common_names_hi = normalizeArray(out.common_names_hi);
  }

  return out;
}

try {
  const raw = fs.readFileSync(inputPath, "utf8");
  const data = JSON.parse(raw);
  if (!Array.isArray(data.plants)) {
    console.error("Unexpected format: plants is not an array");
    process.exit(1);
  }

  const fixedPlants = data.plants.map(processPlant);
  fs.writeFileSync(
    inputPath,
    JSON.stringify({ plants: fixedPlants }, null, 2) + "\n",
    "utf8"
  );
  console.log("Hindi fields normalized in plant.json");
  console.log(`Processed ${fixedPlants.length} plants.`);
} catch (err) {
  console.error("Error normalizing Hindi strings:", err);
  process.exit(1);
}
