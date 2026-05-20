import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Users,
  Leaf,
  Bookmark,
  StickyNote,
  UserPlus,
  Trash2,
  ShieldCheck,
  Shield,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import PlantForm from "./PlantForm";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AdminDashboard() {
  const { user, token, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [plants, setPlants] = useState([]);
  const [plantSearch, setPlantSearch] = useState("");
  const [plantView, setPlantView] = useState(null); // null | "add" | plantId

  // Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      navigate("/");
    }
  }, [isAuthenticated, user, navigate]);

  const adminFetch = async (url, options = {}) => {
    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
    return res;
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const res = await adminFetch("/api/admin/stats");
      const json = await res.json();
      if (res.ok) setStats(json);
      else setError(json.error);
    } catch (err) {
      setError("Failed to load stats");
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      const res = await adminFetch("/api/admin/users");
      const json = await res.json();
      if (res.ok) setUsers(json.users || []);
      else setError(json.error);
    } catch (err) {
      setError("Failed to load users");
    }
  };

  // Fetch plants
  const fetchPlants = async () => {
    try {
      const res = await adminFetch("/api/admin/plants");
      const json = await res.json();
      if (res.ok) setPlants(json.plants || []);
      else setError(json.error);
    } catch (err) {
      setError("Failed to load plants");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchUsers(), fetchPlants()]);
      setLoading(false);
    };
    if (token && user?.role === "admin") loadData();
  }, [token, user]);

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`${t("adminDeleteConfirm")} "${userName}"?`)) return;
    setActionMsg("");
    try {
      const res = await adminFetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u._id !== userId));
        setActionMsg(t("adminUserDeleted"));
        fetchStats(); // refresh stats
      } else {
        setActionMsg(json.error);
      }
    } catch {
      setActionMsg("Failed to delete user");
    }
  };

  const handleDeletePlant = async (plantId, plantName) => {
    if (!window.confirm(`${t("adminDeleteConfirm")} "${plantName}"?`)) return;
    setActionMsg("");
    try {
      const res = await adminFetch(`/api/admin/plants/${plantId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok) {
        setPlants((prev) => prev.filter((p) => p.plant_id !== plantId));
        setActionMsg(t("plantFormDeleted"));
        fetchStats();
      } else {
        setActionMsg(json.error);
      }
    } catch {
      setActionMsg("Failed to delete plant");
    }
  };

  if (!isAuthenticated || user?.role !== "admin") return null;

  const statCards = stats
    ? [
        {
          label: t("adminTotalUsers"),
          value: stats.totalUsers,
          icon: Users,
          color: "text-blue-400",
          bg: "bg-blue-400/20",
        },
        {
          label: t("adminTotalPlants"),
          value: stats.totalPlants,
          icon: Leaf,
          color: "text-lime-400",
          bg: "bg-lime-400/20",
        },
        {
          label: t("adminTotalBookmarks"),
          value: stats.totalBookmarks,
          icon: Bookmark,
          color: "text-yellow-400",
          bg: "bg-yellow-400/20",
        },
        {
          label: t("adminTotalNotes"),
          value: stats.totalNotes,
          icon: StickyNote,
          color: "text-purple-400",
          bg: "bg-purple-400/20",
        },
        {
          label: t("adminRecentSignups"),
          value: stats.recentSignups,
          icon: UserPlus,
          color: "text-green-400",
          bg: "bg-green-400/20",
        },
      ]
    : [];

  const tabs = [
    { id: "dashboard", label: t("adminDashboard") },
    { id: "users", label: t("adminManageUsers") },
    { id: "plants", label: t("adminManagePlants") },
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] px-4 py-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck className="h-8 w-8 text-lime-400" />
        <h1 className="text-3xl font-bold text-white">{t("adminPanel")}</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setActionMsg("");
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-lime-400/20 text-lime-400"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Action message */}
      {actionMsg && (
        <div className="mb-4 p-3 rounded-lg bg-lime-500/10 border border-lime-500/30 text-lime-400 text-sm">
          {actionMsg}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-gray-400 text-center py-20">
          {t("adminLoading")}
        </div>
      ) : (
        <>
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div>
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {statCards.map((card, i) => (
                  <div
                    key={i}
                    className="glassmorphism rounded-xl p-5 flex items-center gap-4"
                  >
                    <div
                      className={`w-12 h-12 rounded-lg ${card.bg} flex items-center justify-center`}
                    >
                      <card.icon className={`h-6 w-6 ${card.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {card.value}
                      </p>
                      <p className="text-sm text-gray-400">{card.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Role Breakdown */}
              {stats?.roleBreakdown && (
                <div className="glassmorphism rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-4">
                    {t("adminRoleBreakdown")}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(stats.roleBreakdown).map(
                      ([role, count]) => (
                        <div
                          key={role}
                          className="bg-white/5 rounded-lg p-3 text-center"
                        >
                          <p className="text-xl font-bold text-lime-400">
                            {count}
                          </p>
                          <p className="text-xs text-gray-400 capitalize">
                            {role}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === "users" && (
            <div className="glassmorphism rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400">
                      <th className="text-left p-4">{t("adminUserName")}</th>
                      <th className="text-left p-4">{t("email")}</th>
                      <th className="text-left p-4">{t("role")}</th>
                      <th className="text-left p-4">{t("adminJoined")}</th>
                      <th className="text-right p-4">{t("adminActions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr
                        key={u._id}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-lime-400/20 flex items-center justify-center">
                              <span className="text-xs font-bold text-lime-400">
                                {u.name?.charAt(0)?.toUpperCase() || "U"}
                              </span>
                            </div>
                            <span className="text-white font-medium">
                              {u.name}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-gray-400">{u.email}</td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium capitalize ${
                              u.role === "admin"
                                ? "bg-red-400/20 text-red-400"
                                : "bg-lime-400/20 text-lime-400"
                            }`}
                          >
                            {u.role === "admin" && (
                              <Shield className="h-3 w-3" />
                            )}
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-gray-400">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-right">
                          {String(u._id) !== String(user._id) && (
                            <button
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              className="p-2 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors"
                              title={t("delete")}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {users.length === 0 && (
                <p className="text-gray-400 text-center py-8">
                  {t("adminNoUsers")}
                </p>
              )}
            </div>
          )}

          {/* Plants Tab */}
          {activeTab === "plants" && (
            <div>
              {plantView ? (
                <PlantForm
                  plantId={plantView === "add" ? null : plantView}
                  onBack={() => setPlantView(null)}
                  onSaved={() => {
                    setPlantView(null);
                    fetchPlants();
                    fetchStats();
                  }}
                />
              ) : (
                <>
                  {/* Search + Add */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder={t("plantFormSearch")}
                        value={plantSearch}
                        onChange={(e) => setPlantSearch(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-lime-400/50"
                      />
                    </div>
                    <button
                      onClick={() => setPlantView("add")}
                      className="flex items-center gap-2 px-4 py-2 bg-lime-500 hover:bg-lime-600 text-black font-medium rounded-lg text-sm transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      {t("plantFormAddTitle")}
                    </button>
                  </div>

                  {/* Plant list */}
                  <div className="glassmorphism rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/10 text-gray-400">
                            <th className="text-left p-4">
                              {t("plantFormId")}
                            </th>
                            <th className="text-left p-4">
                              {t("plantFormPlantName")}
                            </th>
                            <th className="text-left p-4">
                              {t("plantFormScientificName")}
                            </th>
                            <th className="text-left p-4">
                              {t("plantFormFamily")}
                            </th>
                            <th className="text-right p-4">
                              {t("adminActions")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {plants
                            .filter((p) => {
                              if (!plantSearch.trim()) return true;
                              const q = plantSearch.toLowerCase();
                              return (
                                p.plant_id?.toLowerCase().includes(q) ||
                                p.common_names?.some((n) =>
                                  n.toLowerCase().includes(q)
                                ) ||
                                p.scientific_name?.toLowerCase().includes(q)
                              );
                            })
                            .map((p) => (
                              <tr
                                key={p.plant_id}
                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                              >
                                <td className="p-4 text-gray-400 font-mono text-xs">
                                  {p.plant_id}
                                </td>
                                <td className="p-4 text-white font-medium">
                                  {p.common_names?.[0] || "—"}
                                </td>
                                <td className="p-4 text-gray-400 italic">
                                  {p.scientific_name}
                                </td>
                                <td className="p-4 text-gray-400">
                                  {p.family}
                                </td>
                                <td className="p-4 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <button
                                      onClick={() => setPlantView(p.plant_id)}
                                      className="p-2 rounded-lg text-lime-400 hover:bg-lime-400/10 transition-colors"
                                      title={t("edit")}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleDeletePlant(
                                          p.plant_id,
                                          p.common_names?.[0] || p.plant_id
                                        )
                                      }
                                      className="p-2 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors"
                                      title={t("delete")}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                    {plants.length === 0 && (
                      <p className="text-gray-400 text-center py-8">
                        {t("adminNoPlants")}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
