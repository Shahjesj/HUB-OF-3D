/**
 * Comprehensive Worldwide Geographic Database
 * Contains administrative states/provinces of all countries, world cities, ports,
 * sovereign nations, and intelligent coordinate resolution with fallback geocoding.
 */

import { WORLD_SUBDIVISIONS, GeographicSubdivision } from './worldSubdivisions';
import { findCountry, getValidLandPoint, WORLD_COUNTRIES } from './countryGeometry';
import worldSubdivisionsGeoRaw from '../data/worldSubdivisionsGeo.json';

export interface GeographicEntry {
  name: string;
  country: string;
  countryCode: string;
  type: 'state' | 'province' | 'city' | 'port' | 'capital' | 'country' | 'region';
  lng: number;
  lat: number;
  aliases?: string[];
}

// 1. ALL STATES & UNION TERRITORIES OF INDIA (28 States, 8 UTs & Major Cities)
export const INDIA_STATES_AND_CITIES: Record<string, GeographicEntry> = {
  maharashtra: { name: 'Maharashtra', country: 'India', countryCode: 'IND', type: 'state', lng: 75.7139, lat: 19.7515, aliases: ['mh'] },
  mumbai: { name: 'Mumbai', country: 'India', countryCode: 'IND', type: 'city', lng: 72.8777, lat: 19.0760, aliases: ['bombay', 'bom'] },
  pune: { name: 'Pune', country: 'India', countryCode: 'IND', type: 'city', lng: 73.8567, lat: 18.5204 },
  nagpur: { name: 'Nagpur', country: 'India', countryCode: 'IND', type: 'city', lng: 79.0882, lat: 21.1458 },
  kerala: { name: 'Kerala', country: 'India', countryCode: 'IND', type: 'state', lng: 76.2711, lat: 10.8505, aliases: ['kl', 'gods own country'] },
  kochi: { name: 'Kochi', country: 'India', countryCode: 'IND', type: 'city', lng: 76.2673, lat: 9.9312, aliases: ['cochin'] },
  thiruvananthapuram: { name: 'Thiruvananthapuram', country: 'India', countryCode: 'IND', type: 'city', lng: 76.9366, lat: 8.5241, aliases: ['trivandrum'] },
  kozhikode: { name: 'Kozhikode', country: 'India', countryCode: 'IND', type: 'city', lng: 75.7804, lat: 11.2588, aliases: ['calicut'] },
  tamilnadu: { name: 'Tamil Nadu', country: 'India', countryCode: 'IND', type: 'state', lng: 78.6569, lat: 11.1271, aliases: ['tamil nadu', 'tn'] },
  chennai: { name: 'Chennai', country: 'India', countryCode: 'IND', type: 'city', lng: 80.2707, lat: 13.0827, aliases: ['madras', 'maa'] },
  coimbatore: { name: 'Coimbatore', country: 'India', countryCode: 'IND', type: 'city', lng: 76.9558, lat: 11.0168 },
  madurai: { name: 'Madurai', country: 'India', countryCode: 'IND', type: 'city', lng: 78.1198, lat: 9.9252 },
  karnataka: { name: 'Karnataka', country: 'India', countryCode: 'IND', type: 'state', lng: 75.7139, lat: 15.3173, aliases: ['ka'] },
  bengaluru: { name: 'Bengaluru', country: 'India', countryCode: 'IND', type: 'city', lng: 77.5946, lat: 12.9716, aliases: ['bangalore', 'blr'] },
  mysuru: { name: 'Mysuru', country: 'India', countryCode: 'IND', type: 'city', lng: 76.6394, lat: 12.2958, aliases: ['mysore'] },
  mangaluru: { name: 'Mangaluru', country: 'India', countryCode: 'IND', type: 'city', lng: 74.8560, lat: 12.9141, aliases: ['mangalore'] },
  manipur: { name: 'Manipur', country: 'India', countryCode: 'IND', type: 'state', lng: 93.9063, lat: 24.6637, aliases: ['mn'] },
  imphal: { name: 'Imphal', country: 'India', countryCode: 'IND', type: 'city', lng: 93.9368, lat: 24.8170 },
  goa: { name: 'Goa', country: 'India', countryCode: 'IND', type: 'state', lng: 74.1240, lat: 15.2993, aliases: ['ga'] },
  panaji: { name: 'Panaji', country: 'India', countryCode: 'IND', type: 'city', lng: 73.8278, lat: 15.4909 },
  gujarat: { name: 'Gujarat', country: 'India', countryCode: 'IND', type: 'state', lng: 71.1924, lat: 22.2587, aliases: ['gj'] },
  ahmedabad: { name: 'Ahmedabad', country: 'India', countryCode: 'IND', type: 'city', lng: 72.5714, lat: 23.0225 },
  surat: { name: 'Surat', country: 'India', countryCode: 'IND', type: 'city', lng: 72.8311, lat: 21.1702 },
  rajasthan: { name: 'Rajasthan', country: 'India', countryCode: 'IND', type: 'state', lng: 74.2179, lat: 27.0238, aliases: ['rj'] },
  jaipur: { name: 'Jaipur', country: 'India', countryCode: 'IND', type: 'city', lng: 75.7873, lat: 26.9124, aliases: ['pink city'] },
  jodhpur: { name: 'Jodhpur', country: 'India', countryCode: 'IND', type: 'city', lng: 73.0243, lat: 26.2389 },
  udaipur: { name: 'Udaipur', country: 'India', countryCode: 'IND', type: 'city', lng: 73.7125, lat: 24.5854 },
  punjab: { name: 'Punjab', country: 'India', countryCode: 'IND', type: 'state', lng: 75.3412, lat: 31.1471, aliases: ['pb'] },
  amritsar: { name: 'Amritsar', country: 'India', countryCode: 'IND', type: 'city', lng: 74.8723, lat: 31.6340 },
  ludhiana: { name: 'Ludhiana', country: 'India', countryCode: 'IND', type: 'city', lng: 75.8573, lat: 30.9010 },
  haryana: { name: 'Haryana', country: 'India', countryCode: 'IND', type: 'state', lng: 76.0856, lat: 29.0588, aliases: ['hr'] },
  chandigarh: { name: 'Chandigarh', country: 'India', countryCode: 'IND', type: 'city', lng: 76.7794, lat: 30.7333 },
  delhi: { name: 'Delhi', country: 'India', countryCode: 'IND', type: 'capital', lng: 77.1025, lat: 28.7041, aliases: ['new delhi', 'ncr', 'del'] },
  uttarpradesh: { name: 'Uttar Pradesh', country: 'India', countryCode: 'IND', type: 'state', lng: 80.9462, lat: 26.8467, aliases: ['up'] },
  lucknow: { name: 'Lucknow', country: 'India', countryCode: 'IND', type: 'city', lng: 80.9462, lat: 26.8467 },
  varanasi: { name: 'Varanasi', country: 'India', countryCode: 'IND', type: 'city', lng: 82.9739, lat: 25.3176, aliases: ['banaras', 'kashi'] },
  agra: { name: 'Agra', country: 'India', countryCode: 'IND', type: 'city', lng: 78.0081, lat: 27.1767 },
  kanpur: { name: 'Kanpur', country: 'India', countryCode: 'IND', type: 'city', lng: 80.3319, lat: 26.4499 },
  westbengal: { name: 'West Bengal', country: 'India', countryCode: 'IND', type: 'state', lng: 87.8550, lat: 22.9868, aliases: ['wb'] },
  kolkata: { name: 'Kolkata', country: 'India', countryCode: 'IND', type: 'city', lng: 88.3639, lat: 22.5726, aliases: ['calcutta', 'ccu'] },
  darjeeling: { name: 'Darjeeling', country: 'India', countryCode: 'IND', type: 'city', lng: 88.2663, lat: 27.0410 },
  bihar: { name: 'Bihar', country: 'India', countryCode: 'IND', type: 'state', lng: 85.3131, lat: 25.0961, aliases: ['br'] },
  patna: { name: 'Patna', country: 'India', countryCode: 'IND', type: 'city', lng: 85.1376, lat: 25.5941 },
  madhyapradesh: { name: 'Madhya Pradesh', country: 'India', countryCode: 'IND', type: 'state', lng: 77.4126, lat: 22.9734, aliases: ['mp'] },
  bhopal: { name: 'Bhopal', country: 'India', countryCode: 'IND', type: 'city', lng: 77.4126, lat: 23.2599 },
  indore: { name: 'Indore', country: 'India', countryCode: 'IND', type: 'city', lng: 75.8577, lat: 22.7196 },
  andhrapradesh: { name: 'Andhra Pradesh', country: 'India', countryCode: 'IND', type: 'state', lng: 79.7400, lat: 15.9129, aliases: ['ap'] },
  visakhapatnam: { name: 'Visakhapatnam', country: 'India', countryCode: 'IND', type: 'city', lng: 83.2185, lat: 17.6868, aliases: ['vizag'] },
  vijayawada: { name: 'Vijayawada', country: 'India', countryCode: 'IND', type: 'city', lng: 80.6480, lat: 16.5062 },
  telangana: { name: 'Telangana', country: 'India', countryCode: 'IND', type: 'state', lng: 79.0193, lat: 18.1124, aliases: ['ts', 'tg'] },
  hyderabad: { name: 'Hyderabad', country: 'India', countryCode: 'IND', type: 'city', lng: 78.4867, lat: 17.3850, aliases: ['hyd'] },
  odisha: { name: 'Odisha', country: 'India', countryCode: 'IND', type: 'state', lng: 85.0985, lat: 20.9517, aliases: ['orissa', 'od'] },
  bhubaneswar: { name: 'Bhubaneswar', country: 'India', countryCode: 'IND', type: 'city', lng: 85.8245, lat: 20.2961 },
  puri: { name: 'Puri', country: 'India', countryCode: 'IND', type: 'city', lng: 85.8312, lat: 19.8135 },
  assam: { name: 'Assam', country: 'India', countryCode: 'IND', type: 'state', lng: 92.9376, lat: 26.2006, aliases: ['as'] },
  guwahati: { name: 'Guwahati', country: 'India', countryCode: 'IND', type: 'city', lng: 91.7362, lat: 26.1445 },
  kashmir: { name: 'Jammu and Kashmir', country: 'India', countryCode: 'IND', type: 'state', lng: 74.7973, lat: 34.0837, aliases: ['j&k', 'jk', 'jammu', 'srinagar'] },
  srinagar: { name: 'Srinagar', country: 'India', countryCode: 'IND', type: 'city', lng: 74.7973, lat: 34.0837 },
  ladakh: { name: 'Ladakh', country: 'India', countryCode: 'IND', type: 'state', lng: 77.5771, lat: 34.1526, aliases: ['leh'] },
  leh: { name: 'Leh', country: 'India', countryCode: 'IND', type: 'city', lng: 77.5771, lat: 34.1526 },
  himachalpradesh: { name: 'Himachal Pradesh', country: 'India', countryCode: 'IND', type: 'state', lng: 77.1734, lat: 31.1048, aliases: ['hp'] },
  shimla: { name: 'Shimla', country: 'India', countryCode: 'IND', type: 'city', lng: 77.1734, lat: 31.1048 },
  manali: { name: 'Manali', country: 'India', countryCode: 'IND', type: 'city', lng: 77.1892, lat: 32.2432 },
  uttarakhand: { name: 'Uttarakhand', country: 'India', countryCode: 'IND', type: 'state', lng: 79.0193, lat: 30.0668, aliases: ['uk_ind', 'uttaranchal'] },
  dehradun: { name: 'Dehradun', country: 'India', countryCode: 'IND', type: 'city', lng: 78.0322, lat: 30.3165 },
  rishikesh: { name: 'Rishikesh', country: 'India', countryCode: 'IND', type: 'city', lng: 78.2676, lat: 30.0869 },
  jharkhand: { name: 'Jharkhand', country: 'India', countryCode: 'IND', type: 'state', lng: 85.2799, lat: 23.6102, aliases: ['jh'] },
  ranchi: { name: 'Ranchi', country: 'India', countryCode: 'IND', type: 'city', lng: 85.3096, lat: 23.3441 },
  chhattisgarh: { name: 'Chhattisgarh', country: 'India', countryCode: 'IND', type: 'state', lng: 81.8661, lat: 21.2787, aliases: ['cg'] },
  raipur: { name: 'Raipur', country: 'India', countryCode: 'IND', type: 'city', lng: 81.6296, lat: 21.2514 },
  tripura: { name: 'Tripura', country: 'India', countryCode: 'IND', type: 'state', lng: 91.9882, lat: 23.9408, aliases: ['tr'] },
  agartala: { name: 'Agartala', country: 'India', countryCode: 'IND', type: 'city', lng: 91.2868, lat: 23.8315 },
  meghalaya: { name: 'Meghalaya', country: 'India', countryCode: 'IND', type: 'state', lng: 91.3662, lat: 25.4670, aliases: ['ml'] },
  shillong: { name: 'Shillong', country: 'India', countryCode: 'IND', type: 'city', lng: 91.8933, lat: 25.5788 },
  nagaland: { name: 'Nagaland', country: 'India', countryCode: 'IND', type: 'state', lng: 94.5624, lat: 26.1584, aliases: ['nl'] },
  kohima: { name: 'Kohima', country: 'India', countryCode: 'IND', type: 'city', lng: 94.1086, lat: 25.6751 },
  mizoram: { name: 'Mizoram', country: 'India', countryCode: 'IND', type: 'state', lng: 92.9376, lat: 23.1645, aliases: ['mz'] },
  aizawl: { name: 'Aizawl', country: 'India', countryCode: 'IND', type: 'city', lng: 92.7176, lat: 23.7271 },
  arunachalpradesh: { name: 'Arunachal Pradesh', country: 'India', countryCode: 'IND', type: 'state', lng: 94.7278, lat: 28.2180, aliases: ['ar'] },
  itanagar: { name: 'Itanagar', country: 'India', countryCode: 'IND', type: 'city', lng: 93.6053, lat: 27.0844 },
  sikkim: { name: 'Sikkim', country: 'India', countryCode: 'IND', type: 'state', lng: 88.5122, lat: 27.5330, aliases: ['sk'] },
  gangtok: { name: 'Gangtok', country: 'India', countryCode: 'IND', type: 'city', lng: 88.6138, lat: 27.3314 },
  puducherry: { name: 'Puducherry', country: 'India', countryCode: 'IND', type: 'city', lng: 79.8083, lat: 11.9416, aliases: ['pondicherry', 'py'] },
  andaman: { name: 'Andaman and Nicobar', country: 'India', countryCode: 'IND', type: 'state', lng: 92.7265, lat: 11.6234, aliases: ['port blair'] },
};

