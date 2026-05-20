import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Camera,
  Upload,
  ScanSearch,
  Trash2,
  X,
  CheckCircle2,
  Loader2,
  Leaf,
} from "lucide-react";

function PlantIdentifier() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const groqApiKey = Grok_APi_KEY;
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [matchedPlant, setMatchedPlant] = useState(null);
  const [aiPlantInfo, setAiPlantInfo] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [lastAiQuery, setLastAiQuery] = useState("");
  const [plantsData, setPlantsData] = useState([]);
  const [mode, setMode] = useState("upload"); // 'upload' or 'camera'
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  // Load plant.json on component mount
  useEffect(() => {
    const loadPlantsData = async () => {
      try {
        const response = await fetch("/plant.json");
        if (response.ok) {
          const data = await response.json();
          setPlantsData(Array.isArray(data?.plants) ? data.plants : []);
        }
      } catch (err) {}
    };
    loadPlantsData();
  }, []);

  const getBestDetectedPlantName = (inputResult) => {
    if (!inputResult) return "";
    if ("commonName" in inputResult && inputResult.commonName) {
      return String(inputResult.commonName).trim();
    }
    if (inputResult.results && inputResult.results.length > 0) {
      const top = inputResult.results[0];
      if (
        Array.isArray(top.species?.commonNames) &&
        top.species.commonNames.length > 0
      ) {
        return String(top.species.commonNames[0]).trim();
      }
      if (top.species?.scientificNameWithoutAuthor) {
        return String(top.species.scientificNameWithoutAuthor).trim();
      }
    }
    return "";
  };

  const fetchAiPlantInfo = async (plantName) => {
    if (!plantName || !groqApiKey) return;
    setAiLoading(true);
    setAiPlantInfo("");
    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqApiKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages: [
              {
                role: "system",
                content:
                  "You are a helpful plant expert. Provide concise factual plant information in plain text.",
              },
              {
                role: "user",
                content: `Plant identified as: "${plantName}".

Give a concise summary in 5 short sections:
1) Scientific name
2) Family
3) Key medicinal or traditional uses
4) Main active compounds (if known)
5) Safety note

Rules:
- Plain text only (no markdown table).
- If uncertain, clearly say "not confirmed".`,
              },
            ],
            max_tokens: 420,
            temperature: 0.4,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAiPlantInfo("Unable to fetch AI plant information right now.");
      } else {
        setAiPlantInfo(data?.choices?.[0]?.message?.content?.trim() || "");
      }
    } catch {
      setAiPlantInfo("Unable to fetch AI plant information right now.");
    } finally {
      setAiLoading(false);
    }
  };

  // Search for plant by common name and scientific name when result changes
  useEffect(() => {
    if (result && plantsData.length > 0) {
      let searchTerms = []; // Array to store all search terms from all results

      // Extract common names and scientific names from all results
      if ("commonName" in result && result.commonName) {
        searchTerms.push({
          commonName: result.commonName,
          scientificName: null,
        });
      } else if (result.results && result.results.length > 0) {
        // Try all results, not just the first one
        result.results.forEach((item) => {
          const commonNames =
            Array.isArray(item.species?.commonNames) &&
            item.species.commonNames.length > 0
              ? item.species.commonNames
              : [];
          const scientificName =
            item.species?.scientificNameWithoutAuthor || null;

          // Add all common names as search terms
          commonNames.forEach((commonName) => {
            searchTerms.push({
              commonName,
              scientificName,
            });
          });

          // Also add scientific name alone if no common names
          if (commonNames.length === 0 && scientificName) {
            searchTerms.push({
              commonName: null,
              scientificName,
            });
          }
        });
      }

      if (searchTerms.length > 0) {
        // Helper function to remove author information from scientific name
        const removeAuthorFromScientificName = (scientificName) => {
          if (!scientificName) return "";
          // Remove author information in parentheses and after
          // e.g., "Terminalia bellirica (Gaertn.) Roxb." -> "Terminalia bellirica"
          return scientificName
            .replace(/\s*\([^)]*\).*$/, "")
            .trim()
            .toLowerCase();
        };

        // Helper function to normalize strings for comparison
        const normalizeString = (str) => {
          if (!str) return "";
          return str
            .toLowerCase()
            .trim()
            .replace(/\s+/g, " ") // Normalize whitespace
            .replace(/[-_]/g, "-"); // Normalize hyphens and underscores to hyphens
        };

        // Search for plant by common name or scientific name
        let found = null;
        for (const searchTerm of searchTerms) {
          found = plantsData.find((plant) => {
            // Check common names (exact match and partial match)
            if (searchTerm.commonName) {
              const normalizedSearchTerm = normalizeString(
                searchTerm.commonName
              );
              if (Array.isArray(plant.common_names)) {
                const commonMatch = plant.common_names.some((name) => {
                  const normalizedName = normalizeString(name);
                  const isExactMatch = normalizedName === normalizedSearchTerm;
                  // Partial match (if search term is at least 3 chars)
                  const isPartialMatch =
                    normalizedSearchTerm.length >= 3 &&
                    (normalizedName.includes(normalizedSearchTerm) ||
                      normalizedSearchTerm.includes(normalizedName));

                  if (isExactMatch || isPartialMatch) return true;
                  return false;
                });
                if (commonMatch) {
                  return true;
                }
              }
            }

            // Check scientific name (strip author info for comparison)
            if (searchTerm.scientificName) {
              const normalizedSearchTerm = normalizeString(
                searchTerm.scientificName
              );
              if (plant.scientific_name) {
                const plantScientificName = removeAuthorFromScientificName(
                  plant.scientific_name
                );
                const normalizedPlantName =
                  normalizeString(plantScientificName);
                // Exact match
                if (normalizedPlantName === normalizedSearchTerm) {
                  return true;
                }
                // Partial match for genus and species
                const searchParts = normalizedSearchTerm.split(" ");
                const plantParts = normalizedPlantName.split(" ");
                if (
                  searchParts.length >= 2 &&
                  plantParts.length >= 2 &&
                  searchParts[0] === plantParts[0] && // Genus matches
                  searchParts[1] === plantParts[1] // Species matches
                ) {
                  return true;
                }
              }
            }

            return false;
          });

          // If we found a match, break out of the loop
          if (found) break;
        }

        if (found) {
          setMatchedPlant(found);
          setAiPlantInfo("");
          setAiLoading(false);
          setLastAiQuery("");
          // Automatically redirect to plant details page
          setTimeout(() => {
            navigate(`/explore-plants/${found.plant_id}`);
          }, 500); // Small delay to show the match before redirecting
        } else {
          setMatchedPlant(null);
          const detectedName = getBestDetectedPlantName(result);
          if (detectedName && detectedName !== lastAiQuery) {
            setLastAiQuery(detectedName);
            fetchAiPlantInfo(detectedName);
          }
        }
      } else {
        setMatchedPlant(null);
        const detectedName = getBestDetectedPlantName(result);
        if (detectedName && detectedName !== lastAiQuery) {
          setLastAiQuery(detectedName);
          fetchAiPlantInfo(detectedName);
        }
      }
    } else {
      setMatchedPlant(null);
      setAiPlantInfo("");
      setAiLoading(false);
      setLastAiQuery("");
    }
  }, [result, plantsData, lastAiQuery]);

  // Cleanup camera stream on unmount or mode change
  useEffect(() => {
    return () => {
      stopCamera();
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, []);

  useEffect(() => {
    if (mode !== "camera") {
      stopCamera();
    }
  }, [mode]);

  // Cleanup image preview URL when component unmounts or image changes
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const startCamera = async () => {
    try {
      setCameraError("");
      setCameraStarting(true);
      setCameraActive(false);

      // Try to get back camera first, fallback to any camera
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" }, // Prefer back camera
        });
      } catch (err) {
        // Fallback to any available camera (for desktop)
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          setCameraActive(true);
          setCameraStarting(false);
        };
        // Also set active immediately in case metadata is already loaded
        if (videoRef.current.readyState >= 2) {
          setCameraActive(true);
          setCameraStarting(false);
        }
      }
    } catch (err) {
      setCameraError(t("cameraError"));
      setCameraActive(false);
      setCameraStarting(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
  };

  const captureImage = () => {
    if (!videoRef.current || !cameraActive) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        // Revoke old preview URL if exists
        if (imagePreview) {
          URL.revokeObjectURL(imagePreview);
        }
        const file = new File([blob], "captured-image.jpg", {
          type: "image/jpeg",
        });
        setImage(file);
        setImagePreview(URL.createObjectURL(blob));
        stopCamera();
      }
    }, "image/jpeg");
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Revoke old preview URL if exists
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImage(null);
    setImagePreview(null);
    setResult(null);
    setMatchedPlant(null);
    setAiPlantInfo("");
    setAiLoading(false);
    setLastAiQuery("");
    setError("");
  };

  const identifyPlant = async () => {
    if (!image) {
      setError(t("selectImageFirst"));
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setMatchedPlant(null);
    setAiPlantInfo("");
    setAiLoading(false);
    setLastAiQuery("");

    try {
      const formData = new FormData();

      // IMPORTANT: PlantNet requires the field name to be "images"
      formData.append("images", image);

      const res = await fetch(
        "https://plantidentifier-jwco.onrender.com/api/identify",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const message = data?.error || `Request failed (${res.status})`;
        setError(message);
      } else {
        setResult(data);
      }
    } catch (e) {
      setError(e?.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getCommonName = () => {
    if ("commonName" in result && result.commonName) {
      return result.commonName;
    } else if (result.results && result.results.length > 0) {
      const firstResult = result.results[0];
      if (
        Array.isArray(firstResult.species?.commonNames) &&
        firstResult.species.commonNames.length > 0
      ) {
        return firstResult.species.commonNames[0];
      }
    }
    return null;
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-green-50 via-white to-lime-50 px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-2xl border border-green-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="flex items-center justify-center gap-2 text-green-700">
            <Leaf className="h-6 w-6" />
            <h1 className="text-2xl font-bold sm:text-3xl">
              {t("plantIdentifier")}
            </h1>
          </div>
          <p className="mt-2 text-center text-sm text-gray-600 sm:text-base">
            {t("captureOrUpload")}
          </p>
        </div>

        <div className="glassmorphism mb-6 rounded-2xl border border-white/20 p-4 sm:p-6">
          {/* Mode Toggle */}
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-white/10 p-1">
            <button
              className={`flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition sm:text-base ${
                mode === "upload"
                  ? "btn-gradient text-black"
                  : "text-gray-200 hover:bg-white/10"
              }`}
              onClick={() => {
                setMode("upload");
                stopCamera();
                if (fileInputRef.current) {
                  fileInputRef.current.click();
                }
              }}
            >
              <Upload className="h-4 w-4" />
              {t("uploadImage")}
            </button>
            <button
              className={`flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition sm:text-base ${
                mode === "camera"
                  ? "btn-gradient text-black"
                  : "text-gray-200 hover:bg-white/10"
              }`}
              onClick={() => {
                setMode("camera");
                if (!cameraActive) {
                  startCamera();
                }
              }}
            >
              <Camera className="h-4 w-4" />
              {t("camera")}
            </button>
          </div>

          {/* Camera Mode */}
          {mode === "camera" && (
            <div>
              {cameraError && (
                <div className="mb-4 rounded-lg border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {cameraError}
                </div>
              )}

              <div
                className={`relative mx-auto mb-6 flex min-h-[320px] w-full max-w-2xl items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-black ${
                  cameraActive || cameraStarting ? "block" : "hidden"
                }`}
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 h-full w-full object-cover"
                />

                {cameraStarting && !cameraActive && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 text-sm font-medium text-white">
                    {t("startingCamera")}
                  </div>
                )}

                {cameraActive && (
                  <div className="absolute bottom-4 left-1/2 z-10 flex w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap justify-center gap-2">
                    <button
                      className="btn-gradient inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-black"
                      onClick={captureImage}
                    >
                      <Camera className="h-4 w-4" />
                      {t("capture")}
                    </button>
                    <button
                      className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-black/40 px-4 py-2 text-sm font-semibold text-white hover:bg-black/55"
                      onClick={stopCamera}
                    >
                      <X className="h-4 w-4" />
                      {t("cancelCapture")}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />

          {/* Image Preview */}
          {imagePreview && (
            <div>
              <img
                src={imagePreview}
                alt="Preview"
                className="mx-auto mb-5 w-full max-w-2xl rounded-xl border border-white/20 object-cover shadow-lg"
              />
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  className="btn-gradient inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
                  onClick={identifyPlant}
                  disabled={loading}
                >
                  <ScanSearch className="h-4 w-4" />
                  {loading ? t("identifying") : t("identifyPlant")}
                </button>
                <button
                  className="inline-flex items-center gap-2 rounded-lg border border-red-300/30 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-200 hover:bg-red-500/20 disabled:opacity-60"
                  onClick={clearImage}
                  disabled={loading}
                >
                  <Trash2 className="h-4 w-4" />
                  {t("clear")}
                </button>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-5 rounded-lg border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/5 py-10 text-center text-gray-200">
              <Loader2 className="h-8 w-8 animate-spin text-lime-300" />
              <div className="text-sm font-medium sm:text-base">
                {t("analyzingImage")}
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {result && !loading && (
          <div
            className={`rounded-2xl border p-4 sm:p-6 ${
              matchedPlant
                ? "border-lime-300/40 bg-lime-500/10"
                : "border-white/20 bg-white/70"
            } shadow-sm backdrop-blur`}
          >
            <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-green-800 sm:text-2xl">
              {matchedPlant ? (
                <CheckCircle2 className="h-6 w-6 text-lime-500" />
              ) : (
                <ScanSearch className="h-6 w-6 text-green-700" />
              )}
              {matchedPlant ? t("matchFound") : t("identificationResults")}
            </h3>

            {matchedPlant ? (
              <div>
                <h4 className="mb-3 text-2xl font-bold text-green-800 sm:text-3xl">
                  {matchedPlant.common_names[0]}
                </h4>
                <div className="mb-5 space-y-2 text-sm text-gray-700 sm:text-base">
                  <p>
                    <span className="font-semibold text-green-800">
                      {t("scientificName")}:
                    </span>{" "}
                    <em>{matchedPlant.scientific_name}</em>
                  </p>
                  <p>
                    <span className="font-semibold text-green-800">
                      {t("family")}:
                    </span>{" "}
                    {matchedPlant.family}
                  </p>
                  <p>
                    <span className="font-semibold text-green-800">
                      {t("genus")}:
                    </span>{" "}
                    {matchedPlant.genus}
                  </p>
                  {matchedPlant.description?.size && (
                    <p>
                      <span className="font-semibold text-green-800">
                        {t("size")}:
                      </span>{" "}
                      {matchedPlant.description.size}
                    </p>
                  )}
                  {matchedPlant.habitat_distribution?.native_region && (
                    <p>
                      <span className="font-semibold text-green-800">
                        {t("nativeRegion")}:
                      </span>{" "}
                      {matchedPlant.habitat_distribution.native_region}
                    </p>
                  )}
                </div>

                {matchedPlant.medicinal_uses?.therapeutic_properties &&
                  matchedPlant.medicinal_uses.therapeutic_properties.length >
                    0 && (
                    <div className="mb-5 rounded-xl border border-green-200 bg-white p-4">
                      <strong className="text-base text-green-800 sm:text-lg">
                        {t("therapeuticProperties")}:
                      </strong>
                      <ul className="mt-2 space-y-1 text-sm text-gray-700 sm:text-base">
                        {matchedPlant.medicinal_uses.therapeutic_properties
                          .slice(0, 5)
                          .map((prop, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-0.5 text-lime-500">✓</span>
                              <span>{prop}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}

                <Link
                  to={`/explore-plants/${matchedPlant.plant_id}`}
                  className="btn-gradient inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-black"
                >
                  {t("viewFullDetails")} →
                </Link>
              </div>
            ) : (
              <div>
                <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                  Plant not found in HerbHeaven.
                </div>
                {getCommonName() ? (
                  <div className="mb-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-base text-gray-800">
                    <strong>{t("commonName")}:</strong> {getCommonName()}
                  </div>
                ) : (
                  <>
                    {(result.results ?? []).length === 0 && (
                      <p className="text-gray-600">{t("noResultsReturned")}</p>
                    )}
                    {result.results?.slice(0, 3).map((item, i) => {
                      const sci =
                        item.species?.scientificNameWithoutAuthor || "Unknown";
                      const common =
                        Array.isArray(item.species?.commonNames) &&
                        item.species.commonNames.length > 0
                          ? item.species.commonNames[0]
                          : null;

                      return (
                        <div
                          key={i}
                          className="mb-3 rounded-lg border border-gray-200 bg-white p-4"
                        >
                          <strong className="text-base text-green-800 sm:text-lg">
                            {sci}
                          </strong>
                          {common && (
                            <p className="mt-1 text-sm text-gray-600 sm:text-base">
                              {t("commonName")}: {common}
                            </p>
                          )}
                          {typeof item.score === "number" && (
                            <p className="mt-1 text-sm font-semibold text-lime-600 sm:text-base">
                              {t("confidence")}: {(item.score * 100).toFixed(1)}
                              %
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </>
                )}
                <div className="mt-4 rounded-lg border border-green-200 bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-green-800">
                    AI Plant Info (Groq)
                  </p>
                  {aiLoading ? (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Fetching plant info...
                    </div>
                  ) : aiPlantInfo ? (
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm text-gray-700">
                      {aiPlantInfo}
                    </pre>
                  ) : (
                    <p className="text-sm text-gray-500">
                      AI info is unavailable for this plant right now.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PlantIdentifier;
