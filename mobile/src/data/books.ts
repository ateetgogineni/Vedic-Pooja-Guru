// Pooja "books" — the soft-copy vidhi the user reads, or listens to in
// Pujari mode (TTS reads every block in order, like a priest at home).
//
// DRAFT CONTENT: structure follows the common Telugu Vinayaka Chavithi
// vratha kalpam (laghu shodashopachara format). Mantra text is standard
// public-domain liturgy, but every block must be checked against the
// family's reference book / a purohit before release. The user's own PDF
// book will be converted into this format (see README "Pooja books").
//
// Blocks can be limited to some traditions (`only`) so the same book shows
// the right regional practice — see @/lib/prefs-context TRADITIONS.
import type { Localized } from '@/lib/i18n';
import type { DayPanchangam } from '@/lib/panchangam/engine';
import { MASA_NAMES, NAKSHATRA_NAMES, RITU_NAMES, SAMVATSARA_NAMES, tithiName } from '@/lib/panchangam/names';

export type BookBlock = {
  kind: 'chapter' | 'instruction' | 'mantra' | 'katha' | 'note';
  /** For mantras: te = Telugu script, en = transliteration */
  text: Localized;
  /** Show only for these tradition ids */
  only?: string[];
  /** Replace {placeholders} with today's panchangam (Sankalpam) */
  sankalpa?: boolean;
};

export type PoojaBook = { poojaId: string; title: Localized; source: Localized; blocks: BookBlock[] };

const B = (kind: BookBlock['kind'], en: string, te: string, extra?: Partial<BookBlock>): BookBlock => ({ kind, text: { en, te }, ...extra });

const SOUTH = ['telugu', 'tamil', 'kannada', 'south_indian'];

const SHODASHA: [string, string, string, string][] = [
  // [en step, te step, en mantra suffix, te mantra suffix]
  ['Avahanam — invite the Lord into the idol', 'ఆవాహనం — విగ్రహంలోకి స్వామిని ఆహ్వానించండి', 'avahayami', 'ఆవాహయామి'],
  ['Asanam — offer a seat (akshatalu)', 'ఆసనం — ఆసనం సమర్పించండి (అక్షతలు)', 'navaratna khachita simhasanam samarpayami', 'నవరత్న ఖచిత సింహాసనం సమర్పయామి'],
  ['Padyam — water for the feet', 'పాద్యం — పాదాలకు నీరు', 'padayoh padyam samarpayami', 'పాదయోః పాద్యం సమర్పయామి'],
  ['Arghyam — water for the hands', 'అర్ఘ్యం — చేతులకు నీరు', 'hastayoh arghyam samarpayami', 'హస్తయోః అర్ఘ్యం సమర్పయామి'],
  ['Achamaniyam — water to sip', 'ఆచమనీయం — ఆచమనానికి నీరు', 'mukhe achamaniyam samarpayami', 'ముఖే ఆచమనీయం సమర్పయామి'],
  ['Snanam — sprinkle water (panchamrutam if available)', 'స్నానం — నీరు (పంచామృతం ఉంటే) చల్లండి', 'shuddhodaka snanam samarpayami', 'శుద్ధోదక స్నానం సమర్పయామి'],
  ['Vastram — offer cloth / cotton vastram', 'వస్త్రం — వస్త్రం / పత్తి వస్త్రం సమర్పించండి', 'vastra yugmam samarpayami', 'వస్త్రయుగ్మం సమర్పయామి'],
  ['Yajnopavitam — sacred thread', 'యజ్ఞోపవీతం — జంధ్యం', 'yajnopavitam samarpayami', 'యజ్ఞోపవీతం సమర్పయామి'],
  ['Gandham — sandal paste', 'గంధం — చందనం', 'gandhan dharayami', 'గంధాన్ ధారయామి'],
  ['Akshatalu — turmeric rice', 'అక్షతలు — పసుపు బియ్యం', 'akshatan samarpayami', 'అక్షతాన్ సమర్పయామి'],
  ['Pushpam — flowers', 'పుష్పం — పూలు', 'pushpaih pujayami', 'పుష్పైః పూజయామి'],
];