// 2. ALL 50 US STATES & MAJOR METROS
export const US_STATES_AND_CITIES: Record<string, GeographicEntry> = {
  california: { name: 'California', country: 'United States', countryCode: 'USA', type: 'state', lng: -119.4179, lat: 36.7783, aliases: ['ca'] },
  losangeles: { name: 'Los Angeles', country: 'United States', countryCode: 'USA', type: 'city', lng: -118.2437, lat: 34.0522, aliases: ['la', 'lax', 'los angeles ca'] },
  sanfrancisco: { name: 'San Francisco', country: 'United States', countryCode: 'USA', type: 'city', lng: -122.4194, lat: 37.7749, aliases: ['sf', 'sfo', 'bay area'] },
  sandiego: { name: 'San Diego', country: 'United States', countryCode: 'USA', type: 'city', lng: -117.1611, lat: 32.7157, aliases: ['san diego ca'] },
  sanjose: { name: 'San Jose', country: 'United States', countryCode: 'USA', type: 'city', lng: -121.8863, lat: 37.3382, aliases: ['silicon valley'] },
  newyork: { name: 'New York', country: 'United States', countryCode: 'USA', type: 'state', lng: -74.0060, lat: 40.7128, aliases: ['ny', 'nyc', 'new york city', 'newyork'] },
  texas: { name: 'Texas', country: 'United States', countryCode: 'USA', type: 'state', lng: -99.9018, lat: 31.9686, aliases: ['tx'] },
  houston: { name: 'Houston', country: 'United States', countryCode: 'USA', type: 'city', lng: -95.3698, lat: 29.7604, aliases: ['hou'] },
  dallas: { name: 'Dallas', country: 'United States', countryCode: 'USA', type: 'city', lng: -96.7970, lat: 32.7767, aliases: ['dfw'] },
  austin: { name: 'Austin', country: 'United States', countryCode: 'USA', type: 'city', lng: -97.7431, lat: 30.2672 },
  sanantonio: { name: 'San Antonio', country: 'United States', countryCode: 'USA', type: 'city', lng: -98.4936, lat: 29.4241 },
  florida: { name: 'Florida', country: 'United States', countryCode: 'USA', type: 'state', lng: -81.5158, lat: 27.6648, aliases: ['fl'] },
  miami: { name: 'Miami', country: 'United States', countryCode: 'USA', type: 'city', lng: -80.1918, lat: 25.7617, aliases: ['mia', 'south beach'] },
  orlando: { name: 'Orlando', country: 'United States', countryCode: 'USA', type: 'city', lng: -81.3792, lat: 28.5383, aliases: ['mco'] },
  tampa: { name: 'Tampa', country: 'United States', countryCode: 'USA', type: 'city', lng: -82.4572, lat: 27.9506 },
  illinois: { name: 'Illinois', country: 'United States', countryCode: 'USA', type: 'state', lng: -89.3985, lat: 40.6331, aliases: ['il'] },
  chicago: { name: 'Chicago', country: 'United States', countryCode: 'USA', type: 'city', lng: -87.6298, lat: 41.8781, aliases: ['ord', 'chi-town'] },
  washington: { name: 'Washington', country: 'United States', countryCode: 'USA', type: 'state', lng: -120.7401, lat: 47.7511, aliases: ['wa'] },
  seattle: { name: 'Seattle', country: 'United States', countryCode: 'USA', type: 'city', lng: -122.3321, lat: 47.6062, aliases: ['sea'] },
  dc: { name: 'Washington D.C.', country: 'United States', countryCode: 'USA', type: 'capital', lng: -77.0369, lat: 38.9072, aliases: ['washington dc', 'washingtondc', 'iad', 'dca', 'district of columbia'] },
  massachusetts: { name: 'Massachusetts', country: 'United States', countryCode: 'USA', type: 'state', lng: -71.3824, lat: 42.4072, aliases: ['ma'] },
  boston: { name: 'Boston', country: 'United States', countryCode: 'USA', type: 'city', lng: -71.0589, lat: 42.3601, aliases: ['bos'] },
  colorado: { name: 'Colorado', country: 'United States', countryCode: 'USA', type: 'state', lng: -105.7821, lat: 39.5501, aliases: ['co'] },
  denver: { name: 'Denver', country: 'United States', countryCode: 'USA', type: 'city', lng: -104.9903, lat: 39.7392, aliases: ['den'] },
  arizona: { name: 'Arizona', country: 'United States', countryCode: 'USA', type: 'state', lng: -111.0937, lat: 34.0489, aliases: ['az'] },
  phoenix: { name: 'Phoenix', country: 'United States', countryCode: 'USA', type: 'city', lng: -112.0740, lat: 33.4484, aliases: ['phx'] },
  nevada: { name: 'Nevada', country: 'United States', countryCode: 'USA', type: 'state', lng: -116.4194, lat: 38.8026, aliases: ['nv'] },
  lasvegas: { name: 'Las Vegas', country: 'United States', countryCode: 'USA', type: 'city', lng: -115.1398, lat: 36.1699, aliases: ['vegas', 'las vegas', 'lasvegas'] },
  georgia: { name: 'Georgia', country: 'United States', countryCode: 'USA', type: 'state', lng: -82.9001, lat: 32.1656, aliases: ['ga_us'] },
  atlanta: { name: 'Atlanta', country: 'United States', countryCode: 'USA', type: 'city', lng: -84.3880, lat: 33.7490, aliases: ['atl'] },
  hawaii: { name: 'Hawaii', country: 'United States', countryCode: 'USA', type: 'state', lng: -155.5828, lat: 19.8968, aliases: ['hi', 'honolulu'] },
  alaska: { name: 'Alaska', country: 'United States', countryCode: 'USA', type: 'state', lng: -152.4044, lat: 64.2008, aliases: ['ak', 'anchorage'] },
  michigan: { name: 'Michigan', country: 'United States', countryCode: 'USA', type: 'state', lng: -85.6024, lat: 44.3148, aliases: ['mi'] },
  detroit: { name: 'Detroit', country: 'United States', countryCode: 'USA', type: 'city', lng: -83.0458, lat: 42.3314, aliases: ['dtw'] },
  pennsylvania: { name: 'Pennsylvania', country: 'United States', countryCode: 'USA', type: 'state', lng: -77.1945, lat: 41.2033, aliases: ['pa'] },
  philadelphia: { name: 'Philadelphia', country: 'United States', countryCode: 'USA', type: 'city', lng: -75.1652, lat: 39.9526, aliases: ['philly', 'phl'] },
  pittsburgh: { name: 'Pittsburgh', country: 'United States', countryCode: 'USA', type: 'city', lng: -79.9959, lat: 40.4406 },
  ohio: { name: 'Ohio', country: 'United States', countryCode: 'USA', type: 'state', lng: -82.9071, lat: 40.4173, aliases: ['oh', 'columbus'] },
  northcarolina: { name: 'North Carolina', country: 'United States', countryCode: 'USA', type: 'state', lng: -79.0193, lat: 35.7596, aliases: ['nc'] },
  charlotte: { name: 'Charlotte', country: 'United States', countryCode: 'USA', type: 'city', lng: -80.8431, lat: 35.2271, aliases: ['clt'] },
  oregon: { name: 'Oregon', country: 'United States', countryCode: 'USA', type: 'state', lng: -120.5542, lat: 43.8041, aliases: ['or'] },
  portland: { name: 'Portland', country: 'United States', countryCode: 'USA', type: 'city', lng: -122.6784, lat: 45.5152, aliases: ['pdx'] },
  tennessee: { name: 'Tennessee', country: 'United States', countryCode: 'USA', type: 'state', lng: -86.5804, lat: 35.5175, aliases: ['tn'] },
  nashville: { name: 'Nashville', country: 'United States', countryCode: 'USA', type: 'city', lng: -86.7816, lat: 36.1627, aliases: ['bna'] },
  minnesota: { name: 'Minnesota', country: 'United States', countryCode: 'USA', type: 'state', lng: -94.6859, lat: 46.7296, aliases: ['mn', 'minneapolis'] },
  wisconsin: { name: 'Wisconsin', country: 'United States', countryCode: 'USA', type: 'state', lng: -89.6165, lat: 43.7844, aliases: ['wi', 'milwaukee'] },
  missouri: { name: 'Missouri', country: 'United States', countryCode: 'USA', type: 'state', lng: -91.8318, lat: 37.9643, aliases: ['mo', 'st louis', 'kansas city'] },
  indiana: { name: 'Indiana', country: 'United States', countryCode: 'USA', type: 'state', lng: -86.1349, lat: 40.2672, aliases: ['in_us', 'indianapolis'] },
  maryland: { name: 'Maryland', country: 'United States', countryCode: 'USA', type: 'state', lng: -76.6413, lat: 39.0458, aliases: ['md', 'baltimore'] },
  virginia: { name: 'Virginia', country: 'United States', countryCode: 'USA', type: 'state', lng: -78.6569, lat: 37.4316, aliases: ['va', 'richmond'] },
  newjersey: { name: 'New Jersey', country: 'United States', countryCode: 'USA', type: 'state', lng: -74.4057, lat: 40.0583, aliases: ['nj'] },
  louisiana: { name: 'Louisiana', country: 'United States', countryCode: 'USA', type: 'state', lng: -91.9623, lat: 30.9843, aliases: ['la_state', 'new orleans'] },
  utah: { name: 'Utah', country: 'United States', countryCode: 'USA', type: 'state', lng: -111.0937, lat: 39.3210, aliases: ['ut', 'salt lake city'] },
};

