// Cities the Panchangam can be computed for. Panchangam timings
// (sunrise, kalams, tithi end times shown in local clock time) depend on
// the observer's latitude/longitude, so this list is the "location" the
// user picks. `utcOffset` is in minutes. Diaspora cities use their
// standard (non-DST) offset; DST-aware zones are a follow-up.
export type City = {
  id: string;
  name: string;
  te?: string;
  state: string;
  lat: number;
  lon: number;
  utcOffset: number;
};

const IST = 330;

export const CITIES: City[] = [
  // Telangana
  { id: 'hyderabad', name: 'Hyderabad', te: 'హైదరాబాద్', state: 'Telangana', lat: 17.38405, lon: 78.45636, utcOffset: IST },
  { id: 'warangal', name: 'Warangal', te: 'వరంగల్', state: 'Telangana', lat: 17.9689, lon: 79.5941, utcOffset: IST },
  { id: 'karimnagar', name: 'Karimnagar', te: 'కరీంనగర్', state: 'Telangana', lat: 18.4386, lon: 79.1288, utcOffset: IST },
  { id: 'nizamabad', name: 'Nizamabad', te: 'నిజామాబాద్', state: 'Telangana', lat: 18.6725, lon: 78.094, utcOffset: IST },
  { id: 'khammam', name: 'Khammam', te: 'ఖమ్మం', state: 'Telangana', lat: 17.2473, lon: 80.1514, utcOffset: IST },
  // Andhra Pradesh
  { id: 'vijayawada', name: 'Vijayawada', te: 'విజయవాడ', state: 'Andhra Pradesh', lat: 16.5062, lon: 80.648, utcOffset: IST },
  { id: 'visakhapatnam', name: 'Visakhapatnam', te: 'విశాఖపట్నం', state: 'Andhra Pradesh', lat: 17.6868, lon: 83.2185, utcOffset: IST },
  { id: 'guntur', name: 'Guntur', te: 'గుంటూరు', state: 'Andhra Pradesh', lat: 16.3067, lon: 80.4365, utcOffset: IST },
  { id: 'tirupati', name: 'Tirupati', te: 'తిరుపతి', state: 'Andhra Pradesh', lat: 13.6288, lon: 79.4192, utcOffset: IST },
  { id: 'rajahmundry', name: 'Rajahmundry', te: 'రాజమండ్రి', state: 'Andhra Pradesh', lat: 17.0005, lon: 81.804, utcOffset: IST },
  { id: 'kakinada', name: 'Kakinada', te: 'కాకినాడ', state: 'Andhra Pradesh', lat: 16.9891, lon: 82.2475, utcOffset: IST },
  { id: 'nellore', name: 'Nellore', te: 'నెల్లూరు', state: 'Andhra Pradesh', lat: 14.4426, lon: 79.9865, utcOffset: IST },
  { id: 'kurnool', name: 'Kurnool', te: 'కర్నూలు', state: 'Andhra Pradesh', lat: 15.8281, lon: 78.0373, utcOffset: IST },
  { id: 'anantapur', name: 'Anantapur', te: 'అనంతపురం', state: 'Andhra Pradesh', lat: 14.6819, lon: 77.6006, utcOffset: IST },
  { id: 'srikakulam', name: 'Srikakulam', te: 'శ్రీకాకుళం', state: 'Andhra Pradesh', lat: 18.2949, lon: 83.8938, utcOffset: IST },
  // Rest of India
  { id: 'bengaluru', name: 'Bengaluru', te: 'బెంగళూరు', state: 'Karnataka', lat: 12.9716, lon: 77.5946, utcOffset: IST },
  { id: 'chennai', name: 'Chennai', te: 'చెన్నై', state: 'Tamil Nadu', lat: 13.08784, lon: 80.27847, utcOffset: IST },
  { id: 'mumbai', name: 'Mumbai', te: 'ముంబై', state: 'Maharashtra', lat: 19.076, lon: 72.8777, utcOffset: IST },
  { id: 'pune', name: 'Pune', te: 'పూణే', state: 'Maharashtra', lat: 18.5204, lon: 73.8567, utcOffset: IST },
  { id: 'delhi', name: 'New Delhi', te: 'న్యూ ఢిల్లీ', state: 'Delhi', lat: 28.6139, lon: 77.209, utcOffset: IST },
  { id: 'kolkata', name: 'Kolkata', te: 'కోల్‌కతా', state: 'West Bengal', lat: 22.5726, lon: 88.3639, utcOffset: IST },
  { id: 'varanasi', name: 'Varanasi', te: 'వారణాసి', state: 'Uttar Pradesh', lat: 25.3176, lon: 82.9739, utcOffset: IST },
  { id: 'ahmedabad', name: 'Ahmedabad', te: 'అహ్మదాబాద్', state: 'Gujarat', lat: 23.0225, lon: 72.5714, utcOffset: IST },
  // Diaspora (standard time)
  { id: 'dubai', name: 'Dubai', te: 'దుబాయ్', state: 'UAE', lat: 25.2048, lon: 55.2708, utcOffset: 240 },
  { id: 'singapore', name: 'Singapore', te: 'సింగపూర్', state: 'Singapore', lat: 1.3521, lon: 103.8198, utcOffset: 480 },
  { id: 'london', name: 'London (GMT)', te: 'లండన్', state: 'UK', lat: 51.5074, lon: -0.1278, utcOffset: 0 },
  { id: 'new-jersey', name: 'New Jersey (EST)', te: 'న్యూ జెర్సీ', state: 'USA', lat: 40.0583, lon: -74.4057, utcOffset: -300 },
  { id: 'dallas', name: 'Dallas (CST)', te: 'డల్లాస్', state: 'USA', lat: 32.7767, lon: -96.797, utcOffset: -360 },
  { id: 'bay-area', name: 'San Jose (PST)', te: 'శాన్ జోస్', state: 'USA', lat: 37.3382, lon: -121.8863, utcOffset: -480 },
  { id: 'sydney', name: 'Sydney (AEST)', te: 'సిడ్నీ', state: 'Australia', lat: -33.8688, lon: 151.2093, utcOffset: 600 },
];

export const DEFAULT_CITY_ID = 'hyderabad';

export function getCity(id: string | null | undefined): City {
  return CITIES.find((c) => c.id === id) ?? CITIES[0];
}
