
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  isLanguageSelected: boolean;
  setLanguageSelected: (isSelected: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<string>('en');
  // Initialize state to false on server and during first client render
  const [isLanguageSelected, setLanguageSelected] = useState<boolean>(false);

  useEffect(() => {
    // On the client, after hydration, check sessionStorage
    const storedIsSelected = sessionStorage.getItem('isLanguageSelected') === 'true';
    if (storedIsSelected) {
      setLanguageSelected(true);
    }
  }, []);

  const handleSetLanguageSelected = (isSelected: boolean) => {
    sessionStorage.setItem('isLanguageSelected', String(isSelected));
    setLanguageSelected(isSelected);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isLanguageSelected, setLanguageSelected: handleSetLanguageSelected }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
