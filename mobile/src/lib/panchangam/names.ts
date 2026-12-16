// Panchangam vocabulary in English transliteration + Telugu script.
// Index order matches the astronomical index computed in ./engine.ts.
import type { Localized } from '@/lib/i18n';

const L = (en: string, te: string): Localized => ({ en, te });

// 15 tithis per paksha; index 14 is Purnima in Shukla, Amavasya in Krishna.
export const TITHI_NAMES: Localized[] = [
  L('Pratipada', 'పాడ్యమి'),
  L('Dwitiya', 'విదియ'),
  L('Tritiya', 'తదియ'),
  L('Chaturthi', 'చవితి'),
  L('Panchami', 'పంచమి'),
  L('Shashthi', 'షష్ఠి'),
  L('Saptami', 'సప్తమి'),
  L('Ashtami', 'అష్టమి'),
  L('Navami', 'నవమి'),
  L('Dashami', 'దశమి'),
  L('Ekadashi', 'ఏకాదశి'),
  L('Dwadashi', 'ద్వాదశి'),
  L('Trayodashi', 'త్రయోదశి'),
  L('Chaturdashi', 'చతుర్దశి'),
  L('Purnima', 'పౌర్ణమి'),
];
export const AMAVASYA = L('Amavasya', 'అమావాస్య');

/** Name of tithi 0..29 (0 = Shukla Pratipada, 29 = Amavasya). */
export function tithiName(index: number): Localized {
  if (index === 29) return AMAVASYA;
  return TITHI_NAMES[index % 15];
}

export const PAKSHA_NAMES: Localized[] = [L('Shukla Paksha', 'శుక్ల పక్షం'), L('Krishna Paksha', 'కృష్ణ పక్షం')];

export const NAKSHATRA_NAMES: Localized[] = [
  L('Ashwini', 'అశ్విని'),
  L('Bharani', 'భరణి'),
  L('Krittika', 'కృత్తిక'),
  L('Rohini', 'రోహిణి'),
  L('Mrigashira', 'మృగశిర'),
  L('Ardra', 'ఆరుద్ర'),
  L('Punarvasu', 'పునర్వసు'),
  L('Pushya', 'పుష్యమి'),
  L('Ashlesha', 'ఆశ్లేష'),
  L('Magha', 'మఖ'),
  L('Purva Phalguni', 'పుబ్బ'),
  L('Uttara Phalguni', 'ఉత్తర'),
  L('Hasta', 'హస్త'),
  L('Chitra', 'చిత్త'),
  L('Swati', 'స్వాతి'),
  L('Vishakha', 'విశాఖ'),
  L('Anuradha', 'అనూరాధ'),
  L('Jyeshtha', 'జ్యేష్ఠ'),
  L('Mula', 'మూల'),
  L('Purva Ashadha', 'పూర్వాషాఢ'),
  L('Uttara Ashadha', 'ఉత్తరాషాఢ'),
  L('Shravana', 'శ్రవణం'),
  L('Dhanishta', 'ధనిష్ఠ'),
  L('Shatabhisha', 'శతభిషం'),
  L('Purva Bhadrapada', 'పూర్వాభాద్ర'),
  L('Uttara Bhadrapada', 'ఉత్తరాభాద్ర'),
  L('Revati', 'రేవతి'),
];

