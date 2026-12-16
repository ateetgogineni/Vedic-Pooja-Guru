// Pooja items store catalogue. Prices are placeholder MRP in INR until the
// supplier price list is final. `checklistKeys` link products to the
// samagri checklist (@/data/poojas) so "Order these items" can fill the cart.
import type { Localized } from '@/lib/i18n';

export type StoreCategory = 'kits' | 'samagri' | 'flowers' | 'lamps' | 'idols' | 'cloth';

export type Product = {
  id: string;
  name: Localized;
  description: Localized;
  category: StoreCategory;
  price: number;
  mrp?: number;
  unit: Localized;
  icon: string;
  tint: string;
  /** perishable — delivered same/next day in serviceable pincodes only */
  fresh?: boolean;
  checklistKeys?: string[];
  /** kit contents */
  includes?: Localized[];
  poojaId?: string;
};

export const CATEGORIES: { id: StoreCategory; label: Localized; icon: string }[] = [
  { id: 'kits', label: { en: 'Pooja kits', te: 'పూజా కిట్లు' }, icon: 'inventory-2' },
  { id: 'samagri', label: { en: 'Samagri', te: 'సామగ్రి' }, icon: 'spa' },
  { id: 'flowers', label: { en: 'Flowers & fruits', te: 'పూలు & పండ్లు' }, icon: 'local-florist' },
  { id: 'lamps', label: { en: 'Lamps & incense', te: 'దీపాలు & అగరవత్తులు' }, icon: 'local-fire-department' },
  { id: 'idols', label: { en: 'Idols', te: 'విగ్రహాలు' }, icon: 'temple-hindu' },
  { id: 'cloth', label: { en: 'Cloth & mats', te: 'వస్త్రాలు & చాపలు' }, icon: 'checkroom' },
];

const L = (en: string, te: string): Localized => ({ en, te });