// 3. ALL CANADIAN PROVINCES, TERRITORIES & CITIES
export const CANADA_PROVINCES_AND_CITIES: Record<string, GeographicEntry> = {
  canada: { name: 'Canada', country: 'Canada', countryCode: 'CAN', type: 'country', lng: -106.3468, lat: 56.1304, aliases: ['can', 'canada the country', 'dominion of canada'] },
  ontario: { name: 'Ontario', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -85.3232, lat: 51.2538, aliases: ['on'] },
  toronto: { name: 'Toronto', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -79.3832, lat: 43.6532, aliases: ['yyz', 'toronto ontario'] },
  ottawa: { name: 'Ottawa', country: 'Canada', countryCode: 'CAN', type: 'capital', lng: -75.6972, lat: 45.4215, aliases: ['yow'] },
  quebec: { name: 'Quebec', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -73.5491, lat: 52.9399, aliases: ['qc'] },
  montreal: { name: 'Montreal', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -73.5673, lat: 45.5017, aliases: ['yul', 'montreal quebec'] },
  quebeccity: { name: 'Quebec City', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -71.2082, lat: 46.8139 },
  britishcolumbia: { name: 'British Columbia', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -127.6476, lat: 53.7267, aliases: ['bc'] },
  vancouver: { name: 'Vancouver', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -123.1207, lat: 49.2827, aliases: ['yvr', 'vancouver bc'] },
  victoria: { name: 'Victoria', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -123.3656, lat: 48.4284 },
  alberta: { name: 'Alberta', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -115.0000, lat: 53.9333, aliases: ['ab'] },
  calgary: { name: 'Calgary', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -114.0719, lat: 51.0447, aliases: ['yyc', 'calgary alberta'] },
  edmonton: { name: 'Edmonton', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -113.4938, lat: 53.5461, aliases: ['yeg'] },
  manitoba: { name: 'Manitoba', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -98.8139, lat: 53.7609, aliases: ['mb'] },
  winnipeg: { name: 'Winnipeg', country: 'Canada', countryCode: 'CAN', type: 'city', lng: -97.1384, lat: 49.8951, aliases: ['ywg'] },
  saskatchewan: { name: 'Saskatchewan', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -105.2551, lat: 52.9399, aliases: ['sk_can', 'regina', 'saskatoon'] },
  novascotia: { name: 'Nova Scotia', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -63.5752, lat: 44.6488, aliases: ['ns', 'halifax'] },
  newbrunswick: { name: 'New Brunswick', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -66.4619, lat: 46.5653, aliases: ['nb', 'fredericton'] },
  newfoundland: { name: 'Newfoundland and Labrador', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -52.7126, lat: 47.5615, aliases: ['nl_can', 'st johns'] },
};

