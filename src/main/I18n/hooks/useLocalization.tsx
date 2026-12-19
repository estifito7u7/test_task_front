// import React, { createContext, useContext, ReactNode } from 'react';
// import { useTranslation } from 'react-i18next';

// interface LanguageContextType {
//   changeLanguage: (lng: string) => void;
//   t: (key: string) => string;
// }

// const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   const { i18n, t } = useTranslation();

//   const changeLanguage = (lng: string) => {
//     i18n.changeLanguage(lng);
//   };

//   return (
//     <LanguageContext.Provider value={{ changeLanguage, t }}>
//       {children}
//     </LanguageContext.Provider>
//   );
// };

// export const useLanguage = () => {
//   const context = useContext(LanguageContext);
//   if (!context) {
//     throw new Error('useLanguage must be used within a LanguageProvider');
//   }
//   return context;
// };

// src/main/I18n/contexts/LanguageContext.tsx
// src/main/I18n/contexts/LanguageContext.tsx (o useLocalization.tsx)
import React, { createContext, useContext, ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface LanguageContextType {
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  // CRUCIAL: useTranslation() aquí, después de que i18n esté inicializado
  const { t } = useTranslation();

  return (
    <LanguageContext.Provider value={{ t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
