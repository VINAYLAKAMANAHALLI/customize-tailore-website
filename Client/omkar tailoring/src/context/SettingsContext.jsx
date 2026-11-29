import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { webApis } from "../api/apiService";

const DEFAULT_SETTINGS = {
  shopName: "Omkar Ladies Tailors",
  tagline: "Exclusive Ladies Custom Stitching & Bridal Wear",
  phone: "+91 99863 68489",
  whatsapp: "+91 99863 68489",
  email: "sujatalakmanahalli@gmail.com",
  address: "Madihal, Near Gayakwad Hall, Dharwad",
  mapEmbedUrl: "https://maps.google.com/maps?q=15.469790,75.020791&z=16&output=embed",
  workingHours: "Mon - Sat: 10:00 AM - 8:00 PM",
  monthlyRevenueTarget: 75000,
  monthlyOrdersTarget: 50,
};

const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: () => { },
});

const mergeSettings = (data) => {
  if (!data || typeof data !== "object") return DEFAULT_SETTINGS;
  const merged = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (typeof DEFAULT_SETTINGS[key] === "number") {
      if (typeof data[key] === "number" && !Number.isNaN(data[key]) && data[key] >= 0) {
        merged[key] = data[key];
      }
    } else if (typeof data[key] === "string" && data[key].trim() !== "") {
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
      const res = await webApis.getShopSettings();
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