export const YOGA_NAMES: Localized[] = [
  L('Vishkambha', 'విష్కంభం'),
  L('Priti', 'ప్రీతి'),
  L('Ayushman', 'ఆయుష్మాన్'),
  L('Saubhagya', 'సౌభాగ్యం'),
  L('Shobhana', 'శోభనం'),
  L('Atiganda', 'అతిగండం'),
  L('Sukarma', 'సుకర్మ'),
  L('Dhriti', 'ధృతి'),
  L('Shula', 'శూలం'),
  L('Ganda', 'గండం'),
  L('Vriddhi', 'వృద్ధి'),
  L('Dhruva', 'ధ్రువం'),
  L('Vyaghata', 'వ్యాఘాతం'),
  L('Harshana', 'హర్షణం'),
  L('Vajra', 'వజ్రం'),
  L('Siddhi', 'సిద్ధి'),
  L('Vyatipata', 'వ్యతీపాతం'),
  L('Variyan', 'వరీయాన్'),
  L('Parigha', 'పరిఘం'),
  L('Shiva', 'శివం'),
  L('Siddha', 'సిద్ధం'),
  L('Sadhya', 'సాధ్యం'),
  L('Shubha', 'శుభం'),
  L('Shukla', 'శుక్లం'),
  L('Brahma', 'బ్రహ్మం'),
  L('Indra', 'ఐంద్రం'),
  L('Vaidhriti', 'వైధృతి'),
];

const MOVABLE_KARANAS: Localized[] = [
  L('Bava', 'బవ'),
  L('Balava', 'బాలవ'),
  L('Kaulava', 'కౌలవ'),
  L('Taitila', 'తైతుల'),
  L('Garaja', 'గరజి'),
  L('Vanija', 'వణిజ'),
  L('Vishti (Bhadra)', 'విష్టి (భద్ర)'),
];

/** Karana for half-tithi 0..59. */
export function karanaName(half: number): Localized {
  if (half === 0) return L('Kimstughna', 'కింస్తుఘ్నం');
  if (half === 57) return L('Shakuni', 'శకుని');
  if (half === 58) return L('Chatushpada', 'చతుష్పాదం');
  if (half === 59) return L('Naga', 'నాగవం');
  return MOVABLE_KARANAS[(half - 1) % 7];
}

export const RASI_NAMES: Localized[] = [
  L('Mesha', 'మేషం'),
  L('Vrishabha', 'వృషభం'),
  L('Mithuna', 'మిథునం'),
  L('Karkataka', 'కర్కాటకం'),
  L('Simha', 'సింహం'),
  L('Kanya', 'కన్య'),
  L('Tula', 'తుల'),
  L('Vrischika', 'వృశ్చికం'),
  L('Dhanus', 'ధనుస్సు'),
  L('Makara', 'మకరం'),
  L('Kumbha', 'కుంభం'),
  L('Meena', 'మీనం'),
];

export const MASA_NAMES: Localized[] = [
  L('Chaitra', 'చైత్రం'),
  L('Vaishakha', 'వైశాఖం'),
  L('Jyeshtha', 'జ్యేష్ఠం'),
  L('Ashadha', 'ఆషాఢం'),
  L('Shravana', 'శ్రావణం'),
  L('Bhadrapada', 'భాద్రపదం'),
  L('Ashwayuja', 'ఆశ్వయుజం'),
  L('Karthika', 'కార్తీకం'),
  L('Margashira', 'మార్గశిరం'),
  L('Pushya', 'పుష్యం'),
  L('Magha', 'మాఘం'),
  L('Phalguna', 'ఫాల్గుణం'),
];

export const RITU_NAMES: Localized[] = [
  L('Vasanta', 'వసంత ఋతువు'),
  L('Grishma', 'గ్రీష్మ ఋతువు'),
  L('Varsha', 'వర్ష ఋతువు'),
  L('Sharad', 'శరద్ ఋతువు'),
  L('Hemanta', 'హేమంత ఋతువు'),
  L('Shishira', 'శిశిర ఋతువు'),
];

export const AYANA_NAMES: Localized[] = [L('Uttarayana', 'ఉత్తరాయణం'), L('Dakshinayana', 'దక్షిణాయనం')];

export const WEEKDAY_NAMES: Localized[] = [
  L('Sunday', 'ఆదివారం'),
  L('Monday', 'సోమవారం'),
  L('Tuesday', 'మంగళవారం'),
  L('Wednesday', 'బుధవారం'),
  L('Thursday', 'గురువారం'),
  L('Friday', 'శుక్రవారం'),
  L('Saturday', 'శనివారం'),
];