const UPACHARA_END: [string, string, string, string][] = [
  ['Dhupam — show incense', 'ధూపం — అగరవత్తి చూపండి', 'dhupam aghrapayami', 'ధూపం ఆఘ్రాపయామి'],
  ['Deepam — show the lamp', 'దీపం — దీపం చూపండి', 'deepam darshayami', 'దీపం దర్శయామి'],
  ['Naivedyam — offer undrallu, kudumulu, fruits (sprinkle water around)', 'నైవేద్యం — ఉండ్రాళ్ళు, కుడుములు, పండ్లు నివేదించండి (చుట్టూ నీరు చల్లండి)', 'maha naivedyam samarpayami', 'మహానైవేద్యం సమర్పయామి'],
  ['Tambulam — betel leaves, nut', 'తాంబూలం — తమలపాకులు, వక్క', 'tambulam samarpayami', 'తాంబూలం సమర్పయామి'],
  ['Neerajanam — wave camphor aarti', 'నీరాజనం — కర్పూర హారతి', 'karpura neerajanam samarpayami', 'కర్పూర నీరాజనం సమర్పయామి'],
  ['Mantra pushpam — flowers with folded hands', 'మంత్రపుష్పం — దోసిలితో పూలు', 'mantra pushpam samarpayami', 'మంత్రపుష్పం సమర్పయామి'],
  ['Pradakshina namaskaram — circle and bow', 'ప్రదక్షిణ నమస్కారం', 'pradakshina namaskaran samarpayami', 'ప్రదక్షిణ నమస్కారాన్ సమర్పయామి'],
];

// Ekavimshati patra puja — 21 leaves, each with a name of Ganesha.
const PATRA: [string, string, string, string][] = [
  ['Sumukhaya namah', 'సుముఖాయ నమః', 'Machi patram', 'మాచీపత్రం'],
  ['Ganadhipaya namah', 'గణాధిపాయ నమః', 'Brihati patram', 'బృహతీపత్రం'],
  ['Umaputraya namah', 'ఉమాపుత్రాయ నమః', 'Bilva patram', 'బిల్వపత్రం'],
  ['Gajananaya namah', 'గజాననాయ నమః', 'Durvayugmam', 'దూర్వాయుగ్మం'],
  ['Haraputraya namah', 'హరసూనవే నమః', 'Dattura patram', 'దత్తూరపత్రం'],
  ['Lambodaraya namah', 'లంబోదరాయ నమః', 'Badari patram', 'బదరీపత్రం'],
  ['Guhagrajaya namah', 'గుహాగ్రజాయ నమః', 'Apamarga patram', 'అపామార్గపత్రం'],
  ['Gajakarnaya namah', 'గజకర్ణాయ నమః', 'Tulasi patram', 'తులసీపత్రం'],
  ['Ekadantaya namah', 'ఏకదంతాయ నమః', 'Chuta patram', 'చూతపత్రం'],
  ['Vikataya namah', 'వికటాయ నమః', 'Karavira patram', 'కరవీరపత్రం'],
  ['Bhinnadantaya namah', 'భిన్నదంతాయ నమః', 'Vishnukranta patram', 'విష్ణుక్రాంతపత్రం'],
  ['Vatave namah', 'వటవే నమః', 'Dadimi patram', 'దాడిమీపత్రం'],
  ['Sarveshwaraya namah', 'సర్వేశ్వరాయ నమః', 'Devadaru patram', 'దేవదారుపత్రం'],
  ['Phalachandraya namah', 'ఫాలచంద్రాయ నమః', 'Maruvaka patram', 'మరువకపత్రం'],
  ['Herambaya namah', 'హేరంబాయ నమః', 'Sindhuvara patram', 'సింధువారపత్రం'],
  ['Shurpakarnaya namah', 'శూర్పకర్ణాయ నమః', 'Jaji patram', 'జాజీపత్రం'],
  ['Suragrajaya namah', 'సురాగ్రజాయ నమః', 'Gandaki patram', 'గండకీపత్రం'],
  ['Ibhavaktraya namah', 'ఇభవక్త్రాయ నమః', 'Shami patram', 'శమీపత్రం'],
  ['Vinayakaya namah', 'వినాయకాయ నమః', 'Ashvattha patram', 'అశ్వత్థపత్రం'],
  ['Surasevitaya namah', 'సురసేవితాయ నమః', 'Arjuna patram', 'అర్జునపత్రం'],
  ['Kapilaya namah', 'కపిలాయ నమః', 'Arka patram', 'అర్కపత్రం'],
];

