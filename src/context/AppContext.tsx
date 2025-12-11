import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Lead, GoogleUser, Analytics } from '@/types';
import { getAnalytics } from '@/lib/analytics';

interface AppContextType {
  user: GoogleUser | null;
  setUser: (user: GoogleUser | null) => void;
  leads: Lead[];
  setLeads: (leads: Lead[]) => void;
  analytics: Analytics;
  refreshAnalytics: () => void;
  isAuthenticated: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>(getAnalytics());

  const refreshAnalytics = () => {
    setAnalytics(getAnalytics());
  };

  useEffect(() => {
    refreshAnalytics();
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        leads,
        setLeads,
        analytics,
        refreshAnalytics,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