export const WEEKDAY_SHORT: Localized[] = [
  L('Sun', 'ఆది'),
  L('Mon', 'సోమ'),
  L('Tue', 'మంగళ'),
  L('Wed', 'బుధ'),
  L('Thu', 'గురు'),
  L('Fri', 'శుక్ర'),
  L('Sat', 'శని'),
];

// 0 = Sun ... 6 = Saturn, used by Hora.
export const GRAHA_NAMES: Localized[] = [
  L('Sun', 'రవి'),
  L('Moon', 'చంద్ర'),
  L('Mars', 'కుజ'),
  L('Mercury', 'బుధ'),
  L('Jupiter', 'గురు'),
  L('Venus', 'శుక్ర'),
  L('Saturn', 'శని'),
];

// 60-year Jovian cycle as used in the Telugu (Chandramana) calendar.
// Index 0 (Prabhava) began at Ugadi 1987.
export const SAMVATSARA_NAMES: Localized[] = [
  L('Prabhava', 'ప్రభవ'), L('Vibhava', 'విభవ'), L('Shukla', 'శుక్ల'), L('Pramoduta', 'ప్రమోదూత'),
  L('Prajotpatti', 'ప్రజోత్పత్తి'), L('Angirasa', 'ఆంగీరస'), L('Shrimukha', 'శ్రీముఖ'), L('Bhava', 'భావ'),
  L('Yuva', 'యువ'), L('Dhatu', 'ధాత'), L('Ishvara', 'ఈశ్వర'), L('Bahudhanya', 'బహుధాన్య'),
  L('Pramathi', 'ప్రమాది'), L('Vikrama', 'విక్రమ'), L('Vrisha', 'వృష'), L('Chitrabhanu', 'చిత్రభాను'),
  L('Svabhanu', 'స్వభాను'), L('Tarana', 'తారణ'), L('Parthiva', 'పార్థివ'), L('Vyaya', 'వ్యయ'),
  L('Sarvajit', 'సర్వజిత్'), L('Sarvadhari', 'సర్వధారి'), L('Virodhi', 'విరోధి'), L('Vikriti', 'వికృతి'),
  L('Khara', 'ఖర'), L('Nandana', 'నందన'), L('Vijaya', 'విజయ'), L('Jaya', 'జయ'),
  L('Manmatha', 'మన్మథ'), L('Durmukhi', 'దుర్ముఖి'), L('Hevilambi', 'హేవిళంబి'), L('Vilambi', 'విళంబి'),
  L('Vikari', 'వికారి'), L('Sharvari', 'శార్వరి'), L('Plava', 'ప్లవ'), L('Shubhakrut', 'శుభకృత్'),
  L('Shobhakrut', 'శోభకృత్'), L('Krodhi', 'క్రోధి'), L('Vishvavasu', 'విశ్వావసు'), L('Parabhava', 'పరాభవ'),
  L('Plavanga', 'ప్లవంగ'), L('Kilaka', 'కీలక'), L('Saumya', 'సౌమ్య'), L('Sadharana', 'సాధారణ'),
  L('Virodhikrut', 'విరోధికృత్'), L('Paridhavi', 'పరీధావి'), L('Pramadicha', 'ప్రమాదీచ'), L('Ananda', 'ఆనంద'),
  L('Rakshasa', 'రాక్షస'), L('Nala', 'నల'), L('Pingala', 'పింగళ'), L('Kalayukti', 'కాళయుక్తి'),
  L('Siddharthi', 'సిద్ధార్థి'), L('Raudri', 'రౌద్రి'), L('Durmati', 'దుర్మతి'), L('Dundubhi', 'దుందుభి'),
  L('Rudhirodgari', 'రుధిరోద్గారి'), L('Raktakshi', 'రక్తాక్షి'), L('Krodhana', 'క్రోధన'), L('Akshaya', 'అక్షయ'),
];
