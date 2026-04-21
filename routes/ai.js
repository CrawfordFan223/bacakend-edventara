import express from 'express';

const router = express.Router();

// Helper functions for stats
function calculateMean(values) {
  if (values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function calculateMedian(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function calculateStdDev(values, mean) {
  if (values.length === 0) return 0;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  return Math.sqrt(variance);
}

router.post('/conflict-check', async (req, res) => {
  const { event_name, event_type, event_date, start_time, end_time, budget, target_demographic, school_id } = req.body;

  if (!school_id || !event_type) {
    return res.status(400).json({ error: 'Missing required fields: school_id, event_type' });
  }

  const db = req.app.get('db');

  try {
    // Step 1: DB query for historical events
    const [events] = await db.execute(
      'SELECT * FROM events WHERE school_id = ? AND event_type = ? AND event_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH) ORDER BY event_date DESC',
      [school_id, event_type]
    );

    // Step 2: Compute budget stats
    const budgets = events.map(e => parseFloat(e.budget) || 0);
    const mean = calculateMean(budgets);
    const median = calculateMedian(budgets);
    const stdDev = calculateStdDev(budgets, mean);

    // Step 3: Fetch school settings
    const [settings] = await db.execute(
      'SELECT * FROM school_settings WHERE school_id = ?',
      [school_id]
    );
    const schoolSettings = settings[0] || {};

    // Step 4: Build prompt
    const systemInstruction = `You are an AI assistant specialized in event planning conflict detection for educational institutions. Analyze the proposed event for potential conflicts, scheduling issues, budget concerns, and demographic overlaps. Provide detailed analysis with specific warnings.`;

    const schoolContext = `School Settings:
- Minimum event spacing: ${schoolSettings.min_event_spacing_days || 7} days
- Budget warning threshold: ${schoolSettings.budget_warning_threshold || 1000}
- AI sensitivity level: ${schoolSettings.ai_sensitivity_level || 'medium'}`;

    const proposedEvent = `Proposed Event:
- Name: ${event_name}
- Type: ${event_type}
- Date: ${event_date}
- Time: ${start_time} to ${end_time}
- Budget: ${budget}
- Target Demographic: ${target_demographic}`;

    const historicalData = `Historical Events (last 12 months):
${events.map(e => `- ${e.event_name} on ${e.event_date} (${e.start_time}-${e.end_time}), budget: ${e.budget}`).join('\n')}

Budget Statistics:
- Mean: ${mean.toFixed(2)}
- Median: ${median.toFixed(2)}
- Standard Deviation: ${stdDev.toFixed(2)}`;

    const task = `Task: Analyze the proposed event for:
1. Scheduling conflicts with existing events
2. Budget appropriateness compared to historical data
3. Demographic overlap issues
4. Spacing requirements violation

Classify each issue as: CRITICAL (immediate action required), WARNING (attention needed), NOTICE (minor concern), or OK (no issues).

Provide a structured response with issue type, description, and recommendation.`;

    const prompt = `${systemInstruction}\n\n${schoolContext}\n\n${proposedEvent}\n\n${historicalData}\n\n${task}`;

    // Step 5: Call OpenAI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
    });

    const aiResponse = completion.choices[0].message.content;
    const tokensUsed = completion.usage.total_tokens;

    // Step 6: Parse response
    const parsedResults = parseAIResponse(aiResponse);

    // Step 7: Insert into ai_analysis_log
    await db.execute(
      'INSERT INTO ai_analysis_log (school_id, event_name, event_type, event_date, start_time, end_time, budget, target_demographic, prompt_sent, ai_response, warnings_flagged, tokens_used, analysis_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [school_id, event_name, event_type, event_date, start_time, end_time, budget, target_demographic, prompt, aiResponse, JSON.stringify(parsedResults), tokensUsed, JSON.stringify(parsedResults)]
    );

    // Return results
    res.json(parsedResults);

  } catch (error) {
    console.error('Error in conflict-check:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

function parseAIResponse(response) {
  const results = [];
  const lines = response.split('\n');

  for (const line of lines) {
    const lower = line.toLowerCase();
    let type = 'ok';
    if (lower.includes('critical')) type = 'critical';
    else if (lower.includes('warning')) type = 'warning';
    else if (lower.includes('notice')) type = 'notice';

    if (type !== 'ok' || lower.includes('issue') || lower.includes('conflict')) {
      results.push({
        type,
        description: line.trim(),
        recommendation: 'Review and adjust as needed'
      });
    }
  }

  if (results.length === 0) {
    results.push({
      type: 'ok',
      description: 'No conflicts detected',
      recommendation: 'Proceed with planning'
    });
  }

  return results;
}

export default router;