const GANESH: PoojaBook = {
  poojaId: 'ganesh-pooja',
  title: { en: 'Sri Vinayaka Chavithi Vratha Kalpam', te: 'శ్రీ వినాయక చవితి వ్రత కల్పం' },
  source: {
    en: 'Draft based on the common Telugu vratha kalpam — verify against your family book.',
    te: 'సాధారణ తెలుగు వ్రత కల్పం ఆధారంగా ముసాయిదా — మీ కుటుంబ పుస్తకంతో సరిచూసుకోండి.',
  },
  blocks: [
    B('chapter', 'Preparation', 'పూజకు సిద్ధం'),
    B('instruction',
      'Bathe, wear clean clothes and sit facing east or north. Place the clay Ganesha on a raised plank covered with a fresh cloth, decorate the mandapam with the patri (leaves), and keep the items from your checklist within reach.',
      'స్నానం చేసి శుభ్రమైన వస్త్రాలు ధరించి తూర్పు లేదా ఉత్తర ముఖంగా కూర్చోండి. పీటపై కొత్త వస్త్రం పరచి మట్టి వినాయకుడిని ఉంచి, పత్రితో మండపాన్ని అలంకరించండి. చెక్‌లిస్ట్‌లోని సామగ్రిని దగ్గర ఉంచుకోండి.'),
    B('instruction',
      'Light the lamp. First make a small Pasupu Ganapati (turmeric Ganesha) on a betel leaf — every pooja begins with him.',
      'దీపం వెలిగించండి. ముందుగా తమలపాకుపై పసుపు గణపతిని చేయండి — ప్రతి పూజ ఆయనతోనే మొదలవుతుంది.',
      { only: SOUTH }),
    B('chapter', 'Dhyanam (Meditation)', 'ధ్యానం'),
    B('mantra',
      'Shuklambaradharam Vishnum Shashivarnam Chaturbhujam, Prasanna vadanam dhyayet Sarva vighnopa shantaye.',
      'శుక్లాంబరధరం విష్ణుం శశివర్ణం చతుర్భుజమ్ । ప్రసన్నవదనం ధ్యాయేత్ సర్వవిఘ్నోపశాంతయే ॥'),
    B('mantra',
      'Vakratunda mahakaya Suryakoti samaprabha, Nirvighnam kuru me deva Sarva karyeshu sarvada.',
      'వక్రతుండ మహాకాయ సూర్యకోటి సమప్రభ । నిర్విఘ్నం కురు మే దేవ సర్వకార్యేషు సర్వదా ॥'),
    B('chapter', 'Achamanam', 'ఆచమనం'),
    B('instruction',
      'Take a spoon of water in the right palm and sip once after each of the first three names.',
      'కుడి అరచేతిలో ఉద్ధరిణెడు నీరు తీసుకుని మొదటి మూడు నామాలకు ఒక్కొక్కసారి ఆచమనం చేయండి.'),
    B('mantra', 'Om Keshavaya svaha. Om Narayanaya svaha. Om Madhavaya svaha.', 'ఓం కేశవాయ స్వాహా । ఓం నారాయణాయ స్వాహా । ఓం మాధవాయ స్వాహా ॥'),
    B('mantra', 'Om Govindaya namah. Om Vishnave namah. Om Madhusudanaya namah. Om Trivikramaya namah.', 'ఓం గోవిందాయ నమః । ఓం విష్ణవే నమః । ఓం మధుసూదనాయ నమః । ఓం త్రివిక్రమాయ నమః ॥'),
    B('chapter', 'Sankalpam', 'సంకల్పం'),
    B('instruction',
      'Hold akshatalu and water in the right hand, covered by the left. Say the sankalpam — today’s panchangam is filled in for you — then leave the water in the plate.',
      'కుడిచేతిలో అక్షతలు, నీరు తీసుకుని ఎడమచేతితో కప్పి సంకల్పం చెప్పండి — ఈరోజు పంచాంగం మీ కోసం నింపబడింది — తర్వాత నీటిని పళ్ళెంలో వదలండి.'),
    B('mantra',
      'Mamopatta samasta durita kshaya dvara Sri Parameshvara prityartham, shubhe shobhane muhurte, {samvatsara} nama samvatsare, {ayana}, {ritu}, {masa} mase, {paksha}, {tithi} tithau, {vara}, {nakshatra} nakshatre, shubha yoge, shubha karane, evam guna visheshana vishishtayam shubha tithau, Sri Maha Ganapati prityartham, yavat shakti dhyana avahanadi shodashopachara pujam karishye.',
      'మమోపాత్త సమస్త దురితక్షయ ద్వారా శ్రీ పరమేశ్వర ప్రీత్యర్థం, శుభే శోభనే ముహూర్తే, {samvatsara} నామ సంవత్సరే, {ayana}, {ritu}, {masa} మాసే, {paksha}, {tithi} తిథౌ, {vara}, {nakshatra} నక్షత్రే, శుభయోగే శుభకరణే, ఏవం గుణ విశేషణ విశిష్టాయాం శుభతిథౌ, శ్రీ మహాగణపతి ప్రీత్యర్థం, యావచ్ఛక్తి ధ్యాన ఆవాహనాది షోడశోపచార పూజాం కరిష్యే ॥',
      { sankalpa: true }),
    B('chapter', 'Shodashopachara Puja', 'షోడశోపచార పూజ'),
    B('instruction',
      'For each upachara, offer akshatalu or the item named and say the mantra.',
      'ప్రతి ఉపచారానికి అక్షతలు లేదా చెప్పిన వస్తువు సమర్పిస్తూ మంత్రం చెప్పండి.'),
    ...SHODASHA.flatMap(([en, te, me, mt]) => [
      B('instruction', en, te),
      B('mantra', `Om Sri Maha Ganadhipataye namah — ${me}.`, `ఓం శ్రీ మహాగణాధిపతయే నమః — ${mt} ॥`),
    ]),
    B('chapter', 'Ekavimshati Patra Puja (21 leaves)', 'ఏకవింశతి పత్ర పూజ'),
    B('instruction',
      'Offer one kind of leaf with each name. If a leaf is not available, offer akshatalu instead — the bhakti matters more.',
      'ప్రతి నామానికి ఒక్కో పత్రం సమర్పించండి. పత్రం దొరకకపోతే అక్షతలు వేయండి — భక్తియే ముఖ్యం.',
      { only: SOUTH }),
    ...PATRA.map(([en, te, pen, pte]) => B('mantra', `Om ${en} — ${pen} pujayami.`, `ఓం ${te} — ${pte} పూజయామి ॥`, { only: SOUTH })),
    B('instruction',
      'Offer 21 durva grass blades in pairs with the names of Ganesha.',
      'గణేశ నామాలతో 21 గరిక పోచలను జంటలుగా సమర్పించండి.',
      { only: ['north_indian', 'maharashtrian', 'bengali'] }),
    B('chapter', 'Naivedyam & Neerajanam', 'నైవేద్యం & నీరాజనం'),
    ...UPACHARA_END.flatMap(([en, te, me, mt]) => [
      B('instruction', en, te),
      B('mantra', `Om Sri Maha Ganadhipataye namah — ${me}.`, `ఓం శ్రీ మహాగణాధిపతయే నమః — ${mt} ॥`),
    ]),
    B('note',
      'Maharashtrian homes offer 21 ukadiche modak and sing the aarti “Sukhakarta Dukhaharta”.',
      'మహారాష్ట్ర కుటుంబాలు 21 ఉకడీచే మోదకాలు నివేదించి “సుఖకర్తా దుఃఖహర్తా” హారతి పాడతారు.',
      { only: ['maharashtrian'] }),
    B('note',
      'North Indian homes commonly sing the aarti “Jai Ganesh Jai Ganesh Deva” and offer laddoos.',
      'ఉత్తర భారత కుటుంబాలు సాధారణంగా “జయ గణేశ జయ గణేశ దేవా” హారతి పాడి లడ్డూలు నివేదిస్తారు.',
      { only: ['north_indian'] }),
    B('note',
      'Bengali homes offer durba grass, red flowers and sandesh, and place the mangal ghot in front of the idol.',
      'బెంగాలీ కుటుంబాలు దూర్వ, ఎర్రని పూలు, సందేశ్ నివేదించి విగ్రహం ముందు మంగళ ఘటం ఉంచుతారు.',
      { only: ['bengali'] }),
    B('chapter', 'Vinayaka Vratha Katha', 'వినాయక వ్రత కథ'),
    B('katha',
      'Sit with the family and read or listen to the vratha katha: the birth of Ganesha from Parvati, how he became Ganadhipati, the moon’s laughter and curse, and how Lord Krishna was falsely blamed over the Syamantaka gem after seeing the moon on Chavithi night — and was freed by hearing this very story.',
      'కుటుంబంతో కూర్చుని వ్రత కథ చదవండి లేదా వినండి: పార్వతీదేవి నుండి గణపతి జననం, ఆయన గణాధిపతి అయిన విధానం, చంద్రుని పరిహాసం-శాపం, చవితి రాత్రి చంద్రుని చూసి శ్రీకృష్ణుడు శమంతకమణి నింద పొంది, ఈ కథ విని ఆ నింద నుండి విముక్తుడైన వృత్తాంతం.',
      { only: SOUTH }),
    B('note',
      'The full katha text from your family book will appear here once it is added.',
      'మీ కుటుంబ పుస్తకంలోని పూర్తి కథ ఇక్కడ చేర్చబడుతుంది.',
      { only: SOUTH }),
    B('instruction',
      'After the katha, everyone puts the akshatalu they held on their heads as the blessing.',
      'కథ పూర్తయ్యాక అందరూ చేతిలోని అక్షతలను శిరస్సుపై వేసుకోవాలి.',
      { only: SOUTH }),
    B('chapter', 'Closing', 'ముగింపు'),
    B('mantra',
      'Yasya smrutya cha namoktya tapah puja kriyadishu, Nyunam sampurnatam yati sadyo vande tam Achyutam.',
      'యస్య స్మృత్యా చ నామోక్త్యా తపః పూజా క్రియాదిషు । న్యూనం సంపూర్ణతాం యాతి సద్యో వందే తమచ్యుతమ్ ॥'),
    B('instruction',
      'Ask forgiveness for any mistakes, distribute prasadam, and avoid looking at the moon tonight.',
      'ఏవైనా లోపాలకు క్షమాపణ కోరి ప్రసాదం పంచండి. ఈ రాత్రి చంద్రుని చూడకండి.'),
  ],
};