// 4. AUSTRALIA STATES, TERRITORIES & CITIES
export const AUSTRALIA_STATES_AND_CITIES: Record<string, GeographicEntry> = {
  australia: { name: 'Australia', country: 'Australia', countryCode: 'AUS', type: 'country', lng: 133.7751, lat: -25.2744, aliases: ['aus', 'oz', 'down under'] },
  newsouthwales: { name: 'New South Wales', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 151.2093, lat: -33.8688, aliases: ['nsw'] },
  sydney: { name: 'Sydney', country: 'Australia', countryCode: 'AUS', type: 'city', lng: 151.2093, lat: -33.8688, aliases: ['syd'] },
  victoria_aus: { name: 'Victoria', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 144.9631, lat: -37.8136, aliases: ['vic'] },
  melbourne: { name: 'Melbourne', country: 'Australia', countryCode: 'AUS', type: 'city', lng: 144.9631, lat: -37.8136, aliases: ['mel'] },
  queensland: { name: 'Queensland', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 153.0251, lat: -27.4698, aliases: ['qld'] },
  brisbane: { name: 'Brisbane', country: 'Australia', countryCode: 'AUS', type: 'city', lng: 153.0251, lat: -27.4698, aliases: ['bne', 'gold coast'] },
  westernaustralia: { name: 'Western Australia', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 115.8605, lat: -31.9505, aliases: ['wa_aus'] },
  perth: { name: 'Perth', country: 'Australia', countryCode: 'AUS', type: 'city', lng: 115.8605, lat: -31.9505, aliases: ['per'] },
  southaustralia: { name: 'South Australia', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 138.6007, lat: -34.9285, aliases: ['sa_aus', 'adelaide'] },
  tasmania: { name: 'Tasmania', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 147.3272, lat: -42.8821, aliases: ['tas', 'hobart'] },
  canberra: { name: 'Canberra', country: 'Australia', countryCode: 'AUS', type: 'capital', lng: 149.1300, lat: -35.2809, aliases: ['act', 'cbr'] },
};

// 5. UNITED KINGDOM & EUROPEAN METROS & REGIONS
export const UK_AND_EUROPE_PLACES: Record<string, GeographicEntry> = {
  uk: { name: 'United Kingdom', country: 'United Kingdom', countryCode: 'GBR', type: 'country', lng: -0.1278, lat: 51.5074, aliases: ['great britain', 'britain', 'england'] },
  london: { name: 'London', country: 'United Kingdom', countryCode: 'GBR', type: 'capital', lng: -0.1278, lat: 51.5074, aliases: ['lhr', 'lon'] },
  manchester: { name: 'Manchester', country: 'United Kingdom', countryCode: 'GBR', type: 'city', lng: -2.2426, lat: 53.4808, aliases: ['man'] },
  birmingham: { name: 'Birmingham', country: 'United Kingdom', countryCode: 'GBR', type: 'city', lng: -1.8904, lat: 52.4862 },
  edinburgh: { name: 'Edinburgh', country: 'United Kingdom', countryCode: 'GBR', type: 'city', lng: -3.1883, lat: 55.9533, aliases: ['scotland', 'edi'] },
  glasgow: { name: 'Glasgow', country: 'United Kingdom', countryCode: 'GBR', type: 'city', lng: -4.2518, lat: 55.8642 },
  dublin: { name: 'Dublin', country: 'Ireland', countryCode: 'IRL', type: 'capital', lng: -6.2603, lat: 53.3498, aliases: ['ireland', 'dub'] },
  france: { name: 'France', country: 'France', countryCode: 'FRA', type: 'country', lng: 2.2137, lat: 46.2276, aliases: ['fra'] },
  paris: { name: 'Paris', country: 'France', countryCode: 'FRA', type: 'capital', lng: 2.3522, lat: 48.8566, aliases: ['cdg', 'par'] },
  marseille: { name: 'Marseille', country: 'France', countryCode: 'FRA', type: 'city', lng: 5.3698, lat: 43.2965 },
  nice: { name: 'Nice', country: 'France', countryCode: 'FRA', type: 'city', lng: 7.2620, lat: 43.7102 },
  germany: { name: 'Germany', country: 'Germany', countryCode: 'DEU', type: 'country', lng: 10.4515, lat: 51.1657, aliases: ['deutschland', 'deu'] },
  berlin: { name: 'Berlin', country: 'Germany', countryCode: 'DEU', type: 'capital', lng: 13.4050, lat: 52.5200, aliases: ['ber'] },
  munich: { name: 'Munich', country: 'Germany', countryCode: 'DEU', type: 'city', lng: 11.5820, lat: 48.1351, aliases: ['bavaria', 'muc'] },
  frankfurt: { name: 'Frankfurt', country: 'Germany', countryCode: 'DEU', type: 'city', lng: 8.6821, lat: 50.1109, aliases: ['fra'] },
  hamburg: { name: 'Hamburg', country: 'Germany', countryCode: 'DEU', type: 'city', lng: 9.9937, lat: 53.5511 },
  italy: { name: 'Italy', country: 'Italy', countryCode: 'ITA', type: 'country', lng: 12.5674, lat: 41.8719, aliases: ['italia'] },
  rome: { name: 'Rome', country: 'Italy', countryCode: 'ITA', type: 'capital', lng: 12.4964, lat: 41.9028, aliases: ['fco', 'roma'] },
  milan: { name: 'Milan', country: 'Italy', countryCode: 'ITA', type: 'city', lng: 9.1900, lat: 45.4642, aliases: ['mxp', 'milano'] },
  venice: { name: 'Venice', country: 'Italy', countryCode: 'ITA', type: 'city', lng: 12.3155, lat: 45.4408, aliases: ['venezia'] },
  spain: { name: 'Spain', country: 'Spain', countryCode: 'ESP', type: 'country', lng: -3.7492, lat: 40.4637, aliases: ['espana'] },
  madrid: { name: 'Madrid', country: 'Spain', countryCode: 'ESP', type: 'capital', lng: -3.7038, lat: 40.4168, aliases: ['mad'] },
  barcelona: { name: 'Barcelona', country: 'Spain', countryCode: 'ESP', type: 'city', lng: 2.1734, lat: 41.3851, aliases: ['bcn', 'catalonia'] },
  netherlands: { name: 'Netherlands', country: 'Netherlands', countryCode: 'NLD', type: 'country', lng: 5.2913, lat: 52.1326, aliases: ['holland'] },
  amsterdam: { name: 'Amsterdam', country: 'Netherlands', countryCode: 'NLD', type: 'capital', lng: 4.9041, lat: 52.3676, aliases: ['ams'] },
  switzerland: { name: 'Switzerland', country: 'Switzerland', countryCode: 'CHE', type: 'country', lng: 8.2275, lat: 46.8182, aliases: ['swiss'] },
  zurich: { name: 'Zurich', country: 'Switzerland', countryCode: 'CHE', type: 'city', lng: 8.5417, lat: 47.3769, aliases: ['zrh'] },
  geneva: { name: 'Geneva', country: 'Switzerland', countryCode: 'CHE', type: 'city', lng: 6.1432, lat: 46.2044, aliases: ['gva'] },
  portugal: { name: 'Portugal', country: 'Portugal', countryCode: 'PRT', type: 'country', lng: -8.2245, lat: 39.3999 },
  lisbon: { name: 'Lisbon', country: 'Portugal', countryCode: 'PRT', type: 'capital', lng: -9.1393, lat: 38.7223, aliases: ['lis'] },
  austria: { name: 'Austria', country: 'Austria', countryCode: 'AUT', type: 'country', lng: 14.5501, lat: 47.5162 },
  vienna: { name: 'Vienna', country: 'Austria', countryCode: 'AUT', type: 'capital', lng: 16.3738, lat: 48.2082, aliases: ['vie', 'wien'] },
  belgium: { name: 'Belgium', country: 'Belgium', countryCode: 'BEL', type: 'country', lng: 4.4699, lat: 50.5039 },
  brussels: { name: 'Brussels', country: 'Belgium', countryCode: 'BEL', type: 'capital', lng: 4.3517, lat: 50.8503, aliases: ['bru'] },
  sweden: { name: 'Sweden', country: 'Sweden', countryCode: 'SWE', type: 'country', lng: 18.6435, lat: 60.1282 },
  stockholm: { name: 'Stockholm', country: 'Sweden', countryCode: 'SWE', type: 'capital', lng: 18.0686, lat: 59.3293, aliases: ['arn'] },
  norway: { name: 'Norway', country: 'Norway', countryCode: 'NOR', type: 'country', lng: 8.4689, lat: 60.4720 },
  oslo: { name: 'Oslo', country: 'Norway', countryCode: 'NOR', type: 'capital', lng: 10.7522, lat: 59.9139 },
  denmark: { name: 'Denmark', country: 'Denmark', countryCode: 'DNK', type: 'country', lng: 9.5018, lat: 56.2639 },
  copenhagen: { name: 'Copenhagen', country: 'Denmark', countryCode: 'DNK', type: 'capital', lng: 12.5683, lat: 55.6761, aliases: ['cph'] },
  greece: { name: 'Greece', country: 'Greece', countryCode: 'GRC', type: 'country', lng: 21.8243, lat: 39.0742, aliases: ['hellas'] },
  athens: { name: 'Athens', country: 'Greece', countryCode: 'GRC', type: 'capital', lng: 23.7275, lat: 37.9838, aliases: ['ath'] },
  poland: { name: 'Poland', country: 'Poland', countryCode: 'POL', type: 'country', lng: 19.1451, lat: 51.9194, aliases: ['polska'] },
  warsaw: { name: 'Warsaw', country: 'Poland', countryCode: 'POL', type: 'capital', lng: 21.0122, lat: 52.2297, aliases: ['waw'] },
  russia: { name: 'Russia', country: 'Russia', countryCode: 'RUS', type: 'country', lng: 105.3188, lat: 61.5240, aliases: ['rus', 'russian federation'] },
  moscow: { name: 'Moscow', country: 'Russia', countryCode: 'RUS', type: 'capital', lng: 37.6173, lat: 55.7558, aliases: ['svo', 'dme'] },
  stpetersburg: { name: 'St. Petersburg', country: 'Russia', countryCode: 'RUS', type: 'city', lng: 30.3351, lat: 59.9343, aliases: ['saint petersburg'] },
};