export const PRODUCTS: Product[] = [
  {
    id: 'kit-vinayaka-chavithi',
    name: L('Vinayaka Chavithi complete kit', 'వినాయక చవితి పూర్తి కిట్'),
    description: L(
      'Everything for the vratha kalpam at home for a family of 4 — matched to the Pujari-mode book.',
      '4 మంది కుటుంబానికి ఇంట్లో వ్రత కల్పానికి కావలసినవన్నీ — పురోహిత విధానం పుస్తకానికి సరిపడా.',
    ),
    category: 'kits',
    price: 1499,
    mrp: 1899,
    unit: L('1 kit', '1 కిట్'),
    icon: 'inventory-2',
    tint: '#E9862E',
    poojaId: 'ganesh-pooja',
    includes: [
      L('Clay Ganesha idol (9 in, eco-friendly)', 'మట్టి వినాయకుడు (9 అంగుళాలు)'),
      L('21-leaf patri bundle (fresh)', '21 రకాల పత్రి (తాజా)'),
      L('Pasupu, kumkuma, gandham, akshatalu', 'పసుపు, కుంకుమ, గంధం, అక్షతలు'),
      L('Cotton vastram & yajnopavitam', 'పత్తి వస్త్రం & యజ్ఞోపవీతం'),
      L('Camphor, agarbatti, ghee wicks', 'కర్పూరం, అగరవత్తులు, నెయ్యి వత్తులు'),
      L('Coconuts ×2, betel leaves & nuts', 'కొబ్బరికాయలు ×2, తమలపాకులు & వక్కలు'),
      L('Red cloth for the peeta', 'పీటకు ఎర్ర వస్త్రం'),
    ],
  },
  {
    id: 'kit-satyanarayana',
    name: L('Satyanarayana Vratam kit', 'సత్యనారాయణ వ్రతం కిట్'),
    description: L('Samagri for the full vratam incl. navagraha items and prasadam ingredients.', 'నవగ్రహ సామగ్రి, ప్రసాదం దినుసులతో పూర్తి వ్రత సామగ్రి.'),
    category: 'kits',
    price: 1799,
    mrp: 2199,
    unit: L('1 kit', '1 కిట్'),
    icon: 'inventory-2',
    tint: '#C59827',
    poojaId: 'satyanarayan-pooja',
    includes: [
      L('Satyanarayana photo frame', 'సత్యనారాయణ స్వామి ఫోటో'),
      L('Navagraha dhanyalu & vastrams', 'నవగ్రహ ధాన్యాలు & వస్త్రాలు'),
      L('Kalasham, mango leaves', 'కలశం, మామిడి ఆకులు'),
      L('Rava, sugar, ghee for prasadam', 'ప్రసాదానికి రవ్వ, చక్కెర, నెయ్యి'),
    ],
  },
  {
    id: 'kit-daily',
    name: L('Daily pooja monthly box', 'నిత్య పూజ నెలవారీ బాక్స్'),
    description: L('A month of daily deeparadhana — refills every month.', 'నెల రోజుల నిత్య దీపారాధన — ప్రతి నెలా రీఫిల్.'),
    category: 'kits',
    price: 449,
    unit: L('30 days', '30 రోజులు'),
    icon: 'event-repeat',
    tint: '#4C7A5A',
    includes: [L('Cotton wicks, sesame oil 500 ml', 'పత్తి వత్తులు, నువ్వుల నూనె 500 ml'), L('Agarbatti, camphor, kumkuma, pasupu', 'అగరవత్తులు, కర్పూరం, కుంకుమ, పసుపు')],
  },
  { id: 'kumkum', name: L('Kumkuma (100 g)', 'కుంకుమ (100 గ్రా)'), description: L('Pure turmeric-based kumkuma.', 'స్వచ్ఛమైన పసుపు ఆధారిత కుంకుమ.'), category: 'samagri', price: 60, unit: L('100 g', '100 గ్రా'), icon: 'spa', tint: '#C62828', checklistKeys: ['kumkum'] },
  { id: 'pasupu', name: L('Pasupu / turmeric (100 g)', 'పసుపు (100 గ్రా)'), description: L('Stone-ground turmeric for Pasupu Ganapati.', 'పసుపు గణపతి కోసం రాతి పసుపు.'), category: 'samagri', price: 55, unit: L('100 g', '100 గ్రా'), icon: 'spa', tint: '#F2C14E' },
  { id: 'akshatalu', name: L('Akshatalu rice (250 g)', 'అక్షతలు బియ్యం (250 గ్రా)'), description: L('Unbroken rice, ready with turmeric.', 'పసుపు కలిపిన పగలని బియ్యం.'), category: 'samagri', price: 45, unit: L('250 g', '250 గ్రా'), icon: 'grain', tint: '#C59827', checklistKeys: ['akshata'] },
  { id: 'coconut', name: L('Coconut (with water)', 'కొబ్బరికాయ'), description: L('Fresh, with water — for offering and breaking.', 'తాజా కొబ్బరికాయ — సమర్పణకు.'), category: 'flowers', price: 40, unit: L('1 piece', '1'), icon: 'circle', tint: '#6D4C41', fresh: true, checklistKeys: ['coconuts'] },
  { id: 'banana', name: L('Bananas (dozen)', 'అరటిపండ్లు (డజను)'), description: L('Fresh bananas for naivedyam.', 'నైవేద్యానికి తాజా అరటిపండ్లు.'), category: 'flowers', price: 70, unit: L('12 pcs', '12'), icon: 'eco', tint: '#F9A825', fresh: true, checklistKeys: ['bananas'] },
  { id: 'hibiscus', name: L('Red hibiscus (25)', 'ఎర్ర మందారాలు (25)'), description: L('Ganesha’s favourite flower.', 'గణపతికి ప్రీతికరమైన పువ్వు.'), category: 'flowers', price: 90, unit: L('25 flowers', '25 పూలు'), icon: 'local-florist', tint: '#D81B60', fresh: true, checklistKeys: ['red-hibiscus'] },
  { id: 'garika', name: L('Garika / durva grass bundle', 'గరిక కట్ట'), description: L('Fresh durva, 50+ blades.', 'తాజా గరిక, 50+ పోచలు.'), category: 'flowers', price: 30, unit: L('1 bundle', '1 కట్ట'), icon: 'grass', tint: '#43A047', fresh: true, checklistKeys: ['durva-grass'] },
  { id: 'marigold', name: L('Marigold garland (2 ft)', 'బంతిపూల దండ (2 అడుగులు)'), description: L('Hand-strung fresh marigold.', 'చేతితో కట్టిన తాజా బంతిపూల దండ.'), category: 'flowers', price: 80, unit: L('1 garland', '1 దండ'), icon: 'local-florist', tint: '#FB8C00', fresh: true, checklistKeys: ['marigold-garland'] },
  { id: 'patri', name: L('21-leaf patri bundle', '21 రకాల పత్రి'), description: L('Ekavimshati patra for Vinayaka Chavithi.', 'వినాయక చవితికి ఏకవింశతి పత్రాలు.'), category: 'flowers', price: 150, unit: L('1 bundle', '1 కట్ట'), icon: 'eco', tint: '#2E7D32', fresh: true },
  { id: 'agarbatti', name: L('Agarbatti — sandal (100 sticks)', 'అగరవత్తులు — చందనం (100)'), description: L('Slow-burning, natural sandal.', 'నెమ్మదిగా కాలే సహజ చందనం.'), category: 'lamps', price: 99, unit: L('1 pack', '1 ప్యాక్'), icon: 'local-fire-department', tint: '#8D6E63', checklistKeys: ['incense'] },
  { id: 'camphor', name: L('Pure camphor (50 g)', 'పచ్చ కర్పూరం (50 గ్రా)'), description: L('Bhimseni camphor tablets.', 'భీమసేని కర్పూరం.'), category: 'lamps', price: 85, unit: L('50 g', '50 గ్రా'), icon: 'local-fire-department', tint: '#90A4AE', checklistKeys: ['camphor'] },
  { id: 'diya', name: L('Brass diya + ghee wicks', 'ఇత్తడి దీపం + నెయ్యి వత్తులు'), description: L('Traditional brass deepam with 50 ghee wicks.', '50 నెయ్యి వత్తులతో ఇత్తడి దీపం.'), category: 'lamps', price: 349, unit: L('1 set', '1 సెట్'), icon: 'light', tint: '#C59827', checklistKeys: ['diya'] },
  { id: 'clay-ganesha', name: L('Clay Ganesha (9 in)', 'మట్టి వినాయకుడు (9 అంగుళాలు)'), description: L('Eco-friendly, dissolves at home in a bucket.', 'పర్యావరణ హితం, ఇంట్లోనే నిమజ్జనం చేయవచ్చు.'), category: 'idols', price: 499, unit: L('1 idol', '1 విగ్రహం'), icon: 'temple-hindu', tint: '#8D6E63' },
  { id: 'red-cloth', name: L('Red cloth for peeta (1 m)', 'పీటకు ఎర్ర వస్త్రం (1 మీ)'), description: L('Cotton, for the altar plank.', 'పత్తి, పూజా పీటకు.'), category: 'cloth', price: 120, unit: L('1 m', '1 మీ'), icon: 'checkroom', tint: '#C62828', checklistKeys: ['red-cloth'] },
  { id: 'mat', name: L('Seating mat (dharba-style)', 'కూర్చునే చాప'), description: L('Woven mat for sitting during pooja.', 'పూజలో కూర్చోవడానికి అల్లిన చాప.'), category: 'cloth', price: 199, unit: L('1 mat', '1 చాప'), icon: 'chair', tint: '#795548', checklistKeys: ['seating-mats'] },
];

export function getProduct(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function productForChecklistKey(key: string) {
  return PRODUCTS.find((p) => p.checklistKeys?.includes(key));
}

export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_ABOVE = 999;

export function formatINR(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}
