const { GEMINI_API_KEY } = require('../config/env');

const CATEGORY_MAP = {
  'Road Damage': 'Roads & Infrastructure Department',
  'Garbage Collection': 'Solid Waste Management & Sanitation',
  'Water Leakage': 'Water Supply & Sewerage Board',
  'Streetlight Problems': 'Street Lighting & Electrical Division',
  'Drainage Issues': 'Stormwater Drainage & Flood Control',
  'Public Infrastructure': 'Roads & Infrastructure Department',
  'Other': 'Roads & Infrastructure Department'
};

class AiService {
  /**
   * Rule-based heuristic classification fallback
   */
  heuristicClassify(title = '', description = '') {
    const text = `${title} ${description}`.toLowerCase();

    let category = 'Other';
    let priority = 'Medium';
    let tags = [];

    if (/pothole|road|crater|tar|asphalt|divider|footpath|pavement|traffic signal/.test(text)) {
      category = 'Road Damage';
      tags.push('Roads', 'Civil Works');
    } else if (/garbage|trash|waste|dump|litter|debris|filth|bin|sweep/.test(text)) {
      category = 'Garbage Collection';
      tags.push('Sanitation', 'Cleanliness');
    } else if (/water leak|leakage|burst pipe|drinking water|supply|pipeline|tap/.test(text)) {
      category = 'Water Leakage';
      tags.push('Water Supply', 'Plumbing');
    } else if (/streetlight|street light|light|pole|dark|wire|spark|electrical|power cut/.test(text)) {
      category = 'Streetlight Problems';
      tags.push('Electricity', 'Lighting');
    } else if (/drain|sewer|manhole|waterlog|overflow|blockage|gutter|sewage/.test(text)) {
      category = 'Drainage Issues';
      tags.push('Drainage', 'Sewerage');
    } else if (/park|bench|bus stop|public toilet|community center|footbridge/.test(text)) {
      category = 'Public Infrastructure';
      tags.push('Infrastructure', 'Municipal Assets');
    }

    // Urgency detection
    if (/urgent|emergency|accident|danger|hazard|spark|live wire|fatal|collapse|burst|severe/.test(text)) {
      priority = 'Critical';
    } else if (/high|major|blocked road|heavy|flooded|impassable|stink|disease/.test(text)) {
      priority = 'High';
    } else if (/minor|small|slow|dim|flickering/.test(text)) {
      priority = 'Low';
    }

    const department = CATEGORY_MAP[category] || 'Roads & Infrastructure Department';
    const summary = `${category} issue detected in Ludhiana area requiring municipal attention.`;

    return {
      category,
      priority,
      department,
      summary,
      tags,
      isAiPowered: false,
      confidence: 0.88
    };
  }

  /**
   * Analyze civic issue using Gemini 1.5 Flash REST API with graceful heuristic fallback
   */
  async analyzeIssue({ title = '', description = '', category = null }) {
    if (!GEMINI_API_KEY) {
      return this.heuristicClassify(title, description);
    }

    try {
      const prompt = `You are CIVIX AI, an intelligent civic infrastructure assistant for Ludhiana Municipal Corporation, Punjab.
Analyze the following citizen report:
Title: "${title}"
Description: "${description}"

Categories available:
- Road Damage
- Garbage Collection
- Water Leakage
- Streetlight Problems
- Drainage Issues
- Public Infrastructure
- Other

Priority levels:
- Low (cosmetic or minor inconvenience)
- Medium (moderate civic problem, standard timeframe)
- High (impedes traffic, poses sanitation risks, extensive outage)
- Critical (immediate safety hazard, electrocution risk, flooding, major accidents)

Departments available:
- Roads & Infrastructure Department
- Solid Waste Management & Sanitation
- Water Supply & Sewerage Board
- Street Lighting & Electrical Division
- Stormwater Drainage & Flood Control

Respond ONLY with valid JSON in this exact structure:
{
  "category": "One of the listed categories",
  "priority": "Low|Medium|High|Critical",
  "department": "One of the listed departments",
  "summary": "1 concise sentence summarizing the core issue",
  "tags": ["2 to 4 keyword tags"]
}`;

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        }),
        signal: AbortSignal.timeout(6000)
      });

      if (!response.ok) {
        console.warn(`[CIVIX AI] Gemini API returned status ${response.status}. Using smart fallback.`);
        return this.heuristicClassify(title, description);
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawText) {
        return this.heuristicClassify(title, description);
      }

      const parsed = JSON.parse(rawText);

      return {
        category: parsed.category || 'Other',
        priority: parsed.priority || 'Medium',
        department: parsed.department || CATEGORY_MAP[parsed.category] || 'Roads & Infrastructure Department',
        summary: parsed.summary || 'Civic infrastructure report in Ludhiana.',
        tags: parsed.tags || [],
        isAiPowered: true,
        confidence: 0.96
      };
    } catch (err) {
      console.warn('[CIVIX AI] Gemini call timed out or failed:', err.message);
      return this.heuristicClassify(title, description);
    }
  }
}

module.exports = new AiService();
