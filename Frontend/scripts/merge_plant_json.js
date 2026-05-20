const fs = require("fs");
const path = require("path");

const plantPath = path.join(__dirname, "..", "public", "plant.json");
const hindiPath = path.join(__dirname, "..", "public", "hindi_plant.json");
const outputPath = path.join(__dirname, "..", "public", "plant.json");

try {
  const plantData = JSON.parse(fs.readFileSync(plantPath, "utf8"));
  const hindiData = JSON.parse(fs.readFileSync(hindiPath, "utf8"));

  // Create a map of Hindi plants by plant_id
  const hindiMap = {};
  hindiData.plants.forEach((hp) => {
    hindiMap[hp.plant_id] = hp;
  });

  // Merge Hindi fields into English plant data
  const mergedPlants = plantData.plants.map((plant) => {
    const hindi = hindiMap[plant.plant_id];
    if (!hindi) return plant;

    const merged = { ...plant };

    // Add Hindi common names
    merged.common_names_hi = hindi.common_names;

    // Add Hindi description
    if (hindi.description?.size) {
      merged.description = {
        ...merged.description,
        size_hi: hindi.description.size,
      };
    }

    // Add Hindi habitat_distribution
    if (hindi.habitat_distribution) {
      merged.habitat_distribution = {
        ...merged.habitat_distribution,
        native_region_hi: hindi.habitat_distribution.native_region,
        preferred_climate_hi: hindi.habitat_distribution.preferred_climate,
        soil_requirements_hi: hindi.habitat_distribution.soil_requirements,
        sunlight_needs_hi: hindi.habitat_distribution.sunlight_needs,
      };
    }

    // Add Hindi medicinal_uses
    if (hindi.medicinal_uses) {
      merged.medicinal_uses = {
        ...merged.medicinal_uses,
        therapeutic_properties_hi: hindi.medicinal_uses.therapeutic_properties,
        part_used_hi: hindi.medicinal_uses.part_used,
      };

      if (hindi.medicinal_uses.applications_in_ayush) {
        merged.medicinal_uses.applications_in_ayush = {
          ...merged.medicinal_uses.applications_in_ayush,
          ayurveda_hi: hindi.medicinal_uses.applications_in_ayush.ayurveda,
          unani_hi: hindi.medicinal_uses.applications_in_ayush.unani,
          siddha_hi: hindi.medicinal_uses.applications_in_ayush.siddha,
        };
      }
    }

    // Add Hindi phytochemistry
    if (hindi.phytochemistry) {
      merged.phytochemistry = {
        ...merged.phytochemistry,
        active_compounds_hi: hindi.phytochemistry.active_compounds,
        health_benefits_hi: hindi.phytochemistry.health_benefits,
        dosage_forms_hi: hindi.phytochemistry.dosage_forms,
      };
    }

    return merged;
  });

  const output = { plants: mergedPlants };
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");

  console.log("Successfully merged Hindi translations into plant.json");
  console.log(`Merged ${mergedPlants.length} plants.`);
} catch (err) {
  console.error("Error merging plant data:", err);
  process.exit(1);
}
