import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  User,
  Mail,
  BookOpen,
  Lock,
  LogOut,
  Save,
  ChevronRight,
} from "lucide-react";

export default function Profile() {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",

    bio: user?.bio || "",
    role: user?.role || "general",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);
    try {
      await updateProfile(profileForm);
      setMessage({ type: "success", text: t("profileUpdated") });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setMessage({ type: "error", text: t("passwordsDoNotMatch") });
      return;
    }
    setLoading(true);
    try {
      await changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      setMessage({ type: "success", text: t("passwordChanged") });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const tabs = [
    { id: "profile", label: t("profile"), icon: User },
    { id: "password", label: t("security"), icon: Lock },
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-start justify-center px-4 py-8">
      <div className="w-full max-w-2xl space-y-6">
        {/* User Header */}
        <div className="glassmorphism rounded-2xl p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-lime-400/20 flex items-center justify-center">
            <span className="text-2xl font-bold text-lime-400">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white">{user.name}</h1>
            <p className="text-gray-400 text-sm">{user.email}</p>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {t("logout")}
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setMessage({ type: "", text: "" });
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-lime-400/20 text-lime-400"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Message */}
        {message.text && (
          <div
            className={`p-3 rounded-lg text-sm ${
              message.type === "success"
                ? "bg-green-500/10 border border-green-500/30 text-green-400"
                : "bg-red-500/10 border border-red-500/30 text-red-400"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <form
            onSubmit={handleProfileUpdate}
            className="glassmorphism rounded-2xl p-6 space-y-5"
          >
            <h2 className="text-lg font-semibold text-white mb-2">
              {t("personalDetails")}
            </h2>

            <div className="space-y-2">
              <Label className="text-gray-300">{t("fullName")}</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, name: e.target.value }))
                  }
                  required
                  className="pl-10 bg-white/5 border-white/10 text-white focus:border-lime-400"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">{t("email")}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={user.email}
                  disabled
                  className="pl-10 bg-white/5 border-white/10 text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">{t("bio")}</Label>
              <textarea
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, bio: e.target.value }))
                }
                placeholder={t("bioPlaceholder")}
                maxLength={500}
                rows={3}
                className="w-full rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:border-lime-400 focus:outline-none p-3 text-sm resize-none"
              />
              <p className="text-xs text-gray-500 text-right">
                {profileForm.bio.length}/500
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="btn-gradient text-black font-semibold"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? t("saving") : t("saveChanges")}
            </Button>
          </form>
        )}

        {/* Password Tab */}
        {activeTab === "password" && (
          <form
            onSubmit={handlePasswordChange}
            className="glassmorphism rounded-2xl p-6 space-y-5"
          >
            <h2 className="text-lg font-semibold text-white mb-2">
              {t("changePassword")}
            </h2>

            <div className="space-y-2">
              <Label className="text-gray-300">{t("currentPassword")}</Label>
              <Input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    currentPassword: e.target.value,
                  }))
                }
                required
                className="bg-white/5 border-white/10 text-white focus:border-lime-400"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">{t("newPassword")}</Label>
              <Input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    newPassword: e.target.value,
                  }))
                }
                required
                minLength={6}
                className="bg-white/5 border-white/10 text-white focus:border-lime-400"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">{t("confirmNewPassword")}</Label>
              <Input
                type="password"
                value={passwordForm.confirmNewPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    confirmNewPassword: e.target.value,
                  }))
                }
                required
                minLength={6}
                className="bg-white/5 border-white/10 text-white focus:border-lime-400"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="btn-gradient text-black font-semibold"
            >
              <Lock className="h-4 w-4 mr-2" />
              {loading ? t("changing") : t("changePassword")}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
