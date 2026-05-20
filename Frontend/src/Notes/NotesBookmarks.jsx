import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Bookmark,
  StickyNote,
  Trash2,
  Edit3,
  Save,
  X,
  Leaf,
  ExternalLink,
  PlusCircle,
  BookOpen,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotesBookmarks() {
  const {
    user,
    bookmarks,
    notes,
    removeBookmark,
    addNote,
    updateNote,
    deleteNote,
  } = useAuth();
  const [activeTab, setActiveTab] = useState("bookmarks");
  const [plants, setPlants] = useState([]);
  const { language, t } = useLanguage();
  const [editingNote, setEditingNote] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [newNote, setNewNote] = useState({ plantId: "", content: "" });
  const [showNewNote, setShowNewNote] = useState(false);

  // Load plant data to display bookmark details
  useEffect(() => {
    fetch("/plant.json")
      .then((res) => res.json())
      .then((data) => setPlants(data?.plants || []))
      .catch(() => setPlants([]));
  }, []);

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="text-center glassmorphism rounded-2xl p-8">
          <BookOpen className="h-12 w-12 text-lime-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">
            {t("loginRequired")}
          </h2>
          <p className="text-gray-400 mb-4">{t("loginToAccess")}</p>
          <Link to="/login">
            <Button className="btn-gradient text-black font-semibold">
              {t("signIn")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const bookmarkedPlants = plants.filter((p) => bookmarks.includes(p.plant_id));

  const handleSaveEdit = async (noteId) => {
    await updateNote(noteId, editContent);
    setEditingNote(null);
    setEditContent("");
  };

  const handleAddNote = async () => {
    if (!newNote.plantId || !newNote.content.trim()) return;
    const plant = plants.find(
      (p) => String(p.plant_id) === String(newNote.plantId)
    );
    await addNote(
      Number(newNote.plantId),
      plant?.common_name || "Unknown Plant",
      newNote.content
    );
    setNewNote({ plantId: "", content: "" });
    setShowNewNote(false);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-start justify-center px-4 py-8">
      <div className="w-full max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-lime-400" />
            {t("myLearning")}
          </h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("bookmarks")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "bookmarks"
                ? "bg-lime-400/20 text-lime-400"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Bookmark className="h-4 w-4" />
            {t("bookmarks")} ({bookmarks.length})
          </button>
          <button
            onClick={() => setActiveTab("notes")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "notes"
                ? "bg-lime-400/20 text-lime-400"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <StickyNote className="h-4 w-4" />
            {t("notes")} ({notes.length})
          </button>
        </div>

        {/* Bookmarks Tab */}
        {activeTab === "bookmarks" && (
          <div className="space-y-3">
            {bookmarkedPlants.length === 0 ? (
              <div className="glassmorphism rounded-2xl p-8 text-center">
                <Bookmark className="h-10 w-10 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">{t("noBookmarks")}</p>
                <Link to="/explore-plants">
                  <Button className="mt-4 btn-gradient text-black font-semibold">
                    {t("explorePlants")}
                  </Button>
                </Link>
              </div>
            ) : (
              bookmarkedPlants.map((plant) => (
                <div
                  key={plant.plant_id}
                  className="glassmorphism rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-lg bg-lime-400/10 flex items-center justify-center">
                    <Leaf className="h-6 w-6 text-lime-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-medium">
                      {language === "hi" && plant.common_names_hi?.length > 0
                        ? plant.common_names_hi[0]
                        : plant.common_names?.[0] || plant.scientific_name}
                    </h3>
                    <p className="text-gray-400 text-sm italic">
                      {plant.scientific_name}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/explore-plants/${plant.plant_id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-lime-400 hover:text-lime-300"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeBookmark(plant.plant_id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === "notes" && (
          <div className="space-y-3">
            {/* Add Note Button */}
            {!showNewNote && (
              <Button
                onClick={() => setShowNewNote(true)}
                className="btn-gradient text-black font-semibold"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                {t("newNote")}
              </Button>
            )}

            {/* New Note Form */}
            {showNewNote && (
              <div className="glassmorphism rounded-xl p-4 space-y-3">
                <h3 className="text-white font-medium">{t("addNewNote")}</h3>
                <select
                  value={newNote.plantId}
                  onChange={(e) =>
                    setNewNote((p) => ({ ...p, plantId: e.target.value }))
                  }
                  className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-2 text-sm focus:border-lime-400 focus:outline-none"
                >
                  <option value="" className="bg-gray-900">
                    {t("selectPlant")}
                  </option>
                  {plants.map((p) => (
                    <option
                      key={p.plant_id}
                      value={p.plant_id}
                      className="bg-gray-900"
                    >
                      {language === "hi" && p.common_names_hi?.length > 0
                        ? p.common_names_hi[0]
                        : p.common_names?.[0] || p.scientific_name}
                    </option>
                  ))}
                </select>
                <textarea
                  value={newNote.content}
                  onChange={(e) =>
                    setNewNote((p) => ({ ...p, content: e.target.value }))
                  }
                  placeholder={t("writeNote")}
                  rows={3}
                  className="w-full rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:border-lime-400 focus:outline-none p-3 text-sm resize-none"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleAddNote}
                    disabled={!newNote.plantId || !newNote.content.trim()}
                    className="btn-gradient text-black font-semibold"
                    size="sm"
                  >
                    <Save className="h-4 w-4 mr-1" /> {t("save")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowNewNote(false);
                      setNewNote({ plantId: "", content: "" });
                    }}
                    className="text-gray-400"
                  >
                    <X className="h-4 w-4 mr-1" /> {t("cancel")}
                  </Button>
                </div>
              </div>
            )}

            {notes.length === 0 && !showNewNote ? (
              <div className="glassmorphism rounded-2xl p-8 text-center">
                <StickyNote className="h-10 w-10 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">{t("noNotes")}</p>
              </div>
            ) : (
              notes.map((note) => (
                <div
                  key={note._id}
                  className="glassmorphism rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Leaf className="h-4 w-4 text-lime-400" />
                      <Link
                        to={`/explore-plants/${note.plantId}`}
                        className="text-lime-400 hover:text-lime-300 text-sm font-medium"
                      >
                        {note.plantName || `Plant #${note.plantId}`}
                      </Link>
                    </div>
                    <span className="text-gray-500 text-xs">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {editingNote === note._id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={3}
                        className="w-full rounded-lg bg-white/5 border border-white/10 text-white focus:border-lime-400 focus:outline-none p-3 text-sm resize-none"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSaveEdit(note._id)}
                          className="btn-gradient text-black"
                        >
                          <Save className="h-3 w-3 mr-1" /> {t("save")}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingNote(null)}
                          className="text-gray-400"
                        >
                          {t("cancel")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-300 text-sm whitespace-pre-wrap">
                      {note.content}
                    </p>
                  )}

                  {editingNote !== note._id && (
                    <div className="flex gap-2 pt-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingNote(note._id);
                          setEditContent(note.content);
                        }}
                        className="text-gray-400 hover:text-white h-7 px-2"
                      >
                        <Edit3 className="h-3 w-3 mr-1" /> {t("edit")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteNote(note._id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-400/10 h-7 px-2"
                      >
                        <Trash2 className="h-3 w-3 mr-1" /> {t("delete")}
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
