"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ApiKeyContextType {
  apiKey: string | null;
  setApiKey: (key: string) => void;
  isApiKeyStored: boolean;
}

const ApiKeyContext = createContext<ApiKeyContextType | undefined>(undefined);

const API_KEY_STORAGE_KEY = 'gemini-api-key';

function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [isApiKeyStored, setIsApiKeyStored] = useState(false);

  useEffect(() => {
    const storedApiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (storedApiKey) {
      setApiKeyState(storedApiKey);
      setIsApiKeyStored(true);
    }
  }, []);

  const setApiKey = (key: string) => {
    if (key) {
      localStorage.setItem(API_KEY_STORAGE_KEY, key);
      setApiKeyState(key);
      setIsApiKeyStored(true);
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
      setApiKeyState(null);
      setIsApiKeyStored(false);
    }
  };

  return (
    <ApiKeyContext.Provider value={{ apiKey, setApiKey, isApiKeyStored }}>
      {children}
    </ApiKeyContext.Provider>
  );
}

export function ApiKeyClientProvider({ children }: { children: ReactNode }) {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }

    return <ApiKeyProvider>{children}</ApiKeyProvider>
}

export function useApiKey() {
  const context = useContext(ApiKeyContext);
  if (context === undefined) {
    throw new Error('useApiKey must be used within an ApiKeyProvider');
  }
  return context;
}
