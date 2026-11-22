import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Localized } from '@/lib/i18n';

export type Language = { code: string; label: string; nativeLabel: string };
export type Tradition = { id: string; label: Localized; description: Localized; icon: string };

export const LANGUAGES: Language[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
];

export const TRADITIONS: Tradition[] = [
  {
    id: 'telugu',
    label: { en: 'Telugu (Andhra / Telangana)', te: 'తెలుగు (ఆంధ్ర / తెలంగాణ)' },
    description: {
      en: 'Vratha kalpam style: Pasupu Ganapati first, patri puja, vratha katha with akshatalu, undrallu & kudumulu.',
      te: 'వ్రత కల్ప విధానం: ముందుగా పసుపు గణపతి, పత్రి పూజ, అక్షతలతో వ్రత కథ, ఉండ్రాళ్ళు & కుడుములు.',
    },
    icon: 'local-florist',
  },
  {
    id: 'north_indian',
    label: { en: 'North Indian', te: 'ఉత్తర భారత' },
    description: {
      en: 'Includes practices typical of UP, Punjab, Rajasthan, and surrounding regions.',
      te: 'యుపి, పంజాబ్, రాజస్థాన్ మరియు పరిసర ప్రాంతాల సాధారణ ఆచారాలను కలిగి ఉంటుంది.',
    },
    icon: 'temple-hindu',
  },
  {
    id: 'tamil',
    label: { en: 'Tamil', te: 'తమిళ' },
    description: {
      en: 'Agamic South Indian protocols — kozhukattai naivedyam, Tamil stotras and kolam.',
      te: 'ఆగమ దక్షిణ భారత పద్ధతి — కొళుకట్టై నైవేద్యం, తమిళ స్తోత్రాలు, ముగ్గు.',
    },
    icon: 'spa',
  },
  {
    id: 'kannada',
    label: { en: 'Kannada', te: 'కన్నడ' },
    description: {
      en: 'Karnataka practice — Gauri-Ganesha together, kadubu naivedyam.',
      te: 'కర్ణాటక ఆచారం — గౌరీ-గణేశ పూజ కలిసి, కడుబు నైవేద్యం.',
    },
    icon: 'eco',
  },
  {
    id: 'bengali',
    label: { en: 'Bengali', te: 'బెంగాలీ' },
    description: {
      en: 'Focuses on Shaktism and eastern regional variations of pooja.',
      te: 'శాక్తేయ సంప్రదాయం మరియు తూర్పు ప్రాంతీయ పూజా విధానాలపై దృష్టి పెడుతుంది.',
    },
    icon: 'festival',
  },
  {
    id: 'maharashtrian',
    label: { en: 'Maharashtrian', te: 'మహారాష్ట్ర' },
    description: {
      en: 'Tailored to western Indian practices and specific deity worship styles.',
      te: 'పశ్చిమ భారత ఆచారాలు మరియు నిర్దిష్ట దేవతా పూజా విధానాలకు అనుగుణంగా ఉంటుంది.',
    },
    icon: 'diversity-3',
  },
];

const LANGUAGE_KEY = 'vedic-vidhi.language';
const TRADITION_KEY = 'vedic-vidhi.tradition';
const CITY_KEY = 'vedic-vidhi.city';

type PrefsContextValue = {
  languageCode: string;
  traditionId: string;
  setLanguageCode: (code: string) => void;
  setTraditionId: (id: string) => void;
  /** Panchangam location — see @/lib/panchangam/cities */
  cityId: string;
  setCityId: (id: string) => void;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [languageCode, setLanguageCodeState] = useState('en');
  const [traditionId, setTraditionIdState] = useState('telugu');
  const [cityId, setCityIdState] = useState('hyderabad');

  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_KEY).then((v) => v && setLanguageCodeState(v));
    AsyncStorage.getItem(TRADITION_KEY).then((v) => v && setTraditionIdState(v));
    AsyncStorage.getItem(CITY_KEY).then((v) => v && setCityIdState(v));
  }, []);

  const setLanguageCode = (code: string) => {
    setLanguageCodeState(code);
    AsyncStorage.setItem(LANGUAGE_KEY, code);
  };
  const setTraditionId = (id: string) => {
    setTraditionIdState(id);
    AsyncStorage.setItem(TRADITION_KEY, id);
  };

  const setCityId = (id: string) => {
    setCityIdState(id);
    AsyncStorage.setItem(CITY_KEY, id);
  };

  const value = useMemo(
    () => ({ languageCode, traditionId, setLanguageCode, setTraditionId, cityId, setCityId }),
    [languageCode, traditionId, cityId],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used within PrefsProvider');
  return ctx;
}
