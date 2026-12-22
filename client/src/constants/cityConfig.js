export const CITY_CONFIG = {
  SUPPORTED_CITY: 'Ludhiana',
  STATE: 'Punjab',
  COUNTRY: 'India',
  DEFAULT_COORDINATES: [75.8573, 30.9010], // [lng, lat]
  DEFAULT_CENTER: [30.9010, 75.8573], // [lat, lng] for Leaflet
  DEFAULT_ZOOM: 13,

  BOUNDING_BOX: {
    minLng: 75.70,
    maxLng: 76.05,
    minLat: 30.78,
    maxLat: 31.02
  },

  LOCALITIES: [
    'Model Town',
    'Sarabha Nagar',
    'Civil Lines',
    'Dugri',
    'Focal Point',
    'Shimlapuri',
    'Pakhowal Road',
    'Haibowal',
    'BRS Nagar',
    'Industrial Area'
  ],

  isWithinServiceArea: function (lng, lat) {
    const numLng = parseFloat(lng);
    const numLat = parseFloat(lat);
    if (isNaN(numLng) || isNaN(numLat)) return false;

    return (
      numLng >= this.BOUNDING_BOX.minLng &&
      numLng <= this.BOUNDING_BOX.maxLng &&
      numLat >= this.BOUNDING_BOX.minLat &&
      numLat <= this.BOUNDING_BOX.maxLat
    );
  }
};

export const LUDHIANA_CONFIG = CITY_CONFIG;

export const LUDHIANA_PRESETS = [
  { name: 'Model Town Gol Market', coordinates: [75.8340, 30.8920] },
  { name: 'Sarabha Nagar Market (Kipps Market)', coordinates: [75.8160, 30.8870] },
  { name: 'Clock Tower (Ghanta Ghar)', coordinates: [75.8573, 30.9080] },
  { name: 'Mata Rani Chowk (MC Zone-A HQ)', coordinates: [75.8550, 30.9110] },
  { name: 'Civil Lines (Club Road)', coordinates: [75.8420, 30.9020] },
  { name: 'Focal Point Phase V', coordinates: [75.9150, 30.8790] },
  { name: 'BRS Nagar (Block C)', coordinates: [75.8030, 30.8810] },
  { name: 'Dugri Urban Estate Phase 2', coordinates: [75.8450, 30.8650] },
  { name: 'Gill Road / Industrial Area B', coordinates: [75.8670, 30.8830] },
  { name: 'Pakhowal Road Canal Bridge', coordinates: [75.8230, 30.8680] }
];
