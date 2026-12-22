/**
 * CIVIX Centralized City Configuration: Initial Service Area: Ludhiana, Punjab, India
 */
const cityConfig = {
  SUPPORTED_CITY: 'Ludhiana',
  STATE: 'Punjab',
  COUNTRY: 'India',
  DEFAULT_COORDINATES: [75.8573, 30.9010], // [longitude, latitude]
  DEFAULT_ZOOM: 13,

  // Ludhiana Metropolitan Bounding Box for Geofencing
  BOUNDING_BOX: {
    minLng: 75.70,
    maxLng: 76.05,
    minLat: 30.78,
    maxLat: 31.02
  },

  // Key Municipal Localities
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

  /**
   * Geofencing validation check: returns true if coordinate is within Ludhiana boundaries
   */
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

module.exports = cityConfig;
