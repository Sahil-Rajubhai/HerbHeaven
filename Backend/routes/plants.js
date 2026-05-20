import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { auth } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PLANT_JSON_PATH = path.resolve(
  __dirname,
  "../../Frontend/public/plant.json"
);

// ─── IMAGE UPLOAD CONFIG ───────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/plants");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowed.test(file.mimetype);
    if (extOk && mimeOk) cb(null, true);
    else cb(new Error("Only image files (jpg, png, webp, gif) are allowed."));
  },
});

// ─── HELPERS ───────────────────────────────────────────
function readPlantData() {
  const raw = fs.readFileSync(PLANT_JSON_PATH, "utf-8");
  return JSON.parse(raw);
}

function writePlantData(data) {
  fs.writeFileSync(PLANT_JSON_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function generatePlantId(plants) {
  let maxNum = 1;
  for (const p of plants) {
    const match = p.plant_id?.match(/PLT(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  const next = maxNum + 1;
  return `PLT${String(next).padStart(3, "0")}`;
}

// ─── GET ALL PLANTS (summary) ──────────────────────────
// GET /api/admin/plants
router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const data = readPlantData();
    const summary = (data.plants || []).map((p) => ({
      plant_id: p.plant_id,
      common_names: p.common_names,
      scientific_name: p.scientific_name,
      family: p.family,
      images: [...(p.org_images || []), ...(p.ai_images || [])].slice(0, 1),
    }));
    res.json({ plants: summary, total: summary.length });
  } catch (err) {
    console.error("Get plants error:", err);
    res.status(500).json({ error: "Failed to fetch plants." });
  }
});

// ─── GET SINGLE PLANT (full) ───────────────────────────
// GET /api/admin/plants/:id
router.get("/:id", auth, adminOnly, async (req, res) => {
  try {
    const data = readPlantData();
    const plant = (data.plants || []).find((p) => p.plant_id === req.params.id);
    if (!plant) return res.status(404).json({ error: "Plant not found." });
    res.json({ plant });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch plant." });
  }
});

// ─── ADD NEW PLANT ─────────────────────────────────────
// POST /api/admin/plants
router.post(
  "/",
  auth,
  adminOnly,
  upload.array("images", 10),
  async (req, res) => {
    try {
      const data = readPlantData();
      if (!data.plants) data.plants = [];

      const plantFields = JSON.parse(req.body.plantData || "{}");

      // Generate plant_id
      const plant_id = generatePlantId(data.plants);

      // Process uploaded images
      const imageUrls = (req.files || []).map(
        (f) => `/uploads/plants/${f.filename}`
      );

      const newPlant = {
        plant_id,
        scientific_name: plantFields.scientific_name || "",
        common_names: plantFields.common_names || [],
        common_names_hi: plantFields.common_names_hi || [],
        family: plantFields.family || "",
        genus: plantFields.genus || "",
        description: {
          size: plantFields.description?.size || "",
          size_hi: plantFields.description?.size_hi || "",
        },
        habitat_distribution: {
          native_region: plantFields.habitat_distribution?.native_region || "",
          preferred_climate:
            plantFields.habitat_distribution?.preferred_climate || "",
          soil_requirements:
            plantFields.habitat_distribution?.soil_requirements || "",
          sunlight_needs:
            plantFields.habitat_distribution?.sunlight_needs || "",
          native_region_hi:
            plantFields.habitat_distribution?.native_region_hi || "",
          preferred_climate_hi:
            plantFields.habitat_distribution?.preferred_climate_hi || "",
          soil_requirements_hi:
            plantFields.habitat_distribution?.soil_requirements_hi || "",
          sunlight_needs_hi:
            plantFields.habitat_distribution?.sunlight_needs_hi || "",
        },
        medicinal_uses: {
          therapeutic_properties:
            plantFields.medicinal_uses?.therapeutic_properties || [],
          therapeutic_properties_hi:
            plantFields.medicinal_uses?.therapeutic_properties_hi || [],
          part_used: plantFields.medicinal_uses?.part_used || "",
          part_used_hi: plantFields.medicinal_uses?.part_used_hi || "",
          applications_in_ayush: {
            ayurveda:
              plantFields.medicinal_uses?.applications_in_ayush?.ayurveda || "",
            unani:
              plantFields.medicinal_uses?.applications_in_ayush?.unani || "",
            siddha:
              plantFields.medicinal_uses?.applications_in_ayush?.siddha || "",
            ayurveda_hi:
              plantFields.medicinal_uses?.applications_in_ayush?.ayurveda_hi ||
              "",
            unani_hi:
              plantFields.medicinal_uses?.applications_in_ayush?.unani_hi || "",
            siddha_hi:
              plantFields.medicinal_uses?.applications_in_ayush?.siddha_hi ||
              "",
          },
        },
        phytochemistry: {
          active_compounds: plantFields.phytochemistry?.active_compounds || [],
          active_compounds_hi:
            plantFields.phytochemistry?.active_compounds_hi || [],
          health_benefits: plantFields.phytochemistry?.health_benefits || [],
          health_benefits_hi:
            plantFields.phytochemistry?.health_benefits_hi || [],
          dosage_forms: plantFields.phytochemistry?.dosage_forms || [],
          dosage_forms_hi: plantFields.phytochemistry?.dosage_forms_hi || [],
        },
        image: "NOT AVAILABLE",
        org_images: imageUrls,
        ai_images: [],
      };

      data.plants.push(newPlant);
      writePlantData(data);

      res
        .status(201)
        .json({ message: "Plant added successfully.", plant: newPlant });
    } catch (err) {
      console.error("Add plant error:", err);
      res.status(500).json({ error: "Failed to add plant." });
    }
  }
);

// ─── UPDATE PLANT ──────────────────────────────────────
// PUT /api/admin/plants/:id
router.put(
  "/:id",
  auth,
  adminOnly,
  upload.array("images", 10),
  async (req, res) => {
    try {
      const data = readPlantData();
      const idx = (data.plants || []).findIndex(
        (p) => p.plant_id === req.params.id
      );
      if (idx === -1)
        return res.status(404).json({ error: "Plant not found." });

      const plantFields = JSON.parse(req.body.plantData || "{}");
      const existing = data.plants[idx];

      // New uploaded images
      const newImageUrls = (req.files || []).map(
        (f) => `/uploads/plants/${f.filename}`
      );

      // Merge: keep existing images user didn't remove, add new uploads
      const keptImages = plantFields.kept_images || existing.org_images || [];

      // Update fields
      const updated = {
        ...existing,
        scientific_name:
          plantFields.scientific_name ?? existing.scientific_name,
        common_names: plantFields.common_names ?? existing.common_names,
        common_names_hi:
          plantFields.common_names_hi ?? existing.common_names_hi,
        family: plantFields.family ?? existing.family,
        genus: plantFields.genus ?? existing.genus,
        description: {
          size:
            plantFields.description?.size ?? existing.description?.size ?? "",
          size_hi:
            plantFields.description?.size_hi ??
            existing.description?.size_hi ??
            "",
        },
        habitat_distribution: {
          native_region:
            plantFields.habitat_distribution?.native_region ??
            existing.habitat_distribution?.native_region ??
            "",
          preferred_climate:
            plantFields.habitat_distribution?.preferred_climate ??
            existing.habitat_distribution?.preferred_climate ??
            "",
          soil_requirements:
            plantFields.habitat_distribution?.soil_requirements ??
            existing.habitat_distribution?.soil_requirements ??
            "",
          sunlight_needs:
            plantFields.habitat_distribution?.sunlight_needs ??
            existing.habitat_distribution?.sunlight_needs ??
            "",
          native_region_hi:
            plantFields.habitat_distribution?.native_region_hi ??
            existing.habitat_distribution?.native_region_hi ??
            "",
          preferred_climate_hi:
            plantFields.habitat_distribution?.preferred_climate_hi ??
            existing.habitat_distribution?.preferred_climate_hi ??
            "",
          soil_requirements_hi:
            plantFields.habitat_distribution?.soil_requirements_hi ??
            existing.habitat_distribution?.soil_requirements_hi ??
            "",
          sunlight_needs_hi:
            plantFields.habitat_distribution?.sunlight_needs_hi ??
            existing.habitat_distribution?.sunlight_needs_hi ??
            "",
        },
        medicinal_uses: {
          therapeutic_properties:
            plantFields.medicinal_uses?.therapeutic_properties ??
            existing.medicinal_uses?.therapeutic_properties ??
            [],
          therapeutic_properties_hi:
            plantFields.medicinal_uses?.therapeutic_properties_hi ??
            existing.medicinal_uses?.therapeutic_properties_hi ??
            [],
          part_used:
            plantFields.medicinal_uses?.part_used ??
            existing.medicinal_uses?.part_used ??
            "",
          part_used_hi:
            plantFields.medicinal_uses?.part_used_hi ??
            existing.medicinal_uses?.part_used_hi ??
            "",
          applications_in_ayush: {
            ayurveda:
              plantFields.medicinal_uses?.applications_in_ayush?.ayurveda ??
              existing.medicinal_uses?.applications_in_ayush?.ayurveda ??
              "",
            unani:
              plantFields.medicinal_uses?.applications_in_ayush?.unani ??
              existing.medicinal_uses?.applications_in_ayush?.unani ??
              "",
            siddha:
              plantFields.medicinal_uses?.applications_in_ayush?.siddha ??
              existing.medicinal_uses?.applications_in_ayush?.siddha ??
              "",
            ayurveda_hi:
              plantFields.medicinal_uses?.applications_in_ayush?.ayurveda_hi ??
              existing.medicinal_uses?.applications_in_ayush?.ayurveda_hi ??
              "",
            unani_hi:
              plantFields.medicinal_uses?.applications_in_ayush?.unani_hi ??
              existing.medicinal_uses?.applications_in_ayush?.unani_hi ??
              "",
            siddha_hi:
              plantFields.medicinal_uses?.applications_in_ayush?.siddha_hi ??
              existing.medicinal_uses?.applications_in_ayush?.siddha_hi ??
              "",
          },
        },
        phytochemistry: {
          active_compounds:
            plantFields.phytochemistry?.active_compounds ??
            existing.phytochemistry?.active_compounds ??
            [],
          active_compounds_hi:
            plantFields.phytochemistry?.active_compounds_hi ??
            existing.phytochemistry?.active_compounds_hi ??
            [],
          health_benefits:
            plantFields.phytochemistry?.health_benefits ??
            existing.phytochemistry?.health_benefits ??
            [],
          health_benefits_hi:
            plantFields.phytochemistry?.health_benefits_hi ??
            existing.phytochemistry?.health_benefits_hi ??
            [],
          dosage_forms:
            plantFields.phytochemistry?.dosage_forms ??
            existing.phytochemistry?.dosage_forms ??
            [],
          dosage_forms_hi:
            plantFields.phytochemistry?.dosage_forms_hi ??
            existing.phytochemistry?.dosage_forms_hi ??
            [],
        },
        org_images: [...keptImages, ...newImageUrls],
      };

      data.plants[idx] = updated;
      writePlantData(data);

      res.json({ message: "Plant updated successfully.", plant: updated });
    } catch (err) {
      console.error("Update plant error:", err);
      res.status(500).json({ error: "Failed to update plant." });
    }
  }
);

// ─── DELETE PLANT ──────────────────────────────────────
// DELETE /api/admin/plants/:id
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const data = readPlantData();
    const idx = (data.plants || []).findIndex(
      (p) => p.plant_id === req.params.id
    );
    if (idx === -1) return res.status(404).json({ error: "Plant not found." });

    // Remove uploaded images from disk
    const plant = data.plants[idx];
    for (const imgUrl of plant.org_images || []) {
      const imgPath = path.join(__dirname, "..", imgUrl);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    data.plants.splice(idx, 1);
    writePlantData(data);

    res.json({ message: "Plant deleted successfully." });
  } catch (err) {
    console.error("Delete plant error:", err);
    res.status(500).json({ error: "Failed to delete plant." });
  }
});

export default router;
