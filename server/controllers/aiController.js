const aiService = require('../services/aiService');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * @route   POST /api/ai/analyze
 * @desc    Analyze issue description for category, priority, and department suggestions
 * @access  Private (Authenticated users)
 */
const analyzeIssue = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    if (!description && !title) {
      return errorResponse(res, 400, 'Please provide issue title or description for AI analysis');
    }

    const analysis = await aiService.analyzeIssue({ title, description });
    return successResponse(res, 200, 'Issue analyzed successfully', analysis);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeIssue
};