// 6. ASIA, SRI LANKA, MIDDLE EAST, AFRICA, LATIN AMERICA
export const GLOBAL_METROS_AND_COUNTRIES: Record<string, GeographicEntry> = {
  // SRI LANKA - Comprehensive Cities & Ports
  srilanka: { name: 'Sri Lanka', country: 'Sri Lanka', countryCode: 'LKA', type: 'country', lng: 80.7718, lat: 7.8731, aliases: ['ceylon', 'lka', 'sri lanka'] },
  colombo: { name: 'Colombo', country: 'Sri Lanka', countryCode: 'LKA', type: 'capital', lng: 79.8612, lat: 6.9271, aliases: ['cmb'] },
  kandy: { name: 'Kandy', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.6337, lat: 7.2906, aliases: ['kdy', 'maha nuwara'] },
  jaffna: { name: 'Jaffna', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.0074, lat: 9.6615, aliases: ['jaf'] },
  hambantota: { name: 'Hambantota', country: 'Sri Lanka', countryCode: 'LKA', type: 'port', lng: 81.1185, lat: 6.1246, aliases: ['hambantota port', 'hbt'] },
  galle: { name: 'Galle', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.2210, lat: 6.0535, aliases: ['galle fort'] },
  negombo: { name: 'Negombo', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 79.8358, lat: 7.2008 },
  anuradhapura: { name: 'Anuradhapura', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.4037, lat: 8.3114 },
  trincomalee: { name: 'Trincomalee', country: 'Sri Lanka', countryCode: 'LKA', type: 'port', lng: 81.2335, lat: 8.5874 },
  batticaloa: { name: 'Batticaloa', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 81.6924, lat: 7.7170 },
  nuwaraeliya: { name: 'Nuwara Eliya', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.7829, lat: 6.9497, aliases: ['little england'] },
  matara: { name: 'Matara', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.5550, lat: 5.9549 },
  dambulla: { name: 'Dambulla', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.6480, lat: 7.8742 },
  sigiriya: { name: 'Sigiriya', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.7597, lat: 7.9570 },
  ratnapura: { name: 'Ratnapura', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.4029, lat: 6.6828 },
  badulla: { name: 'Badulla', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 81.0550, lat: 6.9934 },
  kurunegala: { name: 'Kurunegala', country: 'Sri Lanka', countryCode: 'LKA', type: 'city', lng: 80.3644, lat: 7.4863 },

  // JAPAN
  japan: { name: 'Japan', country: 'Japan', countryCode: 'JPN', type: 'country', lng: 138.2529, lat: 36.2048, aliases: ['nippon', 'nihon'] },
  tokyo: { name: 'Tokyo', country: 'Japan', countryCode: 'JPN', type: 'capital', lng: 139.6917, lat: 35.6895, aliases: ['tyo', 'haneda', 'narita'] },
  osaka: { name: 'Osaka', country: 'Japan', countryCode: 'JPN', type: 'city', lng: 135.5023, lat: 34.6937, aliases: ['osa', 'kix'] },
  hokkaido: { name: 'Hokkaido', country: 'Japan', countryCode: 'JPN', type: 'province', lng: 142.805, lat: 43.37, aliases: ['hakkaido', 'hokkaidō', 'asahikawa', 'furano'] },
  sapporo: { name: 'Sapporo', country: 'Japan', countryCode: 'JPN', type: 'city', lng: 141.3545, lat: 43.0618 },
  hakodate: { name: 'Hakodate', country: 'Japan', countryCode: 'JPN', type: 'port', lng: 140.7288, lat: 41.7687, aliases: ['hokodate', 'hakodate port', 'hokkaido south'] },
  aomori: { name: 'Aomori', country: 'Japan', countryCode: 'JPN', type: 'port', lng: 140.7400, lat: 40.8244, aliases: ['aomori port', 'aomori city'] },
  akita: { name: 'Akita', country: 'Japan', countryCode: 'JPN', type: 'city', lng: 140.1030, lat: 39.7186, aliases: ['akita city', 'akita port'] },
  sendai: { name: 'Sendai', country: 'Japan', countryCode: 'JPN', type: 'city', lng: 140.8719, lat: 38.2682, aliases: ['miyagi'] },
  niigata: { name: 'Niigata', country: 'Japan', countryCode: 'JPN', type: 'port', lng: 139.0232, lat: 37.9026 },
  kobe: { name: 'Kobe', country: 'Japan', countryCode: 'JPN', type: 'port', lng: 135.1955, lat: 34.6901, aliases: ['hyogo'] },
  fukuoka: { name: 'Fukuoka', country: 'Japan', countryCode: 'JPN', type: 'city', lng: 130.4017, lat: 33.5904 },
  nagoya: { name: 'Nagoya', country: 'Japan', countryCode: 'JPN', type: 'city', lng: 136.9066, lat: 35.1815 },
  yokohama: { name: 'Yokohama', country: 'Japan', countryCode: 'JPN', type: 'port', lng: 139.6425, lat: 35.4437 },
  hiroshima: { name: 'Hiroshima', country: 'Japan', countryCode: 'JPN', type: 'city', lng: 132.4553, lat: 34.3853 },
  okinawa: { name: 'Okinawa', country: 'Japan', countryCode: 'JPN', type: 'province', lng: 127.6809, lat: 26.2124, aliases: ['naha'] },

  // CHINA & TAIWAN
  china: { name: 'China', country: 'China', countryCode: 'CHN', type: 'country', lng: 104.1954, lat: 35.8617, aliases: ['prc'] },
  beijing: { name: 'Beijing', country: 'China', countryCode: 'CHN', type: 'capital', lng: 116.4074, lat: 39.9042, aliases: ['pek', 'peking'] },
  shanghai: { name: 'Shanghai', country: 'China', countryCode: 'CHN', type: 'city', lng: 121.4737, lat: 31.2304, aliases: ['pvg', 'sha'] },
  guangzhou: { name: 'Guangzhou', country: 'China', countryCode: 'CHN', type: 'city', lng: 113.2644, lat: 23.1291, aliases: ['canton'] },
  shenzhen: { name: 'Shenzhen', country: 'China', countryCode: 'CHN', type: 'city', lng: 114.0579, lat: 22.5431 },
  hongkong: { name: 'Hong Kong', country: 'Hong Kong', countryCode: 'HKG', type: 'city', lng: 114.1694, lat: 22.3193, aliases: ['hkg'] },
  taipei: { name: 'Taipei', country: 'Taiwan', countryCode: 'TWN', type: 'capital', lng: 121.5654, lat: 25.0330, aliases: ['taiwan'] },

  // KOREA & SOUTHEAST ASIA
  seoul: { name: 'Seoul', country: 'South Korea', countryCode: 'KOR', type: 'capital', lng: 126.9780, lat: 37.5665, aliases: ['korea', 'south korea', 'icn'] },
  busan: { name: 'Busan', country: 'South Korea', countryCode: 'KOR', type: 'city', lng: 129.0756, lat: 35.1796 },
  singapore: { name: 'Singapore', country: 'Singapore', countryCode: 'SGP', type: 'capital', lng: 103.8198, lat: 1.3521, aliases: ['sin'] },
  bangkok: { name: 'Bangkok', country: 'Thailand', countryCode: 'THA', type: 'capital', lng: 100.5018, lat: 13.7563, aliases: ['thailand', 'bkk'] },
  phuket: { name: 'Phuket', country: 'Thailand', countryCode: 'THA', type: 'city', lng: 98.3923, lat: 7.8804 },
  chiangmai: { name: 'Chiang Mai', country: 'Thailand', countryCode: 'THA', type: 'city', lng: 98.9853, lat: 18.7883 },
  kualalumpur: { name: 'Kuala Lumpur', country: 'Malaysia', countryCode: 'MYS', type: 'capital', lng: 101.6869, lat: 3.1390, aliases: ['malaysia', 'kul', 'kl'] },
  penang: { name: 'Penang', country: 'Malaysia', countryCode: 'MYS', type: 'city', lng: 100.3327, lat: 5.4164 },
  jakarta: { name: 'Jakarta', country: 'Indonesia', countryCode: 'IDN', type: 'capital', lng: 106.8456, lat: -6.2088, aliases: ['indonesia', 'cgk'] },
  bali: { name: 'Bali', country: 'Indonesia', countryCode: 'IDN', type: 'province', lng: 115.1889, lat: -8.4095, aliases: ['denpasar', 'dps'] },
  manila: { name: 'Manila', country: 'Philippines', countryCode: 'PHL', type: 'capital', lng: 120.9842, lat: 14.5995, aliases: ['philippines', 'mnl'] },
  hanoi: { name: 'Hanoi', country: 'Vietnam', countryCode: 'VNM', type: 'capital', lng: 105.8342, lat: 21.0278, aliases: ['han'] },
  saigon: { name: 'Ho Chi Minh City', country: 'Vietnam', countryCode: 'VNM', type: 'city', lng: 106.6297, lat: 10.8231, aliases: ['vietnam', 'ho chi minh', 'sgn'] },
  danang: { name: 'Da Nang', country: 'Vietnam', countryCode: 'VNM', type: 'city', lng: 108.2022, lat: 16.0544 },

  // SOUTH ASIA
  pakistan: { name: 'Pakistan', country: 'Pakistan', countryCode: 'PAK', type: 'country', lng: 69.3451, lat: 30.3753, aliases: ['karachi', 'lahore', 'islamabad'] },
  karachi: { name: 'Karachi', country: 'Pakistan', countryCode: 'PAK', type: 'city', lng: 67.0011, lat: 24.8607 },
  lahore: { name: 'Lahore', country: 'Pakistan', countryCode: 'PAK', type: 'city', lng: 74.3587, lat: 31.5204 },
  islamabad: { name: 'Islamabad', country: 'Pakistan', countryCode: 'PAK', type: 'capital', lng: 73.0479, lat: 33.6844 },
  bangladesh: { name: 'Bangladesh', country: 'Bangladesh', countryCode: 'BGD', type: 'country', lng: 90.3563, lat: 23.6850, aliases: ['bd'] },
  dhaka: { name: 'Dhaka', country: 'Bangladesh', countryCode: 'BGD', type: 'capital', lng: 90.4125, lat: 23.8103 },
  chittagong: { name: 'Chittagong', country: 'Bangladesh', countryCode: 'BGD', type: 'city', lng: 91.7832, lat: 22.3569 },
  nepal: { name: 'Nepal', country: 'Nepal', countryCode: 'NPL', type: 'country', lng: 84.1240, lat: 28.3949, aliases: ['everest'] },
  kathmandu: { name: 'Kathmandu', country: 'Nepal', countryCode: 'NPL', type: 'capital', lng: 85.3240, lat: 27.7172, aliases: ['ktm'] },
  pokhara: { name: 'Pokhara', country: 'Nepal', countryCode: 'NPL', type: 'city', lng: 83.9856, lat: 28.2096 },
  maldives: { name: 'Maldives', country: 'Maldives', countryCode: 'MDV', type: 'country', lng: 73.2207, lat: 3.2028 },
  male: { name: 'Malé', country: 'Maldives', countryCode: 'MDV', type: 'capital', lng: 73.5093, lat: 4.1755, aliases: ['male'] },

  // NEW ZEALAND
  newzealand: { name: 'New Zealand', country: 'New Zealand', countryCode: 'NZL', type: 'country', lng: 174.8860, lat: -40.9006, aliases: ['nz', 'kiwi'] },
  auckland: { name: 'Auckland', country: 'New Zealand', countryCode: 'NZL', type: 'city', lng: 174.7633, lat: -36.8485, aliases: ['akl'] },
  wellington: { name: 'Wellington', country: 'New Zealand', countryCode: 'NZL', type: 'capital', lng: 174.7762, lat: -41.2865 },
  christchurch: { name: 'Christchurch', country: 'New Zealand', countryCode: 'NZL', type: 'city', lng: 172.6362, lat: -43.5321 },

  // MIDDLE EAST
  dubai: { name: 'Dubai', country: 'United Arab Emirates', countryCode: 'UAE', type: 'city', lng: 55.2708, lat: 25.2048, aliases: ['uae', 'dxb'] },
  abudhabi: { name: 'Abu Dhabi', country: 'United Arab Emirates', countryCode: 'UAE', type: 'capital', lng: 54.3773, lat: 24.4539 },
  doha: { name: 'Doha', country: 'Qatar', countryCode: 'QAT', type: 'capital', lng: 51.5310, lat: 25.2854, aliases: ['qatar'] },
  riyadh: { name: 'Riyadh', country: 'Saudi Arabia', countryCode: 'SAU', type: 'capital', lng: 46.6753, lat: 24.7136, aliases: ['saudi arabia', 'saudi'] },
  jeddah: { name: 'Jeddah', country: 'Saudi Arabia', countryCode: 'SAU', type: 'city', lng: 39.1925, lat: 21.4858 },
  muscat: { name: 'Muscat', country: 'Oman', countryCode: 'OMN', type: 'capital', lng: 58.5922, lat: 23.5880, aliases: ['oman'] },
  cairo: { name: 'Cairo', country: 'Egypt', countryCode: 'EGY', type: 'capital', lng: 31.2357, lat: 30.0444, aliases: ['egypt', 'cai'] },
  istanbul: { name: 'Istanbul', country: 'Turkey', countryCode: 'TUR', type: 'city', lng: 28.9784, lat: 41.0082, aliases: ['turkey', 'ist'] },
  ankara: { name: 'Ankara', country: 'Turkey', countryCode: 'TUR', type: 'capital', lng: 32.8597, lat: 39.9334 },
  telaviv: { name: 'Tel Aviv', country: 'Israel', countryCode: 'ISR', type: 'city', lng: 34.7818, lat: 32.0853, aliases: ['israel', 'tlv'] },

  // LATIN AMERICA
  brazil: { name: 'Brazil', country: 'Brazil', countryCode: 'BRA', type: 'country', lng: -51.9253, lat: -14.2350, aliases: ['brasil'] },
  saopaulo: { name: 'São Paulo', country: 'Brazil', countryCode: 'BRA', type: 'city', lng: -46.6333, lat: -23.5505, aliases: ['sao paulo', 'gru'] },
  riodejaneiro: { name: 'Rio de Janeiro', country: 'Brazil', countryCode: 'BRA', type: 'city', lng: -43.1729, lat: -22.9068, aliases: ['rio'] },
  mexico: { name: 'Mexico', country: 'Mexico', countryCode: 'MEX', type: 'country', lng: -102.5528, lat: 23.6345, aliases: ['mex'] },
  mexicocity: { name: 'Mexico City', country: 'Mexico', countryCode: 'MEX', type: 'capital', lng: -99.1332, lat: 19.4326, aliases: ['cdmx'] },
  cancun: { name: 'Cancún', country: 'Mexico', countryCode: 'MEX', type: 'city', lng: -86.8515, lat: 21.1619, aliases: ['cancun'] },
  argentina: { name: 'Argentina', country: 'Argentina', countryCode: 'ARG', type: 'country', lng: -63.6167, lat: -38.4161 },
  buenosaires: { name: 'Buenos Aires', country: 'Argentina', countryCode: 'ARG', type: 'capital', lng: -58.3816, lat: -34.6037, aliases: ['bue'] },
  colombia: { name: 'Colombia', country: 'Colombia', countryCode: 'COL', type: 'country', lng: -74.2973, lat: 4.5709 },
  bogota: { name: 'Bogotá', country: 'Colombia', countryCode: 'COL', type: 'capital', lng: -74.0721, lat: 4.7110, aliases: ['bogota'] },
  chile: { name: 'Chile', country: 'Chile', countryCode: 'CHL', type: 'country', lng: -71.5430, lat: -35.6751 },
  santiago: { name: 'Santiago', country: 'Chile', countryCode: 'CHL', type: 'capital', lng: -70.6693, lat: -33.4489 },
  peru: { name: 'Peru', country: 'Peru', countryCode: 'PER', type: 'country', lng: -75.0152, lat: -9.1899 },
  lima: { name: 'Lima', country: 'Peru', countryCode: 'PER', type: 'capital', lng: -77.0428, lat: -12.0464 },
  ecuador: { name: 'Ecuador', country: 'Ecuador', countryCode: 'ECU', type: 'country', lng: -78.1834, lat: -1.8312 },
  quito: { name: 'Quito', country: 'Ecuador', countryCode: 'ECU', type: 'capital', lng: -78.4678, lat: -0.1807 },
  costarica: { name: 'Costa Rica', country: 'Costa Rica', countryCode: 'CRI', type: 'country', lng: -83.7534, lat: 9.7489 },
  panama: { name: 'Panama', country: 'Panama', countryCode: 'PAN', type: 'country', lng: -80.7821, lat: 8.5379 },
  cuba: { name: 'Cuba', country: 'Cuba', countryCode: 'CUB', type: 'country', lng: -77.7812, lat: 21.5218 },
  havana: { name: 'Havana', country: 'Cuba', countryCode: 'CUB', type: 'capital', lng: -82.3666, lat: 23.1136 },

  // AFRICA
  southafrica: { name: 'South Africa', country: 'South Africa', countryCode: 'ZAF', type: 'country', lng: 22.9375, lat: -30.5595 },
  johannesburg: { name: 'Johannesburg', country: 'South Africa', countryCode: 'ZAF', type: 'city', lng: 28.0473, lat: -26.2041, aliases: ['jnb'] },
  capetown: { name: 'Cape Town', country: 'South Africa', countryCode: 'ZAF', type: 'city', lng: 18.4241, lat: -33.9249, aliases: ['cpt'] },
  nairobi: { name: 'Nairobi', country: 'Kenya', countryCode: 'KEN', type: 'capital', lng: 36.8219, lat: -1.2921, aliases: ['kenya'] },
  lagos: { name: 'Lagos', country: 'Nigeria', countryCode: 'NGA', type: 'city', lng: 3.3792, lat: 6.5244, aliases: ['nigeria'] },
  casablanca: { name: 'Casablanca', country: 'Morocco', countryCode: 'MAR', type: 'city', lng: -7.5898, lat: 33.5731, aliases: ['morocco'] },
  ghana: { name: 'Ghana', country: 'Ghana', countryCode: 'GHA', type: 'country', lng: -1.0232, lat: 7.9465, aliases: ['accra'] },
  ethiopia: { name: 'Ethiopia', country: 'Ethiopia', countryCode: 'ETH', type: 'country', lng: 40.4897, lat: 9.1450, aliases: ['addis ababa'] },
  tanzania: { name: 'Tanzania', country: 'Tanzania', countryCode: 'TZA', type: 'country', lng: 34.8888, lat: -6.3690, aliases: ['zanzibar', 'dar es salaam'] },

  // NORDIC & EASTERN EUROPE
  finland: { name: 'Finland', country: 'Finland', countryCode: 'FIN', type: 'country', lng: 25.7482, lat: 61.9241, aliases: ['helsinki'] },
  ukraine: { name: 'Ukraine', country: 'Ukraine', countryCode: 'UKR', type: 'country', lng: 31.1656, lat: 48.3794, aliases: ['kyiv'] },
  czechia: { name: 'Czechia', country: 'Czechia', countryCode: 'CZE', type: 'country', lng: 15.4730, lat: 49.8175, aliases: ['czech republic', 'prague'] },
  hungary: { name: 'Hungary', country: 'Hungary', countryCode: 'HUN', type: 'country', lng: 19.5033, lat: 47.1625, aliases: ['budapest'] },
  romania: { name: 'Romania', country: 'Romania', countryCode: 'ROU', type: 'country', lng: 24.9668, lat: 45.9432, aliases: ['bucharest'] },
  croatia: { name: 'Croatia', country: 'Croatia', countryCode: 'HRV', type: 'country', lng: 15.2000, lat: 45.1000, aliases: ['zagreb', 'dubrovnik'] },
};

