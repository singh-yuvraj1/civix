const Complaint = require('../models/Complaint');

class DuplicateService {
  /**
   * Helper to compute simple word overlap similarity between two strings
   */
  calculateSimilarity(str1 = '', str2 = '') {
    const tokenize = (s) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2);

    const words1 = new Set(tokenize(str1));
    const words2 = new Set(tokenize(str2));
    if (words1.size === 0 || words2.size === 0) return 0;

    let overlap = 0;
    for (const w of words1) {
      if (words2.has(w)) overlap++;
    }

    return overlap / Math.max(words1.size, words2.size);
  }

  /**
   * Check for potential duplicate complaints in database
   * @param {Object} params - { category, coordinates: [lng, lat], title, currentComplaintId }
   */
  async checkDuplicate({ category, coordinates, title, currentComplaintId = null }) {
    if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
      return { hasDuplicate: false, potentialDuplicates: [] };
    }

    const [lng, lat] = coordinates.map(Number);
    if (isNaN(lng) || isNaN(lat)) {
      return { hasDuplicate: false, potentialDuplicates: [] };
    }

    // Maximum distance in meters: 1000m (1km)
    // Convert meters to radians (Earth radius ≈ 6,378,100 meters)
    const maxDistanceMeters = 1000;
    const radians = maxDistanceMeters / 6378100;

    // Search active complaints within radius and matching category
    const query = {
      status: { $nin: ['Resolved', 'resolved', 'Rejected', 'rejected'] },
      location: {
        $geoWithin: {
          $centerSphere: [[lng, lat], radians]
        }
      }
    };

    if (category) {
      // Support matching with legacy or current category aliases
      const categoryRegex = new RegExp(category.split(' ')[0], 'i');
      query.category = categoryRegex;
    }

    if (currentComplaintId) {
      query._id = { $ne: currentComplaintId };
    }

    const candidates = await Complaint.find(query)
      .limit(5)
      .populate('reportedBy', 'name');

    const potentialDuplicates = [];

    for (const candidate of candidates) {
      const similarity = this.calculateSimilarity(title, candidate.title);

      // Distance estimation using Haversine formula
      const candCoords = candidate.location?.coordinates || [lng, lat];
      const dLat = ((candCoords[1] - lat) * Math.PI) / 180;
      const dLon = ((candCoords[0] - lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat * Math.PI) / 180) *
          Math.cos((candCoords[1] * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distanceMeters = Math.round(6378100 * c);

      // If either high title similarity OR very close distance in same category
      if (similarity > 0.3 || distanceMeters < 500) {
        potentialDuplicates.push({
          complaintId: candidate.complaintId,
          _id: candidate._id,
          title: candidate.title,
          category: candidate.category,
          status: candidate.status,
          address: candidate.address,
          upvotes: candidate.upvotes,
          reportedAt: candidate.createdAt,
          distanceMeters,
          similarityScore: Math.round(similarity * 100)
        });
      }
    }

    return {
      hasDuplicate: potentialDuplicates.length > 0,
      potentialDuplicates
    };
  }
}

module.exports = new DuplicateService();
