import express from 'express';
import OpenAI from 'openai';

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
  const { event_name, event_type, event_date, start_time, end_time, budget, target_demographic, school_id, scenario } = req.body;

  if (!school_id || !event_type) {
    return res.status(400).json({ error: 'Missing required fields: school_id, event_type' });
  }

  const db = req.app.get('db');

  try {
    // Step 1: DB query for historical events
    let events = [];
    const db = req.app.get('db');

    if (db) {
      const [dbEvents] = await db.execute(
        'SELECT * FROM events WHERE school_id = ? AND event_type = ? AND event_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH) ORDER BY event_date DESC',
        [school_id, event_type]
      );
      events = dbEvents;
    } else {
      // Mock data for testing - varies by scenario
      events = getMockDataByScenario(scenario, event_type, event_date);
      console.log(`Using mock event data (Scenario ${scenario || 'default'})`);
    }

    // Step 2: Compute budget stats
    const budgets = events.map(e => parseFloat(e.budget) || 0);
    const mean = calculateMean(budgets);
    const median = calculateMedian(budgets);
    const stdDev = calculateStdDev(budgets, mean);

    // Step 3: Fetch school settings
    let schoolSettings = {};
    if (db) {
      const [settings] = await db.execute(
        'SELECT * FROM school_settings WHERE school_id = ?',
        [school_id]
      );
      schoolSettings = settings[0] || {};
    } else {
      // Mock school settings
      schoolSettings = {
        min_event_spacing_days: 7,
        budget_warning_threshold: 1000,
        ai_sensitivity_level: 'medium',
        allow_weekend_events: false
      };
    }

    // Check if event is on weekend
    const eventDate = new Date(event_date);
    const dayOfWeek = eventDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Step 4: Build prompt
    const systemInstruction = `You are an AI assistant specialized in event planning conflict detection for educational institutions. Analyze the proposed event for potential conflicts, scheduling issues, budget concerns, and demographic overlaps. Provide detailed, actionable analysis. Be specific about what's wrong and why.`;

    const schoolContext = `School Settings:
- School ID: ${school_id}
- Minimum event spacing: ${schoolSettings.min_event_spacing_days || 7} days between events
- Budget warning threshold: $${schoolSettings.budget_warning_threshold || 1000}
- AI sensitivity level: ${schoolSettings.ai_sensitivity_level || 'medium'}
- Allow weekend events: ${schoolSettings.allow_weekend_events === false ? 'NO' : 'YES'}`;

    const proposedEvent = `Proposed Event:
- Name: ${event_name}
- Type: ${event_type}
- Date: ${event_date} (${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek]})
- Time: ${start_time} to ${end_time}
- Budget: $${budget}
- Target Demographic: ${target_demographic}`;

    const historicalData = `Historical Events for this Event Type (last 12 months):
${events.length > 0 ? events.map(e => `- ${e.event_name} on ${e.event_date} (${e.start_time}-${e.end_time}), Budget: $${e.budget}, Target: ${e.target_demographic}`).join('\n') : '- No historical events found for this event type (edge case)'}

Budget Statistics (from ${events.length} historical events):
- Mean Budget: $${calculateMean(events.map(e => parseFloat(e.budget) || 0)).toFixed(2)}
- Median Budget: $${calculateMedian(events.map(e => parseFloat(e.budget) || 0)).toFixed(2)}
- Budget Range: $${Math.min(...events.map(e => parseFloat(e.budget) || 0)).toFixed(2)} - $${Math.max(...events.map(e => parseFloat(e.budget) || 0)).toFixed(2)}`;

    const task = `CRITICAL ANALYSIS REQUIREMENTS:
1. Check for SAME DAY CONFLICTS - does proposed event date match any existing event exactly?
2. Check BUDGET APPROPRIATENESS - is budget 220%+ above mean (overspend warning) or 30%- below mean (underspend warning)?
3. Check DEMOGRAPHIC CONFLICTS - how many events target same audience? Are there conflicts?
4. Check SAME WEEK CONFLICTS - how many events already exist for same demographic in same week?
5. Check SPACING VIOLATIONS - is event within ${schoolSettings.min_event_spacing_days} days of another event?
6. Check EDGE CASE - if fewer than 3 historical events exist, flag that data is limited but DO NOT hallucinate warnings
7. Check WEEKEND COMPLIANCE - ${schoolSettings.allow_weekend_events === false ? 'School does NOT allow weekend events. This event is on a ' + (isWeekend ? 'WEEKEND - FLAG AS CRITICAL' : 'weekday - OK') : 'Weekend events are allowed'}
8. Check OVERALL VALIDITY - if no conflicts found, mark as OK

OUTPUT FORMAT:
- Start each finding with issue type: [CRITICAL], [WARNING], [NOTICE], or [OK]
- Be specific: include dates, numbers, reasons
- Provide actionable recommendations
- Do not create fake conflicts if none exist`;

    const prompt = `${systemInstruction}\n\n${schoolContext}\n\n${proposedEvent}\n\n${historicalData}\n\n${task}`;

    // Step 5: Call OpenAI
    let aiResponse = '';
    let tokensUsed = 0;

    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
      try {
        const openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 500,
        });
        aiResponse = completion.choices[0].message.content;
        tokensUsed = completion.usage.total_tokens;
      } catch (openaiError) {
        console.warn('⚠ OpenAI API call failed, using mock response:', openaiError.message);
        aiResponse = getMockAIResponse(budget, mean);
        tokensUsed = 150;
      }
    } else {
      console.log('Using mock OpenAI response (no valid API key)');
      aiResponse = getMockAIResponse(budget, mean);
      tokensUsed = 150;
    }

    // Step 6: Parse response
    const parsedResults = parseAIResponse(aiResponse);

    // Step 7: Insert into ai_analysis_log (if db exists)
    if (db) {
      try {
        await db.execute(
          'INSERT INTO ai_analysis_log (school_id, event_name, event_type, event_date, start_time, end_time, budget, target_demographic, prompt_sent, ai_response, warnings_flagged, tokens_used, analysis_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [school_id, event_name, event_type, event_date, start_time, end_time, budget, target_demographic, prompt, aiResponse, JSON.stringify(parsedResults), tokensUsed, JSON.stringify(parsedResults)]
        );
      } catch (logError) {
        console.warn('⚠ Failed to log to database:', logError.message);
      }
    } else {
      console.log('Mock mode: Skipping database logging');
    }

    // Return results
    res.json({
      success: true,
      data: parsedResults,
      metadata: {
        tokensUsed,
        mode: db ? 'production' : 'mock',
        eventProcessed: { event_name, event_type, event_date, budget },
        scenario: scenario || 'default'
      }
    });

  } catch (error) {
    console.error('Error in conflict-check:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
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

function getMockAIResponse(budget, meanBudget) {
  const budgetDiff = budget - meanBudget;
  const budgetPercent = ((budgetDiff / meanBudget) * 100).toFixed(1);

  if (budgetDiff > meanBudget * 0.5) {
    return `NOTICE: Proposed budget of $${budget} is ${budgetPercent}% above historical average of $${meanBudget.toFixed(2)}. Consider reviewing justification.
Consider dates to avoid conflicts with other major events.
Ensure adequate staffing and resources.`;
  } else if (budgetDiff < -meanBudget * 0.3) {
    return `WARNING: Proposed budget of $${budget} is ${Math.abs(budgetPercent)}% below historical average. May limit event quality.
Recommend allocating additional resources or scaling back scope.`;
  } else {
    return `OK: Budget of $${budget} is aligned with historical data (average: $${meanBudget.toFixed(2)}).
No major conflicts detected based on historical event patterns.
Proceed with planning.`;
  }
}

function getMockDataByScenario(scenario, eventType, eventDate) {
  const baseData = {
    1: [ // Scenario 1: Same date conflict
      { event_name: 'Spring Concert', event_type: eventType, event_date: eventDate, start_time: '18:00', end_time: '20:00', budget: 1500, target_demographic: 'All students' },
      { event_name: 'Approved Event', event_type: eventType, event_date: eventDate, start_time: '10:00', end_time: '12:00', budget: 800, target_demographic: 'Grades 9-12' }
    ],
    2: [ // Scenario 2: Budget 220% above average
      { event_name: 'Event A', event_type: eventType, event_date: '2025-03-01', start_time: '10:00', end_time: '12:00', budget: 100, target_demographic: 'All' },
      { event_name: 'Event B', event_type: eventType, event_date: '2025-03-10', start_time: '14:00', end_time: '16:00', budget: 150, target_demographic: 'All' }
    ],
    3: [ // Scenario 3: Budget 30% below average
      { event_name: 'Normal Event 1', event_type: eventType, event_date: '2025-02-01', start_time: '10:00', end_time: '12:00', budget: 1000, target_demographic: 'All' },
      { event_name: 'Normal Event 2', event_type: eventType, event_date: '2025-02-15', start_time: '14:00', end_time: '16:00', budget: 1200, target_demographic: 'All' }
    ],
    4: [ // Scenario 4: 3 events same week, same demographic
      { event_name: 'Monday Event', event_type: eventType, event_date: '2025-04-07', start_time: '10:00', end_time: '11:00', budget: 500, target_demographic: 'Grades 9-10' },
      { event_name: 'Wednesday Event', event_type: eventType, event_date: '2025-04-09', start_time: '14:00', end_time: '15:00', budget: 600, target_demographic: 'Grades 9-10' },
      { event_name: 'Thursday Event', event_type: eventType, event_date: '2025-04-10', start_time: '16:00', end_time: '17:00', budget: 550, target_demographic: 'Grades 9-10' }
    ],
    5: [ // Scenario 5: Only 1 day spacing (below 7-day minimum)
      { event_name: 'Previous Event', event_type: eventType, event_date: '2025-04-13', start_time: '10:00', end_time: '12:00', budget: 800, target_demographic: 'All' }
    ],
    6: [ // Scenario 6: Only 1 historical event (edge case)
      { event_name: 'Lone Event', event_type: eventType, event_date: '2025-01-15', start_time: '10:00', end_time: '12:00', budget: 900, target_demographic: 'All' }
    ],
    7: [ // Scenario 7: Weekend event when not allowed
      { event_name: 'Weekday Event', event_type: eventType, event_date: '2025-04-21', start_time: '10:00', end_time: '12:00', budget: 700, target_demographic: 'All' }
    ],
    8: [ // Scenario 8: Valid event - no issues
      { event_name: 'Past Event 1', event_type: eventType, event_date: '2025-02-03', start_time: '10:00', end_time: '12:00', budget: 1000, target_demographic: 'Grades 9-12' },
      { event_name: 'Past Event 2', event_type: eventType, event_date: '2025-03-10', start_time: '14:00', end_time: '16:00', budget: 1200, target_demographic: 'Parents' }
    ]
  };

  return baseData[scenario] || baseData[8]; // Default to scenario 8 if not specified
}

export default router;