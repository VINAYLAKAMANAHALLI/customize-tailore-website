import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DEFAULT_SETTINGS = {
  shopName: "Omkar Ladies Tailors",
  tagline: "Exclusive Ladies Custom Stitching & Bridal Wear",
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "info@omkartailors.com",
  address: "Vinay Nagar, Bangalore, Karnataka",
  mapEmbedUrl: "",
  workingHours: "Mon - Sat: 10:00 AM - 8:00 PM",
};

const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: () => {},
});

const mergeSettings = (data) => {
  if (!data || typeof data !== "object") return DEFAULT_SETTINGS;
  const merged = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (typeof data[key] === "string" && data[key].trim() !== "") {
      merged[key] = data[key].trim();
    }
  }
  return merged;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/settings`);
      setSettings(mergeSettings(res.data));
    } catch {
      // Keep fallback defaults if API is unreachable
      setSettings((prev) => prev || DEFAULT_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);

export default SettingsContext;
