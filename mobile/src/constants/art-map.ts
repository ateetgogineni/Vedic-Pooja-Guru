import type { ArtName } from '@/constants/art';

/** Store product id -> illustration. Products without art fall back to the Material icon. */
export const PRODUCT_ART: Record<string, ArtName> = {
  kumkum: 'item-kumkum',
  akshatalu: 'item-akshata',
  coconut: 'item-coconut',
  banana: 'item-bananas',
  hibiscus: 'item-hibiscus',
  garika: 'item-durva',
  marigold: 'item-marigold-garland',
  agarbatti: 'item-incense',
  camphor: 'item-camphor',
  diya: 'item-diya-oil',
  'clay-ganesha': 'deity-ganesha',
  'red-cloth': 'item-red-cloth',
  mat: 'item-mat',
  patri: 'item-durva',
  'kit-daily': 'cat-kits',
  'kit-vinayaka-chavithi': 'kit-vinayaka-chavithi',
  'kit-satyanarayana': 'kit-satyanarayana',
};

export const CATEGORY_ART: Record<string, ArtName> = {
  kits: 'cat-kits',
  samagri: 'cat-samagri',
  flowers: 'cat-flowers',
  lamps: 'cat-lamps',
  idols: 'cat-idols',
  cloth: 'cat-cloth',
};

/** Dhyana track id -> deity illustration. */
export const TRACK_ART: Record<string, ArtName> = {
  om: 'dh-om',
  shiva: 'deity-shiva',
  venkatesa: 'deity-venkateswara',
  narayana: 'deity-narayana',
  ganesha: 'deity-ganesha',
  rama: 'deity-rama',
  hanuman: 'deity-hanuman',
  krishna: 'deity-krishna',
  subrahmanya: 'deity-subrahmanya',
  lakshmi: 'deity-lakshmi',
  durga: 'deity-durga',
  saraswati: 'deity-saraswati',
  sai: 'deity-sai',
  bell: 'dh-bell',
};

/** Pooja id -> illustration. */
export const POOJA_ART: Record<string, ArtName> = {
  'ganesh-pooja': 'deity-ganesha',
  'shiva-abhishek': 'deity-shiva',
  'gayatri-mantra': 'dh-lotus-player',
  'satyanarayan-pooja': 'deity-narayana',
};

/** Checklist item key -> illustration (falls back to the Material icon). */
export const ITEM_ART: Record<string, ArtName> = {
  'red-hibiscus': 'item-hibiscus',
  'durva-grass': 'item-durva',
  bananas: 'item-bananas',
  'marigold-garland': 'item-marigold-garland',
  coconuts: 'item-coconut',
  kumkum: 'item-kumkum',
  modak: 'item-modak',
  akshata: 'item-akshata',
  incense: 'item-incense',
  camphor: 'item-camphor',
  diya: 'item-diya-oil',
  'red-cloth': 'item-red-cloth',
  'seating-mats': 'item-mat',
};
