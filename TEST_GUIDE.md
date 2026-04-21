## Testing the AI Conflict-Check Endpoint

The server is running on **localhost:3333** (or whatever port is configured).

### Test Request in Thunder Client:

**Method:** POST  
**URL:** `http://localhost:3333/api/ai/conflict-check`

**Body (JSON):**
```json
{
  "school_id": 1,
  "event_name": "Spring Festival",
  "event_type": "festival",
  "event_date": "2025-04-15",
  "start_time": "09:00",
  "end_time": "15:00",
  "budget": 1500,
  "target_demographic": "All students and families"
}
```

### Expected Response (Mock Mode):
```json
{
  "success": true,
  "data": [
    {
      "type": "notice",
      "description": "NOTICE: Proposed budget of $1500 is 42.9% above historical average...",
      "recommendation": "Review and adjust as needed"
    }
  ],
  "metadata": {
    "tokensUsed": 150,
    "mode": "mock",
    "eventProcessed": {
      "event_name": "Spring Festival",
      "event_type": "festival",
      "event_date": "2025-04-15",
      "budget": 1500
    }
  }
}
```

### Mock Data Included:
- Historical events with budgets: $1200, $800, $300
- School settings: 7-day spacing, $1000 budget threshold, medium sensitivity
- AI response generation based on budget variance

### To Use with Real Database & OpenAI:
1. Set up MySQL database with `events`, `school_settings`, and `ai_analysis_log` tables
2. Update `.env` with correct DB credentials and OpenAI API key
3. Restart server