// Unified global dictionary
export const UNIFIED_GEO_INDEX: Record<string, GeographicEntry> = {
  ...INDIA_STATES_AND_CITIES,
  ...US_STATES_AND_CITIES,
  ...CANADA_PROVINCES_AND_CITIES,
  ...AUSTRALIA_STATES_AND_CITIES,
  ...UK_AND_EUROPE_PLACES,
  ...GLOBAL_METROS_AND_COUNTRIES,
  usa: { name: 'United States', country: 'United States', countryCode: 'USA', type: 'country', lng: -95.7129, lat: 37.0902, aliases: ['us', 'united states', 'america', 'united states of america'] },
  india: { name: 'India', country: 'India', countryCode: 'IND', type: 'country', lng: 78.9629, lat: 20.5937, aliases: ['bharat', 'ind', 'hindustan'] },
};

// Index mapping for fast resolution
const ALIAS_INDEX: Map<string, GeographicEntry> = new Map();

const indexEntry = (key: string, item: GeographicEntry) => {
  const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normKey) {
    ALIAS_INDEX.set(normKey, item);
  }
};

for (const [key, item] of Object.entries(UNIFIED_GEO_INDEX)) {
  indexEntry(key, item);
  indexEntry(item.name, item);
  if (item.aliases) {
    for (const a of item.aliases) {
      indexEntry(a, item);
    }
  }
}

