import React, { useEffect, useRef, useState } from "react";
import PlantVisuals from "./PlantVisuals";
import PlantBasic from "./PlantBasic";
import AudioDetails from "./AudioDetails";
import PlantMedicinal from "./PlantMedicinal";
import PlantBenefits from "./PlantBenefits";
import { useLoaderData } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  Bookmark,
  BookmarkCheck,
  Bot,
  Save,
  Send,
  StickyNote,
  X,
} from "lucide-react";

export default function PlantDetails() {
  const plantData = useLoaderData();
  const { language, t } = useLanguage();
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const {
    isAuthenticated,
    isBookmarked,
    addBookmark,
    removeBookmark,
    addNote,
  } = useAuth();
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      content:
        "Ask me anything about this plant. I can use the plant details and a quick online reference to help.",
    },
  ]);
  const chatEndRef = useRef(null);

  const handleSaveNote = async () => {
    if (!noteContent.trim()) return;
    setNoteSaving(true);
    try {
      await addNote(plantData.plant_id, getDisplayName(), noteContent);
      setNoteContent("");
      setShowNoteInput(false);
    } catch (err) {
      console.error("Failed to save note:", err);
    } finally {
      setNoteSaving(false);
    }
  };
  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isChatOpen]);
  console.log(plantData);
  const isEmpty =
    plantData == undefined ||
    plantData.length == undefined ||
    plantData.length == 0
      ? false
      : true;

  // Helper to get text based on language
  const getText = (field, hiField) => {
    if (language === "hi" && plantData[hiField]) {
      return plantData[hiField];
    }
    return plantData[field] || "";
  };

  const getNestedText = (parent, field) => {
    if (!plantData[parent]) return "";
    const hiField = `${field}_hi`;
    if (language === "hi" && plantData[parent][hiField]) {
      return plantData[parent][hiField];
    }
    return plantData[parent][field] || "";
  };

  const getArray = (parent, field) => {
    if (!plantData[parent]) return [];
    const hiField = `${field}_hi`;
    if (language === "hi" && plantData[parent][hiField]) {
      return plantData[parent][hiField];
    }
    return plantData[parent][field] || [];
  };

  // Get display name
  const getDisplayName = () => {
    if (language === "hi" && Array.isArray(plantData?.common_names_hi)) {
      const hiName = plantData.common_names_hi.find(
        (name) => typeof name === "string" && name.trim().length > 0
      );
      if (hiName) return hiName;
    }
    const enName = Array.isArray(plantData?.common_names)
      ? plantData.common_names.find(
          (name) => typeof name === "string" && name.trim().length > 0
        )
      : null;
    if (enName) return enName;
    return plantData?.scientific_name || "";
  };

  const getEnglishName = () => {
    const enName = Array.isArray(plantData?.common_names)
      ? plantData.common_names.find(
          (name) => typeof name === "string" && name.trim().length > 0
        )
      : null;
    return enName || plantData?.scientific_name || "";
  };

  const getVisualImages = () => {
    const aiImages = Array.isArray(plantData?.ai_images)
      ? plantData.ai_images
      : [];
    const orgImages = Array.isArray(plantData?.org_images)
      ? plantData.org_images
      : [];
    const merged = [...aiImages, ...orgImages].filter(
      (url) => typeof url === "string" && url.trim().length > 0
    );

    if (merged.length > 0) return merged;

    if (
      typeof plantData?.image === "string" &&
      plantData.image.trim().length > 0 &&
      plantData.image !== "NOT AVAILABLE"
    ) {
      return [plantData.image];
    }

    return undefined;
  };

  const sendChatMessage = async () => {
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading || !plantData?.plant_id) return;

    const userMessage = { role: "user", content: trimmed };
    const nextMessages = [...chatMessages, userMessage];
    setChatMessages(nextMessages);
    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/plants/${plantData.plant_id}/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            lang: language,
            history: nextMessages.filter(
              (msg) => msg.role === "user" || msg.role === "assistant"
            ),
          }),
        }
      );

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(text || "Request failed");
      }

      const data = await response.json();
      const reply = data?.reply || t("somethingWentWrong");

      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    } catch (err) {
      console.error("Plant chat error:", err);
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Warning: ${t("somethingWentWrong")}` },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    !isEmpty && (
      <div className="relative w-screen p-5 sm:px-10 px-5 h-max gap-y-5 sm:gap-y-0 sm:h-[90vh] flex sm:flex-row flex-col justify-evenly items-center">
        {/* Bookmark Button */}
        {isAuthenticated && plantData?.plant_id && (
          <button
            onClick={() =>
              isBookmarked(plantData.plant_id)
                ? removeBookmark(plantData.plant_id)
                : addBookmark(plantData.plant_id)
            }
            className="absolute top-6 right-6 z-10 p-2 rounded-full glassmorphism hover:scale-110 transition-transform"
            title={
              isBookmarked(plantData.plant_id)
                ? t("removeBookmark")
                : t("bookmarkThisPlant")
            }
          >
            {isBookmarked(plantData.plant_id) ? (
              <BookmarkCheck className="h-5 w-5 text-lime-400" />
            ) : (
              <Bookmark className="h-5 w-5 text-gray-400" />
            )}
          </button>
        )}
        {/* Add Note Button */}
        {isAuthenticated && plantData?.plant_id && (
          <button
            onClick={() => setShowNoteInput(true)}
            className="absolute top-[72px] right-6 z-10 p-2 rounded-full glassmorphism hover:scale-110 transition-transform"
            title={t("addANote")}
          >
            <StickyNote className="h-5 w-5 text-gray-400 hover:text-lime-400" />
          </button>
        )}
        {/* Note Input Modal */}
        {showNoteInput && (
          <div className="absolute top-[120px] right-6 z-20 w-72 glassmorphism rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-white text-sm font-medium">{t("addNote")}</h3>
              <button
                onClick={() => {
                  setShowNoteInput(false);
                  setNoteContent("");
                }}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder={t("writeNote")}
              rows={3}
              className="w-full rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:border-lime-400 focus:outline-none p-3 text-sm resize-none"
              autoFocus
            />
            <button
              onClick={handleSaveNote}
              disabled={!noteContent.trim() || noteSaving}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg btn-gradient text-black text-sm font-semibold disabled:opacity-50"
            >
              <Save className="h-3 w-3" />
              {noteSaving ? t("saving") : t("save")}
            </button>
          </div>
        )}
        <PlantBasic
          size={getNestedText("description", "size")}
          region={getNestedText("habitat_distribution", "native_region")}
          climate={getNestedText("habitat_distribution", "preferred_climate")}
          sunlight={getNestedText("habitat_distribution", "sunlight_needs")}
          soil={getNestedText("habitat_distribution", "soil_requirements")}
        />
        <section className="h-full sm:w-max w-full flex flex-col sm:gap-y-0 gap-y-5 justify-evenly">
          <PlantBenefits
            ayushBenefits={plantData.medicinal_uses.applications_in_ayush}
            healthBenefits={getArray("phytochemistry", "health_benefits")}
            language={language}
          />
          <AudioDetails
            audioSrc={`${API_BASE}/api/plants/${plantData.plant_id}/audio?lang=${language}`}
          />
          <PlantVisuals
            images={getVisualImages()}
            videos={plantData.videos}
            models={plantData.models}
            plantName={getDisplayName()}
            plantNameEnglish={getEnglishName()}
          />
        </section>
        <PlantMedicinal
          plantId={plantData.plant_id}
          plantParts={getNestedText("medicinal_uses", "part_used")}
          activeCompunds={getArray("phytochemistry", "active_compounds")}
          therapeutics={getArray("medicinal_uses", "therapeutic_properties")}
          dosages={getArray("phytochemistry", "dosage_forms")}
        />

        {/* Chat Launcher */}
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-lime-500 text-black shadow-lg shadow-lime-500/30 transition-transform hover:scale-105"
          title="Open plant chat"
        >
          <Bot className="h-6 w-6" />
        </button>

        {/* Chat Overlay */}
        {isChatOpen && (
          <button
            className="fixed inset-0 z-30 bg-black/30"
            onClick={() => setIsChatOpen(false)}
            aria-label="Close chat overlay"
          />
        )}

        {/* Chat Panel */}
        <aside
          className={`fixed right-0 top-0 z-40 h-full w-[92%] max-w-md transform bg-white shadow-2xl transition-transform duration-300 sm:w-[420px] ${
            isChatOpen ? "translate-x-0" : "translate-x-full"
          }`}
          aria-hidden={!isChatOpen}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lime-500 text-black">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {getDisplayName() || "Plant Details"}
                  </p>
                  <p className="text-xs text-gray-500">Plant Chat</p>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="rounded-full p-1 text-gray-500 hover:text-gray-900"
                aria-label="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="space-y-4">
                {chatMessages.map((msg, index) => (
                  <div
                    key={`${msg.role}-${index}`}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                        msg.role === "user"
                          ? "bg-lime-500 text-black"
                          : "bg-gray-100 text-gray-800"
                      }`}
                      style={{ whiteSpace: "pre-wrap" }}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl bg-gray-100 px-4 py-2 text-sm text-gray-500">
                      Thinking...
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>

            <div className="border-t border-gray-200 p-3">
              <div className="flex items-center gap-2">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
                  placeholder="Ask about this plant"
                  className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:border-lime-500 focus:outline-none"
                  disabled={chatLoading}
                />
                <button
                  onClick={sendChatMessage}
                  disabled={chatLoading || !chatInput.trim()}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-500 text-black transition hover:scale-105 disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    )
  );
}
