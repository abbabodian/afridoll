// Contexte global : langue (FR/EN) + configuration de la marque (coordonnées, zones).
import { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../i18n';
import { api } from '../api';

const AppContext = createContext();
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('afridoll_lang') || 'fr');
  const [config, setConfig] = useState(null);

  useEffect(() => {
    localStorage.setItem('afridoll_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    api.getConfig().then(setConfig).catch(() => {});
  }, []);

  // Fonction de traduction avec interpolation {n}
  const t = (key, vars = {}) => {
    let str = translations[lang][key] ?? translations.fr[key] ?? key;
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, v);
    });
    return str;
  };

  // Récupère le bon champ bilingue d'un objet (ex: name_fr / name_en)
  const tf = (obj, field) => obj?.[`${field}_${lang}`] ?? obj?.[`${field}_fr`] ?? '';

  return (
    <AppContext.Provider value={{ lang, setLang, t, tf, config }}>
      {children}
    </AppContext.Provider>
  );
}