// Index all World Subdivisions from worldSubdivisions.ts (preserving existing specific city entries)
for (const sub of WORLD_SUBDIVISIONS) {
  const entry: GeographicEntry = {
    name: sub.name,
    country: sub.country,
    countryCode: sub.countryCode,
    type: sub.type as any,
    lng: sub.lng,
    lat: sub.lat,
    aliases: sub.aliases,
  };
  const normName = sub.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!ALIAS_INDEX.has(normName)) {
    indexEntry(sub.name, entry);
  }
  const normCode = sub.code.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!ALIAS_INDEX.has(normCode)) {
    indexEntry(sub.code, entry);
  }
  if (sub.aliases) {
    for (const a of sub.aliases) {
      const normA = a.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!ALIAS_INDEX.has(normA)) {
        indexEntry(a, entry);
      }
    }
  }
}

// Index all 768+ Natural Earth 10m Subdivisions from worldSubdivisionsGeo.json
if (worldSubdivisionsGeoRaw && typeof worldSubdivisionsGeoRaw === 'object') {
  for (const [key, feat] of Object.entries(worldSubdivisionsGeoRaw as Record<string, any>)) {
    if (!feat?.properties?.name || !Array.isArray(feat.properties.center)) continue;
    const [lng, lat] = feat.properties.center;
    const subEntry: GeographicEntry = {
      name: feat.properties.name,
      country: feat.properties.admin || '',
      countryCode: feat.properties.iso_a3 || 'LOC',
      type: 'state',
      lng,
      lat,
      aliases: feat.properties.aliases || [],
    };
    const normName = feat.properties.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!ALIAS_INDEX.has(normName)) {
      indexEntry(feat.properties.name, subEntry);
    }
    if (!ALIAS_INDEX.has(key)) {
      indexEntry(key, subEntry);
    }
    if (Array.isArray(feat.properties.aliases)) {
      for (const a of feat.properties.aliases) {
        const normA = String(a || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normA.length >= 3 && !ALIAS_INDEX.has(normA)) {
          indexEntry(a, subEntry);
        }
      }
    }
  }
}

// Index all 200+ sovereign countries from countryGeometry dataset
if (WORLD_COUNTRIES && Array.isArray(WORLD_COUNTRIES.features)) {
  for (const feat of WORLD_COUNTRIES.features) {
    if (feat.properties && feat.properties.name) {
      const pt = getValidLandPoint(feat);
      const countryEntry: GeographicEntry = {
        name: feat.properties.name,
        country: feat.properties.name,
        countryCode: feat.properties.iso_a3 || feat.properties.iso_a2 || 'LOC',
        type: 'country',
        lng: pt[0],
        lat: pt[1],
        aliases: [feat.properties.admin, feat.properties.formal_en, feat.properties.iso_a2, feat.properties.iso_a3].filter(Boolean),
      };
      indexEntry(feat.properties.name, countryEntry);
      if (feat.properties.iso_a3) indexEntry(feat.properties.iso_a3, countryEntry);
      if (feat.properties.iso_a2) indexEntry(feat.properties.iso_a2, countryEntry);
    }
  }
}

/**
 * Strips common prepositions, filler verbs, and noise words from location queries
 * while safely preserving all multi-letter place names and "State of Country" qualifiers.
 */
