'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';
import { SITE as DEFAULTS } from './site';

const SettingsContext = createContext(null);

// Loads admin-editable site config from the backend and merges over static defaults.
// Every public-facing identity/contact/event string flows through this — making the
// whole site controllable from the admin panel.
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings({ ...DEFAULTS, ...data.data });
    } catch (_) {
      setSettings(DEFAULTS);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return <SettingsContext.Provider value={{ settings, loaded, reload: load }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  // Graceful fallback if used outside provider (e.g. isolated tests)
  if (!ctx) return { settings: DEFAULTS, loaded: true, reload: () => {} };
  return ctx;
}