export const BOOKS: PoojaBook[] = [GANESH];

export function getBook(poojaId: string | undefined) {
  return BOOKS.find((b) => b.poojaId === poojaId);
}

// --------------------------------------------------- sankalpam fill-in

const VASARA: Localized[] = [
  { en: 'Bhanu vasare', te: 'భాను వాసరే' },
  { en: 'Indu vasare', te: 'ఇందు వాసరే' },
  { en: 'Bhauma vasare', te: 'భౌమ వాసరే' },
  { en: 'Saumya vasare', te: 'సౌమ్య వాసరే' },
  { en: 'Guru vasare', te: 'గురు వాసరే' },
  { en: 'Bhrigu vasare', te: 'భృగు వాసరే' },
  { en: 'Sthira vasare', te: 'స్థిర వాసరే' },
];
const AYANA_LOC: Localized[] = [
  { en: 'Uttarayane', te: 'ఉత్తరాయణే' },
  { en: 'Dakshinayane', te: 'దక్షిణాయనే' },
];
const PAKSHA_LOC: Localized[] = [
  { en: 'Shukla pakshe', te: 'శుక్ల పక్షే' },
  { en: 'Krishna pakshe', te: 'కృష్ణ పక్షే' },
];

/** Strip Telugu anusvara / "ఋతువు" suffix so names take Sanskrit endings. */
const stem = (s: string) => s.replace(/ ఋతువు$/, '').replace(/ం$/, '');

