import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);

  // On mount, restore session from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem("hh_token");
    const savedUser = localStorage.getItem("hh_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Fetch bookmarks & notes when user logs in
  useEffect(() => {
    if (token) {
      fetchBookmarks();
      fetchNotes();
    } else {
      setBookmarks([]);
      setNotes([]);
    }
  }, [token]);

  const authFetch = async (url, options = {}) => {
    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    return res;
  };

  // ─── AUTH ────────────────────────────────────────────

  const signup = async (data) => {
    const res = await authFetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Signup failed");
    localStorage.setItem("hh_token", json.token);
    localStorage.setItem("hh_user", JSON.stringify(json.user));
    setToken(json.token);
    setUser(json.user);
    return json;
  };

  const login = async (email, password) => {
    const res = await authFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Login failed");
    localStorage.setItem("hh_token", json.token);
    localStorage.setItem("hh_user", JSON.stringify(json.user));
    setToken(json.token);
    setUser(json.user);
    return json;
  };

  const logout = () => {
    localStorage.removeItem("hh_token");
    localStorage.removeItem("hh_user");
    setToken(null);
    setUser(null);
    setBookmarks([]);
    setNotes([]);
  };

  // ─── PROFILE ─────────────────────────────────────────

  const updateProfile = async (data) => {
    const res = await authFetch("/api/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Update failed");
    localStorage.setItem("hh_user", JSON.stringify(json.user));
    setUser(json.user);
    return json;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const res = await authFetch("/api/profile/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Password change failed");
    return json;
  };

  // ─── BOOKMARKS ───────────────────────────────────────

  const fetchBookmarks = async () => {
    try {
      const res = await authFetch("/api/user/bookmarks");
      const json = await res.json();
      if (res.ok) setBookmarks(json.bookmarks || []);
    } catch (err) {
      console.error("Fetch bookmarks error:", err);
    }
  };

  const addBookmark = async (plantId) => {
    const res = await authFetch("/api/user/bookmarks", {
      method: "POST",
      body: JSON.stringify({ plantId }),
    });
    const json = await res.json();
    if (res.ok) setBookmarks(json.bookmarks || []);
    return json;
  };

  const removeBookmark = async (plantId) => {
    const res = await authFetch(`/api/user/bookmarks/${plantId}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok) setBookmarks(json.bookmarks || []);
    return json;
  };

  const isBookmarked = (plantId) => bookmarks.includes(String(plantId));

  // ─── NOTES ───────────────────────────────────────────

  const fetchNotes = async () => {
    try {
      const res = await authFetch("/api/user/notes");
      const json = await res.json();
      if (res.ok) setNotes(json.notes || []);
    } catch (err) {
      console.error("Fetch notes error:", err);
    }
  };

  const addNote = async (plantId, plantName, content) => {
    const res = await authFetch("/api/user/notes", {
      method: "POST",
      body: JSON.stringify({ plantId, plantName, content }),
    });
    const json = await res.json();
    if (res.ok) setNotes(json.notes || []);
    return json;
  };

  const updateNote = async (noteId, content) => {
    const res = await authFetch(`/api/user/notes/${noteId}`, {
      method: "PUT",
      body: JSON.stringify({ content }),
    });
    const json = await res.json();
    if (res.ok) setNotes(json.notes || []);
    return json;
  };

  const deleteNote = async (noteId) => {
    const res = await authFetch(`/api/user/notes/${noteId}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok) setNotes(json.notes || []);
    return json;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        signup,
        login,
        logout,
        updateProfile,
        changePassword,
        bookmarks,
        addBookmark,
        removeBookmark,
        isBookmarked,
        notes,
        addNote,
        updateNote,
        deleteNote,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