export const cleanLocationQuery = (text: string): string => {
  return (text || '')
    .trim()
    .toLowerCase()
    .replace(/^(?:(?:create|generate|make|show|build|animate|play)?\s*(?:a\s+|an\s+|the\s+)?(?:travel\s+map\s+animation|map\s+animation|map\s+journey|map\s+route|travel\s+animation|map|animation|flight\s+route|route\s*\d*|journey|travel|path\s*\d*)\s*(?:of|for|from|to|with|:)?\s*)+/gi, '')
    .replace(/\b(?:by|using|via|on|in|with)\s+(?:a\s+|an\s+|the\s+|multiple\s+)?[a-z0-9\s-]{1,24}?(?:bike|bicycle|motorcycle|scooter|car|jeep|suv|plane|jet|flight|helicopter|drone|boat|ship|yacht|ferry|train|bus|truck)\b/gi, '')
    .replace(/\b(?:make\s+it\s+go|make\s+it|go|head|travel|ride|fly|drive|walk|run|swim|sail|move|moving|head\s+to|travel\s+to|starting\s+from|starting\s+in|ending\s+in|ending\s+at)\b/gi, '')
    .replace(/\b(?:the\s+country\s+of|the\s+state\s+of|the\s+province\s+of|the\s+city\s+of|state\s+of|province\s+of|city\s+of|country\s+of|prefecture\s+of|region\s+of)\b/gi, '')
    .replace(/\b(?:one\s+state|another\s+state|one\s+country|another\s+country|state|province|prefecture|country|nation)\s+(?:named|called)\s+/gi, '')
    .replace(/\b(?:with\s+(?:no|without)\s+(?:route|path|line|highlight|highlights)|no\s+route|without\s+route|only\s+a\s+[a-z]+|no\s+highlight|without\s+highlight)\b/gi, '')
    .replace(/\b(?:the\s+|a\s+|an\s+)/gi, '')
    .replace(/[^a-z0-9\s,-]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Resolves any place query (country, state, province, city, port) to accurate [lng, lat].
 * Automatically handles synonyms, abbreviations, "State of Country" phrases, and vehicle-specific harbor offsets.
 */
export const tryResolveGeographicPlace = (
  rawQuery = '',
  vehicle = 'car',
  contextHint = ''
): { name: string; code: string; lng: number; lat: number } | null => {
  if (!rawQuery || typeof rawQuery !== 'string') return null;
  const rawClean = rawQuery.trim().toLowerCase();
  const cleaned = cleanLocationQuery(rawClean);
  const normalizedKey = cleaned.replace(/[^a-z0-9]/g, '');
  const rawNormalized = rawClean.replace(/[^a-z0-9]/g, '');

  if (!normalizedKey && !rawNormalized) return null;

  // 0. Handle "State of/in/from Country" or "State, Country" FIRST so "Texas of USA" resolves to Texas (not USA)
  const compoundMatch = rawClean.match(/^(.+?)\s*(?:,|\bof\b|\bin\b|\bfrom\b|\binside\b)\s*(.+)$/i);
  if (compoundMatch) {
    const leftRaw = compoundMatch[1].replace(/\b(?:the\s+)?(?:state|province|prefecture|city|region|territory)\b/gi, '').trim();
    const rightRaw = compoundMatch[2].replace(/\b(?:the\s+)?(?:country|nation|state|province|republic|kingdom)\b/gi, '').trim();
    const leftKey = cleanLocationQuery(leftRaw).replace(/[^a-z0-9]/g, '');
    const rightKey = cleanLocationQuery(rightRaw).replace(/[^a-z0-9]/g, '');
    if (leftKey) {
      const leftFound = ALIAS_INDEX.get(leftKey);
      if (leftFound) {
        return {
          name: leftFound.name,
          code: (leftFound.countryCode || leftFound.name.slice(0, 3)).toUpperCase(),
          lng: leftFound.lng,
          lat: leftFound.lat,
        };
      }
    }
    if (rightKey && !leftKey) {
      const rightFound = ALIAS_INDEX.get(rightKey);
      if (rightFound) {
        return {
          name: rightFound.name,
          code: (rightFound.countryCode || rightFound.name.slice(0, 3)).toUpperCase(),
          lng: rightFound.lng,
          lat: rightFound.lat,
        };
      }
    }
  }

  // 1. Direct index or alias match
  const found = ALIAS_INDEX.get(normalizedKey) || ALIAS_INDEX.get(rawNormalized);
  if (found) {
    if (vehicle === 'ship') {
      if (normalizedKey.includes('mumbai')) return { name: 'Mumbai Harbor', code: 'BOM', lng: 72.82, lat: 18.92 };
      if (normalizedKey.includes('kochi') || normalizedKey.includes('kerala')) return { name: 'Kochi Port, Kerala', code: 'COK', lng: 76.24, lat: 9.96 };
      if (normalizedKey.includes('chennai') || normalizedKey.includes('tamilnadu')) return { name: 'Chennai Port', code: 'MAA', lng: 80.29, lat: 13.08 };
      if (normalizedKey.includes('tokyo') || normalizedKey.includes('japan')) return { name: 'Tokyo Bay Port', code: 'TYO', lng: 139.75, lat: 35.25 };
      if (normalizedKey.includes('canada') || normalizedKey.includes('vancouver')) return { name: 'Vancouver Waters', code: 'YVR', lng: -123.15, lat: 49.30 };
      if (normalizedKey.includes('hambantota') || normalizedKey.includes('srilanka')) return { name: 'Hambantota Port', code: 'HBT', lng: 81.12, lat: 6.12 };
      if (normalizedKey.includes('trincomalee')) return { name: 'Trincomalee Harbor', code: 'TRR', lng: 81.23, lat: 8.58 };
    }
    return {
      name: found.name,
      code: (found.countryCode || found.name.slice(0, 3)).toUpperCase(),
      lng: found.lng,
      lat: found.lat,
    };
  }

  // 2. Handle comma-separated or "in" phrases: e.g. "Colombo, Sri Lanka", "Kandy in Sri Lanka", "Austin, Texas", "Munich, Germany"
  const parts = cleaned.split(/,|\bin\b|\bof\b/).map(s => s.trim().replace(/[^a-z0-9]/g, '')).filter(Boolean);
  if (parts.length >= 2) {
    for (const part of parts) {
      const subFound = ALIAS_INDEX.get(part);
      if (subFound) {
        return {
          name: subFound.name,
          code: (subFound.countryCode || subFound.name.slice(0, 3)).toUpperCase(),
          lng: subFound.lng,
          lat: subFound.lat,
        };
      }
    }
  }

  // 3. Global Country polygon fallback (all ~200 sovereign nations worldwide)
  const country = findCountry(cleaned) || findCountry(rawClean);
  if (country) {
    const pt = getValidLandPoint(country);
    return {
      name: country.properties.name,
      code: (country.properties.iso_a3 || country.properties.name.slice(0, 3)).toUpperCase(),
      lng: pt[0],
      lat: pt[1],
    };
  }

  // 4. Token-level exact match in alias index (e.g. multi-word places like "New York City", "Sri Lanka Colombo")
  const tokens = cleaned.split(/[\s,-]+/).filter(t => t.length >= 3);
  for (const token of tokens) {
    const tokenNorm = token.replace(/[^a-z0-9]/g, '');
    const entry = ALIAS_INDEX.get(tokenNorm);
    if (entry) {
      return {
        name: entry.name,
        code: (entry.countryCode || entry.name.slice(0, 3)).toUpperCase(),
        lng: entry.lng,
        lat: entry.lat,
      };
    }
  }

  // 5. Prefix & Substring match in alias index
  if (normalizedKey.length >= 4) {
    for (const [k, entry] of ALIAS_INDEX.entries()) {
      if (k.startsWith(normalizedKey) || (k.length >= 5 && normalizedKey.startsWith(k)) || (k.length >= 6 && normalizedKey.includes(k))) {
        return {
          name: entry.name,
          code: (entry.countryCode || entry.name.slice(0, 3)).toUpperCase(),
          lng: entry.lng,
          lat: entry.lat,
        };
      }
    }
  }

  // 6. Fuzzy Levenshtein typo fallback in alias index (e.g. "shrilanka", "maharastra", "calfornia", "bengaloru")
  if (normalizedKey.length >= 5) {
    const maxDist = normalizedKey.length >= 8 ? 2 : 1;
    let bestEntry: GeographicEntry | null = null;
    let bestDist = maxDist + 1;
    for (const [k, entry] of ALIAS_INDEX.entries()) {
      if (k.length < 4 || k[0] !== normalizedKey[0] || Math.abs(k.length - normalizedKey.length) > maxDist) continue;
      const m = normalizedKey.length;
      const n = k.length;
      const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = normalizedKey[i - 1] === k[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
      }
      const d = dp[m][n];
      if (d < bestDist) {
        bestDist = d;
        bestEntry = entry;
      }
    }
    if (bestEntry) {
      return {
        name: bestEntry.name,
        code: (bestEntry.countryCode || bestEntry.name.slice(0, 3)).toUpperCase(),
        lng: bestEntry.lng,
        lat: bestEntry.lat,
      };
    }
  }

  return null;
};