export function fillSankalpa(text: string, lang: string, p: DayPanchangam) {
  const te = lang === 'te';
  const pick = (x: Localized) => (te ? x.te ?? x.en : x.en);
  const ritu = te ? `${stem(RITU_NAMES[p.ritu].te!)} ఋతౌ` : `${RITU_NAMES[p.ritu].en} ritau`;
  return text
    .replace('{samvatsara}', pick(SAMVATSARA_NAMES[p.samvatsara]))
    .replace('{ayana}', pick(AYANA_LOC[p.ayana]))
    .replace('{ritu}', ritu)
    .replace('{masa}', te ? stem(MASA_NAMES[p.masa].te!) : MASA_NAMES[p.masa].en)
    .replace('{paksha}', pick(PAKSHA_LOC[p.paksha]))
    .replace('{tithi}', pick(tithiName(p.tithi)))
    .replace('{vara}', pick(VASARA[p.weekday]))
    .replace('{nakshatra}', te ? stem(NAKSHATRA_NAMES[p.nakshatra].te!) : NAKSHATRA_NAMES[p.nakshatra].en);
}

/** Blocks visible for a tradition. */
export function blocksFor(book: PoojaBook, traditionId: string) {
  return book.blocks.filter((b) => !b.only || b.only.includes(traditionId));
}
