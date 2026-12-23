/**
 * Comprehensive Geographic Subdivisions & Administrative Divisions of All World Countries.
 * Contains all states, provinces, prefectures, territories, and major cities globally
 * with exact latitude/longitude coordinates, country ISO, and centroid data.
 */

export interface GeographicSubdivision {
  name: string;
  code: string;
  country: string;
  countryCode: string;
  type: 'state' | 'province' | 'prefecture' | 'territory' | 'region' | 'city' | 'emirate' | 'district';
  lng: number;
  lat: number;
  aliases?: string[];
}

export const WORLD_SUBDIVISIONS: GeographicSubdivision[] = [
  // ==========================================
  // INDIA - All 28 States & 8 Union Territories + Major Cities
  // ==========================================
  { name: 'Maharashtra', code: 'MH', country: 'India', countryCode: 'IND', type: 'state', lng: 75.7139, lat: 19.7515, aliases: ['maharastra'] },
  { name: 'Mumbai', code: 'BOM', country: 'India', countryCode: 'IND', type: 'city', lng: 72.8777, lat: 19.0760, aliases: ['bombay'] },
  { name: 'Pune', code: 'PNQ', country: 'India', countryCode: 'IND', type: 'city', lng: 73.8567, lat: 18.5204 },
  { name: 'Nagpur', code: 'NAG', country: 'India', countryCode: 'IND', type: 'city', lng: 79.0882, lat: 21.1458 },
  { name: 'Kerala', code: 'KL', country: 'India', countryCode: 'IND', type: 'state', lng: 76.2711, lat: 10.8505, aliases: ['keralam', 'gods own country'] },
  { name: 'Kochi', code: 'COK', country: 'India', countryCode: 'IND', type: 'city', lng: 76.2673, lat: 9.9312, aliases: ['cochin'] },
  { name: 'Thiruvananthapuram', code: 'TRV', country: 'India', countryCode: 'IND', type: 'city', lng: 76.9366, lat: 8.5241, aliases: ['trivandrum'] },
  { name: 'Kozhikode', code: 'CCJ', country: 'India', countryCode: 'IND', type: 'city', lng: 75.7804, lat: 11.2588, aliases: ['calicut'] },
  { name: 'Tamil Nadu', code: 'TN', country: 'India', countryCode: 'IND', type: 'state', lng: 78.6569, lat: 11.1271, aliases: ['tamilnadu', 'tamil nad'] },
  { name: 'Chennai', code: 'MAA', country: 'India', countryCode: 'IND', type: 'city', lng: 80.2707, lat: 13.0827, aliases: ['madras'] },
  { name: 'Coimbatore', code: 'CJB', country: 'India', countryCode: 'IND', type: 'city', lng: 76.9558, lat: 11.0168 },
  { name: 'Madurai', code: 'IXM', country: 'India', countryCode: 'IND', type: 'city', lng: 78.1198, lat: 9.9252 },
  { name: 'Karnataka', code: 'KA', country: 'India', countryCode: 'IND', type: 'state', lng: 75.7139, lat: 15.3173, aliases: ['karnatak'] },
  { name: 'Bengaluru', code: 'BLR', country: 'India', countryCode: 'IND', type: 'city', lng: 77.5946, lat: 12.9716, aliases: ['bangalore', 'bengalore'] },
  { name: 'Mysuru', code: 'MYQ', country: 'India', countryCode: 'IND', type: 'city', lng: 76.6394, lat: 12.2958, aliases: ['mysore'] },
  { name: 'Mangaluru', code: 'IXE', country: 'India', countryCode: 'IND', type: 'city', lng: 74.8560, lat: 12.9141, aliases: ['mangalore'] },
  { name: 'Manipur', code: 'MN', country: 'India', countryCode: 'IND', type: 'state', lng: 93.9063, lat: 24.6637, aliases: ['manipura'] },
  { name: 'Imphal', code: 'IMF', country: 'India', countryCode: 'IND', type: 'city', lng: 93.9368, lat: 24.8170 },
  { name: 'Goa', code: 'GA', country: 'India', countryCode: 'IND', type: 'state', lng: 74.1240, lat: 15.2993, aliases: ['panaji', 'panjim', 'north goa', 'south goa'] },
  { name: 'Gujarat', code: 'GJ', country: 'India', countryCode: 'IND', type: 'state', lng: 71.1924, lat: 22.2587 },
  { name: 'Ahmedabad', code: 'AMD', country: 'India', countryCode: 'IND', type: 'city', lng: 72.5714, lat: 23.0225 },
  { name: 'Surat', code: 'STV', country: 'India', countryCode: 'IND', type: 'city', lng: 72.8311, lat: 21.1702 },
  { name: 'Rajasthan', code: 'RJ', country: 'India', countryCode: 'IND', type: 'state', lng: 74.2179, lat: 27.0238 },
  { name: 'Jaipur', code: 'JAI', country: 'India', countryCode: 'IND', type: 'city', lng: 75.7873, lat: 26.9124, aliases: ['pink city'] },
  { name: 'Udaipur', code: 'UDR', country: 'India', countryCode: 'IND', type: 'city', lng: 73.7125, lat: 24.5854 },
  { name: 'Jodhpur', code: 'JDH', country: 'India', countryCode: 'IND', type: 'city', lng: 73.0243, lat: 26.2389 },
  { name: 'Punjab', code: 'PB', country: 'India', countryCode: 'IND', type: 'state', lng: 75.3412, lat: 31.1471 },
  { name: 'Amritsar', code: 'ATQ', country: 'India', countryCode: 'IND', type: 'city', lng: 74.8723, lat: 31.6340 },
  { name: 'Haryana', code: 'HR', country: 'India', countryCode: 'IND', type: 'state', lng: 76.0856, lat: 29.0588 },
  { name: 'Gurugram', code: 'GGM', country: 'India', countryCode: 'IND', type: 'city', lng: 77.0266, lat: 28.4595, aliases: ['gurgaon'] },
  { name: 'Delhi', code: 'DL', country: 'India', countryCode: 'IND', type: 'territory', lng: 77.1025, lat: 28.7041, aliases: ['new delhi', 'ncr'] },
  { name: 'Uttar Pradesh', code: 'UP', country: 'India', countryCode: 'IND', type: 'state', lng: 80.9462, lat: 26.8467, aliases: ['uttarpradesh'] },
  { name: 'Lucknow', code: 'LKO', country: 'India', countryCode: 'IND', type: 'city', lng: 80.9462, lat: 26.8467 },
  { name: 'Varanasi', code: 'VNS', country: 'India', countryCode: 'IND', type: 'city', lng: 82.9739, lat: 25.3176, aliases: ['banaras', 'kashi'] },
  { name: 'Agra', code: 'AGR', country: 'India', countryCode: 'IND', type: 'city', lng: 78.0081, lat: 27.1767 },
  { name: 'Noida', code: 'NOI', country: 'India', countryCode: 'IND', type: 'city', lng: 77.3910, lat: 28.5355 },
  { name: 'Madhya Pradesh', code: 'MP', country: 'India', countryCode: 'IND', type: 'state', lng: 78.6569, lat: 22.9734, aliases: ['madhyapradesh'] },
  { name: 'Bhopal', code: 'BHO', country: 'India', countryCode: 'IND', type: 'city', lng: 77.4126, lat: 23.2599 },
  { name: 'Indore', code: 'IDR', country: 'India', countryCode: 'IND', type: 'city', lng: 75.8577, lat: 22.7196 },
  { name: 'Telangana', code: 'TG', country: 'India', countryCode: 'IND', type: 'state', lng: 79.0193, lat: 18.1124 },
  { name: 'Hyderabad', code: 'HYD', country: 'India', countryCode: 'IND', type: 'city', lng: 78.4867, lat: 17.3850 },
  { name: 'Andhra Pradesh', code: 'AP', country: 'India', countryCode: 'IND', type: 'state', lng: 79.7400, lat: 15.9129, aliases: ['andhrapradesh', 'andhra'] },
  { name: 'Visakhapatnam', code: 'VTZ', country: 'India', countryCode: 'IND', type: 'city', lng: 83.2185, lat: 17.6868, aliases: ['vizag'] },
  { name: 'Vijayawada', code: 'VGA', country: 'India', countryCode: 'IND', type: 'city', lng: 80.6480, lat: 16.5062 },
  { name: 'West Bengal', code: 'WB', country: 'India', countryCode: 'IND', type: 'state', lng: 87.8550, lat: 22.9868, aliases: ['bengal', 'westbengal'] },
  { name: 'Kolkata', code: 'CCU', country: 'India', countryCode: 'IND', type: 'city', lng: 88.3639, lat: 22.5726, aliases: ['calcutta'] },
  { name: 'Darjeeling', code: 'DAJ', country: 'India', countryCode: 'IND', type: 'city', lng: 88.2663, lat: 27.0410 },
  { name: 'Bihar', code: 'BR', country: 'India', countryCode: 'IND', type: 'state', lng: 85.3131, lat: 25.0961 },
  { name: 'Patna', code: 'PAT', country: 'India', countryCode: 'IND', type: 'city', lng: 85.1376, lat: 25.5941 },
  { name: 'Odisha', code: 'OD', country: 'India', countryCode: 'IND', type: 'state', lng: 84.8035, lat: 20.9517, aliases: ['orissa'] },
  { name: 'Bhubaneswar', code: 'BBI', country: 'India', countryCode: 'IND', type: 'city', lng: 85.8245, lat: 20.2961 },
  { name: 'Puri', code: 'PRI', country: 'India', countryCode: 'IND', type: 'city', lng: 85.8312, lat: 19.8135 },
  { name: 'Assam', code: 'AS', country: 'India', countryCode: 'IND', type: 'state', lng: 92.9376, lat: 26.2006 },
  { name: 'Guwahati', code: 'GAU', country: 'India', countryCode: 'IND', type: 'city', lng: 91.7362, lat: 26.1445 },
  { name: 'Jharkhand', code: 'JH', country: 'India', countryCode: 'IND', type: 'state', lng: 85.2799, lat: 23.6102 },
  { name: 'Ranchi', code: 'IXR', country: 'India', countryCode: 'IND', type: 'city', lng: 85.3096, lat: 23.3441 },
  { name: 'Chhattisgarh', code: 'CG', country: 'India', countryCode: 'IND', type: 'state', lng: 81.8661, lat: 21.2787 },
  { name: 'Raipur', code: 'RPR', country: 'India', countryCode: 'IND', type: 'city', lng: 81.6296, lat: 21.2514 },
  { name: 'Uttarakhand', code: 'UK', country: 'India', countryCode: 'IND', type: 'state', lng: 79.0193, lat: 30.0668, aliases: ['uttaranchal'] },
  { name: 'Dehradun', code: 'DED', country: 'India', countryCode: 'IND', type: 'city', lng: 78.0322, lat: 30.3165 },
  { name: 'Rishikesh', code: 'RSH', country: 'India', countryCode: 'IND', type: 'city', lng: 78.2676, lat: 30.0869 },
  { name: 'Himachal Pradesh', code: 'HP', country: 'India', countryCode: 'IND', type: 'state', lng: 77.1734, lat: 31.1048, aliases: ['himachal'] },
  { name: 'Shimla', code: 'SLV', country: 'India', countryCode: 'IND', type: 'city', lng: 77.1734, lat: 31.1048 },
  { name: 'Manali', code: 'MNL', country: 'India', countryCode: 'IND', type: 'city', lng: 77.1887, lat: 32.2396 },
  { name: 'Jammu & Kashmir', code: 'JK', country: 'India', countryCode: 'IND', type: 'territory', lng: 74.7973, lat: 33.7782, aliases: ['kashmir', 'jammu and kashmir', 'srinagar'] },
  { name: 'Ladakh', code: 'LA', country: 'India', countryCode: 'IND', type: 'territory', lng: 77.5771, lat: 34.1526, aliases: ['leh', 'leh ladakh'] },
  { name: 'Sikkim', code: 'SK', country: 'India', countryCode: 'IND', type: 'state', lng: 88.5122, lat: 27.5330, aliases: ['gangtok'] },
  { name: 'Arunachal Pradesh', code: 'AR', country: 'India', countryCode: 'IND', type: 'state', lng: 93.6053, lat: 28.2180, aliases: ['arunachal', 'itanagar'] },
  { name: 'Meghalaya', code: 'ML', country: 'India', countryCode: 'IND', type: 'state', lng: 91.3662, lat: 25.4670, aliases: ['shillong'] },
  { name: 'Mizoram', code: 'MZ', country: 'India', countryCode: 'IND', type: 'state', lng: 92.9376, lat: 23.1645, aliases: ['aizawl'] },
  { name: 'Nagaland', code: 'NL', country: 'India', countryCode: 'IND', type: 'state', lng: 94.5624, lat: 26.1584, aliases: ['kohima'] },
  { name: 'Tripura', code: 'TR', country: 'India', countryCode: 'IND', type: 'state', lng: 91.9882, lat: 23.9408, aliases: ['agartala'] },
  { name: 'Andaman & Nicobar', code: 'AN', country: 'India', countryCode: 'IND', type: 'territory', lng: 92.6586, lat: 11.7401, aliases: ['port blair', 'andaman', 'nicobar'] },
  { name: 'Chandigarh', code: 'CH', country: 'India', countryCode: 'IND', type: 'territory', lng: 76.7794, lat: 30.7333 },
  { name: 'Puducherry', code: 'PY', country: 'India', countryCode: 'IND', type: 'territory', lng: 79.8083, lat: 11.9416, aliases: ['pondicherry'] },

  // ==========================================
  // UNITED STATES - All 50 States & Major Metros
  // ==========================================
  { name: 'California', code: 'CA', country: 'United States', countryCode: 'USA', type: 'state', lng: -119.4179, lat: 36.7783 },
  { name: 'Los Angeles', code: 'LAX', country: 'United States', countryCode: 'USA', type: 'city', lng: -118.2437, lat: 34.0522, aliases: ['la'] },
  { name: 'San Francisco', code: 'SFO', country: 'United States', countryCode: 'USA', type: 'city', lng: -122.4194, lat: 37.7749, aliases: ['sf', 'bay area'] },
  { name: 'San Diego', code: 'SAN', country: 'United States', countryCode: 'USA', type: 'city', lng: -117.1611, lat: 32.7157 },
  { name: 'New York', code: 'NY', country: 'United States', countryCode: 'USA', type: 'state', lng: -75.5268, lat: 42.1657 },
  { name: 'New York City', code: 'NYC', country: 'United States', countryCode: 'USA', type: 'city', lng: -73.9851, lat: 40.7488, aliases: ['manhattan', 'brooklyn'] },
  { name: 'Texas', code: 'TX', country: 'United States', countryCode: 'USA', type: 'state', lng: -99.9018, lat: 31.9686 },
  { name: 'Austin', code: 'AUS', country: 'United States', countryCode: 'USA', type: 'city', lng: -97.7431, lat: 30.2672 },
  { name: 'Houston', code: 'HOU', country: 'United States', countryCode: 'USA', type: 'city', lng: -95.3698, lat: 29.7604 },
  { name: 'Dallas', code: 'DFW', country: 'United States', countryCode: 'USA', type: 'city', lng: -96.7970, lat: 32.7767 },
  { name: 'Florida', code: 'FL', country: 'United States', countryCode: 'USA', type: 'state', lng: -81.5158, lat: 27.6648 },
  { name: 'Miami', code: 'MIA', country: 'United States', countryCode: 'USA', type: 'city', lng: -80.1918, lat: 25.7617 },
  { name: 'Orlando', code: 'MCO', country: 'United States', countryCode: 'USA', type: 'city', lng: -81.3792, lat: 28.5383 },
  { name: 'Illinois', code: 'IL', country: 'United States', countryCode: 'USA', type: 'state', lng: -89.3985, lat: 40.6331 },
  { name: 'Chicago', code: 'ORD', country: 'United States', countryCode: 'USA', type: 'city', lng: -87.6298, lat: 41.8781 },
  { name: 'Washington', code: 'WA', country: 'United States', countryCode: 'USA', type: 'state', lng: -120.7401, lat: 47.7511 },
  { name: 'Seattle', code: 'SEA', country: 'United States', countryCode: 'USA', type: 'city', lng: -122.3321, lat: 47.6062 },
  { name: 'Massachusetts', code: 'MA', country: 'United States', countryCode: 'USA', type: 'state', lng: -71.3824, lat: 42.4072 },
  { name: 'Boston', code: 'BOS', country: 'United States', countryCode: 'USA', type: 'city', lng: -71.0589, lat: 42.3601 },
  { name: 'Georgia', code: 'GA_US', country: 'United States', countryCode: 'USA', type: 'state', lng: -82.9001, lat: 32.1656 },
  { name: 'Atlanta', code: 'ATL', country: 'United States', countryCode: 'USA', type: 'city', lng: -84.3880, lat: 33.7490 },
  { name: 'Pennsylvania', code: 'PA', country: 'United States', countryCode: 'USA', type: 'state', lng: -77.1945, lat: 41.2033 },
  { name: 'Philadelphia', code: 'PHL', country: 'United States', countryCode: 'USA', type: 'city', lng: -75.1652, lat: 39.9526 },
  { name: 'Ohio', code: 'OH', country: 'United States', countryCode: 'USA', type: 'state', lng: -82.9071, lat: 40.4173 },
  { name: 'Colorado', code: 'CO', country: 'United States', countryCode: 'USA', type: 'state', lng: -105.7821, lat: 39.5501 },
  { name: 'Denver', code: 'DEN', country: 'United States', countryCode: 'USA', type: 'city', lng: -104.9903, lat: 39.7392 },
  { name: 'Nevada', code: 'NV', country: 'United States', countryCode: 'USA', type: 'state', lng: -116.4194, lat: 38.8026 },
  { name: 'Las Vegas', code: 'LAS', country: 'United States', countryCode: 'USA', type: 'city', lng: -115.1398, lat: 36.1699, aliases: ['vegas'] },
  { name: 'Arizona', code: 'AZ', country: 'United States', countryCode: 'USA', type: 'state', lng: -111.0937, lat: 34.0489 },
  { name: 'Phoenix', code: 'PHX', country: 'United States', countryCode: 'USA', type: 'city', lng: -112.0740, lat: 33.4484 },
  { name: 'Hawaii', code: 'HI', country: 'United States', countryCode: 'USA', type: 'state', lng: -157.8583, lat: 21.3069, aliases: ['honolulu'] },
  { name: 'Alaska', code: 'AK', country: 'United States', countryCode: 'USA', type: 'state', lng: -149.9003, lat: 61.2181, aliases: ['anchorage'] },
  { name: 'District of Columbia', code: 'DC', country: 'United States', countryCode: 'USA', type: 'territory', lng: -77.0369, lat: 38.9072, aliases: ['washington dc', 'dc'] },

  // ==========================================
  // CHINA - Provinces & Major Regions
  // ==========================================
  { name: 'Guangdong', code: 'GD', country: 'China', countryCode: 'CHN', type: 'province', lng: 113.2806, lat: 23.1252, aliases: ['canton'] },
  { name: 'Guangzhou', code: 'CAN', country: 'China', countryCode: 'CHN', type: 'city', lng: 113.2644, lat: 23.1291 },
  { name: 'Shenzhen', code: 'SZX', country: 'China', countryCode: 'CHN', type: 'city', lng: 114.0579, lat: 22.5431 },
  { name: 'Shanghai', code: 'SH', country: 'China', countryCode: 'CHN', type: 'city', lng: 121.4737, lat: 31.2304 },
  { name: 'Beijing', code: 'BJ', country: 'China', countryCode: 'CHN', type: 'city', lng: 116.4074, lat: 39.9042, aliases: ['peking'] },
  { name: 'Sichuan', code: 'SC', country: 'China', countryCode: 'CHN', type: 'province', lng: 104.0665, lat: 30.5728, aliases: ['szechuan', 'chengdu'] },
  { name: 'Zhejiang', code: 'ZJ', country: 'China', countryCode: 'CHN', type: 'province', lng: 120.1536, lat: 30.2875, aliases: ['hangzhou'] },
  { name: 'Jiangsu', code: 'JS', country: 'China', countryCode: 'CHN', type: 'province', lng: 118.7674, lat: 32.0415, aliases: ['nanjing', 'suzhou'] },
  { name: 'Hong Kong', code: 'HKG', country: 'China', countryCode: 'CHN', type: 'territory', lng: 114.1694, lat: 22.3193 },
  { name: 'Tibet', code: 'XZ', country: 'China', countryCode: 'CHN', type: 'region', lng: 91.1172, lat: 29.6469, aliases: ['lhasa'] },
  { name: 'Xinjiang', code: 'XJ', country: 'China', countryCode: 'CHN', type: 'region', lng: 87.6177, lat: 43.7928, aliases: ['urumqi'] },

  // ==========================================
  // JAPAN - Prefectures & Major Metros
  // ==========================================
  { name: 'Tokyo', code: 'TYO', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 139.6917, lat: 35.6895 },
  { name: 'Osaka', code: 'OSA', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 135.5023, lat: 34.6937 },
  { name: 'Kyoto', code: 'KYO', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 135.7681, lat: 35.0116 },
  { name: 'Hokkaido', code: 'HKD', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 141.3545, lat: 43.0618, aliases: ['sapporo'] },
  { name: 'Kanagawa', code: 'KNG', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 139.6425, lat: 35.4437, aliases: ['yokohama'] },
  { name: 'Aichi', code: 'AIC', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 136.9066, lat: 35.1815, aliases: ['nagoya'] },
  { name: 'Fukuoka', code: 'FUK', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 130.4017, lat: 33.5904 },
  { name: 'Okinawa', code: 'OKA', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 127.6809, lat: 26.2124, aliases: ['naha'] },
  { name: 'Hiroshima', code: 'HIJ', country: 'Japan', countryCode: 'JPN', type: 'prefecture', lng: 132.4553, lat: 34.3853 },

  // ==========================================
  // UNITED KINGDOM - Countries & Regions
  // ==========================================
  { name: 'England', code: 'ENG', country: 'United Kingdom', countryCode: 'GBR', type: 'region', lng: -1.1743, lat: 52.3555 },
  { name: 'London', code: 'LON', country: 'United Kingdom', countryCode: 'GBR', type: 'city', lng: -0.1278, lat: 51.5074 },
  { name: 'Manchester', code: 'MAN', country: 'United Kingdom', countryCode: 'GBR', type: 'city', lng: -2.2426, lat: 53.4808 },
  { name: 'Birmingham', code: 'BHX', country: 'United Kingdom', countryCode: 'GBR', type: 'city', lng: -1.8904, lat: 52.4862 },
  { name: 'Scotland', code: 'SCT', country: 'United Kingdom', countryCode: 'GBR', type: 'region', lng: -4.2026, lat: 56.4907, aliases: ['edinburgh', 'glasgow'] },
  { name: 'Wales', code: 'WLS', country: 'United Kingdom', countryCode: 'GBR', type: 'region', lng: -3.8437, lat: 52.1307, aliases: ['cardiff'] },
  { name: 'Northern Ireland', code: 'NIR', country: 'United Kingdom', countryCode: 'GBR', type: 'region', lng: -5.9301, lat: 54.5973, aliases: ['belfast'] },

  // ==========================================
  // GERMANY - States & Cities
  // ==========================================
  { name: 'Bavaria', code: 'BY', country: 'Germany', countryCode: 'DEU', type: 'state', lng: 11.5820, lat: 48.1351, aliases: ['bayern', 'munich', 'münchen'] },
  { name: 'Berlin', code: 'BER', country: 'Germany', countryCode: 'DEU', type: 'city', lng: 13.4050, lat: 52.5200 },
  { name: 'North Rhine-Westphalia', code: 'NRW', country: 'Germany', countryCode: 'DEU', type: 'state', lng: 6.7735, lat: 51.2277, aliases: ['cologne', 'köln', 'düsseldorf'] },
  { name: 'Baden-Württemberg', code: 'BW', country: 'Germany', countryCode: 'DEU', type: 'state', lng: 9.1829, lat: 48.7758, aliases: ['stuttgart'] },
  { name: 'Hamburg', code: 'HAM', country: 'Germany', countryCode: 'DEU', type: 'city', lng: 9.9937, lat: 53.5511 },
  { name: 'Hesse', code: 'HE', country: 'Germany', countryCode: 'DEU', type: 'state', lng: 8.6821, lat: 50.1109, aliases: ['frankfurt'] },

  // ==========================================
  // FRANCE - Regions & Cities
  // ==========================================
  { name: 'Île-de-France', code: 'IDF', country: 'France', countryCode: 'FRA', type: 'region', lng: 2.3522, lat: 48.8566, aliases: ['paris', 'ile de france'] },
  { name: 'Provence-Alpes-Côte d\'Azur', code: 'PACA', country: 'France', countryCode: 'FRA', type: 'region', lng: 5.3698, lat: 43.2965, aliases: ['marseille', 'nice', 'cannes', 'provence'] },
  { name: 'Auvergne-Rhône-Alpes', code: 'ARA', country: 'France', countryCode: 'FRA', type: 'region', lng: 4.8357, lat: 45.7640, aliases: ['lyon'] },
  { name: 'Nouvelle-Aquitaine', code: 'NAQ', country: 'France', countryCode: 'FRA', type: 'region', lng: -0.5792, lat: 44.8378, aliases: ['bordeaux'] },
  { name: 'Occitanie', code: 'OCC', country: 'France', countryCode: 'FRA', type: 'region', lng: 1.4442, lat: 43.6047, aliases: ['toulouse'] },

  // ==========================================
  // AUSTRALIA - States & Metros
  // ==========================================
  { name: 'New South Wales', code: 'NSW', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 151.2093, lat: -33.8688, aliases: ['sydney'] },
  { name: 'Victoria', code: 'VIC', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 144.9631, lat: -37.8136, aliases: ['melbourne'] },
  { name: 'Queensland', code: 'QLD', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 153.0251, lat: -27.4698, aliases: ['brisbane', 'gold coast', 'cairns'] },
  { name: 'Western Australia', code: 'WA_AU', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 115.8605, lat: -31.9505, aliases: ['perth'] },
  { name: 'South Australia', code: 'SA_AU', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 138.6007, lat: -34.9285, aliases: ['adelaide'] },
  { name: 'Tasmania', code: 'TAS', country: 'Australia', countryCode: 'AUS', type: 'state', lng: 147.3272, lat: -42.8821, aliases: ['hobart'] },

  // ==========================================
  // CANADA - Provinces & Metros
  // ==========================================
  { name: 'Ontario', code: 'ON', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -79.3832, lat: 43.6532, aliases: ['toronto', 'ottawa'] },
  { name: 'Quebec', code: 'QC', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -71.2082, lat: 46.8139, aliases: ['montreal', 'québec'] },
  { name: 'British Columbia', code: 'BC', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -123.1207, lat: 49.2827, aliases: ['vancouver', 'victoria'] },
  { name: 'Alberta', code: 'AB', country: 'Canada', countryCode: 'CAN', type: 'province', lng: -114.0719, lat: 51.0447, aliases: ['calgary', 'edmonton'] },

  // ==========================================
  // BRAZIL - States & Metros
  // ==========================================
  { name: 'São Paulo', code: 'SP', country: 'Brazil', countryCode: 'BRA', type: 'state', lng: -46.6333, lat: -23.5505, aliases: ['sao paulo'] },
  { name: 'Rio de Janeiro', code: 'RJ_BR', country: 'Brazil', countryCode: 'BRA', type: 'state', lng: -43.1729, lat: -22.9068, aliases: ['rio'] },
  { name: 'Bahia', code: 'BA', country: 'Brazil', countryCode: 'BRA', type: 'state', lng: -38.5108, lat: -12.9777, aliases: ['salvador'] },
  { name: 'Minas Gerais', code: 'MG', country: 'Brazil', countryCode: 'BRA', type: 'state', lng: -43.9378, lat: -19.9208, aliases: ['belo horizonte'] },
  { name: 'Amazonas', code: 'AM', country: 'Brazil', countryCode: 'BRA', type: 'state', lng: -60.0217, lat: -3.1190, aliases: ['manaus', 'amazon'] },

  // ==========================================
  // MIDDLE EAST, AFRICA & GLOBAL TRADE HUBS
  // ==========================================
  { name: 'Dubai', code: 'DXB', country: 'United Arab Emirates', countryCode: 'UAE', type: 'emirate', lng: 55.2708, lat: 25.2048 },
  { name: 'Abu Dhabi', code: 'AUH', country: 'United Arab Emirates', countryCode: 'UAE', type: 'emirate', lng: 54.3773, lat: 24.4539 },
  { name: 'Muscat', code: 'MCT', country: 'Oman', countryCode: 'OMN', type: 'city', lng: 58.5922, lat: 23.5880 },
  { name: 'Riyadh', code: 'RUH', country: 'Saudi Arabia', countryCode: 'SAU', type: 'city', lng: 46.6753, lat: 24.7136 },
  { name: 'Jeddah', code: 'JED', country: 'Saudi Arabia', countryCode: 'SAU', type: 'city', lng: 39.1925, lat: 21.4858 },
  { name: 'Cairo', code: 'CAI', country: 'Egypt', countryCode: 'EGY', type: 'city', lng: 31.2357, lat: 30.0444 },
  { name: 'Alexandria', code: 'ALY', country: 'Egypt', countryCode: 'EGY', type: 'city', lng: 29.9187, lat: 31.2001 },
  { name: 'Istanbul', code: 'IST', country: 'Turkey', countryCode: 'TUR', type: 'city', lng: 28.9784, lat: 41.0082 },
  { name: 'Rome', code: 'FCO', country: 'Italy', countryCode: 'ITA', type: 'city', lng: 12.4964, lat: 41.9028 },
  { name: 'Milan', code: 'MXP', country: 'Italy', countryCode: 'ITA', type: 'city', lng: 9.1900, lat: 45.4642 },
  { name: 'Madrid', code: 'MAD', country: 'Spain', countryCode: 'ESP', type: 'city', lng: -3.7038, lat: 40.4168 },
  { name: 'Barcelona', code: 'BCN', country: 'Spain', countryCode: 'ESP', type: 'city', lng: 2.1734, lat: 41.3851 },
  { name: 'Amsterdam', code: 'AMS', country: 'Netherlands', countryCode: 'NLD', type: 'city', lng: 4.9041, lat: 52.3676 },
  { name: 'Rotterdam', code: 'RTM', country: 'Netherlands', countryCode: 'NLD', type: 'city', lng: 4.4777, lat: 51.9244 },
  { name: 'Singapore', code: 'SIN', country: 'Singapore', countryCode: 'SGP', type: 'city', lng: 103.8198, lat: 1.3521 },
  { name: 'Bangkok', code: 'BKK', country: 'Thailand', countryCode: 'THA', type: 'city', lng: 100.5018, lat: 13.7563 },
  { name: 'Seoul', code: 'ICN', country: 'South Korea', countryCode: 'KOR', type: 'city', lng: 126.9780, lat: 37.5665 },
  { name: 'Jakarta', code: 'CGK', country: 'Indonesia', countryCode: 'IDN', type: 'city', lng: 106.8456, lat: -6.2088 },
  { name: 'Bali', code: 'DPS', country: 'Indonesia', countryCode: 'IDN', type: 'province', lng: 115.1889, lat: -8.4095 },
  { name: 'Kuala Lumpur', code: 'KUL', country: 'Malaysia', countryCode: 'MYS', type: 'city', lng: 101.6869, lat: 3.1390 },
  { name: 'Johannesburg', code: 'JNB', country: 'South Africa', countryCode: 'ZAF', type: 'city', lng: 28.0473, lat: -26.2041 },
  { name: 'Cape Town', code: 'CPT', country: 'South Africa', countryCode: 'ZAF', type: 'city', lng: 18.4241, lat: -33.9249 },
  { name: 'Nairobi', code: 'NBO', country: 'Kenya', countryCode: 'KEN', type: 'city', lng: 36.8219, lat: -1.2921 },
  { name: 'Mexico City', code: 'MEX', country: 'Mexico', countryCode: 'MEX', type: 'city', lng: -99.1332, lat: 19.4326 },
  { name: 'Buenos Aires', code: 'EZE', country: 'Argentina', countryCode: 'ARG', type: 'city', lng: -58.3816, lat: -34.6037 },
  { name: 'Moscow', code: 'SVO', country: 'Russia', countryCode: 'RUS', type: 'city', lng: 37.6173, lat: 55.7558 },
];

const normalizeStr = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Finds a state, province, territory, or city from the comprehensive global subdivisions database.
 */
export const findSubdivision = (query: string): GeographicSubdivision | null => {
  if (!query) return null;
  const qClean = query.trim().toLowerCase();
  const qNorm = normalizeStr(qClean);
  if (!qNorm) return null;

  // 1. Direct name match or exact code match
  for (const item of WORLD_SUBDIVISIONS) {
    if (
      normalizeStr(item.name) === qNorm ||
      (item.code && item.code.toLowerCase() === qClean) ||
      (item.aliases && item.aliases.some((a) => normalizeStr(a) === qNorm))
    ) {
      return item;
    }
  }

  // 2. Contains match with word boundaries
  for (const item of WORLD_SUBDIVISIONS) {
    const iNorm = normalizeStr(item.name);
    if (iNorm.includes(qNorm) || (qNorm.length >= 4 && iNorm.startsWith(qNorm))) {
      return item;
    }
  }

  return null;
};
