# Testing Guide

## Server Status Check

First, verify the server is running on port 3001:

```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{ "status": "OK" }
```

## Testing the AI Conflict-Check Endpoint

### Endpoint Details
- **Method:** POST
- **URL:** `http://localhost:3001/api/ai/conflict-check`
- **Content-Type:** application/json

### Request Body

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

### Required Fields
- `school_id` (number): School identifier
- `event_type` (string): Type of event (festival, meeting, etc.)
- `event_name` (string): Name of the event
- `event_date` (string): Event date (YYYY-MM-DD format)
- `start_time` (string): Start time (HH:MM format)
- `end_time` (string): End time (HH:MM format)
- `budget` (number): Event budget in dollars
- `target_demographic` (string): Who the event is for

### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "type": "notice",
      "description": "NOTICE: Proposed budget of $1500 is 95.7% above historical average of $766.67. Consider reviewing justification.",
      "recommendation": "Review and adjust as needed"
    },
    {
      "type": "ok",
      "description": "Consider dates to avoid conflicts with other major events.",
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

## Testing Methods

### Method 1: Using Thunder Client (VS Code Extension)
1. Install Thunder Client extension in VS Code
2. Click the Thunder Client icon on the left sidebar
3. Create new request
4. Set method to **POST**
5. Enter URL: `http://localhost:3001/api/ai/conflict-check`
6. Go to Body tab, select "JSON" type
7. Paste the request body above
8. Click Send

### Method 2: Using PowerShell
```powershell
$body = @{
  school_id = 1
  event_name = "Spring Festival"
  event_type = "festival"
  event_date = "2025-04-15"
  start_time = "09:00"
  end_time = "15:00"
  budget = 1500
  target_demographic = "All students"
} | ConvertTo-Json

Invoke-WebRequest `
  -Uri "http://localhost:3001/api/ai/conflict-check" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body `
  -UseBasicParsing | Select-Object -ExpandProperty Content
```

### Method 3: Using cURL (Bash/Git Bash)
```bash
curl -X POST http://localhost:3001/api/ai/conflict-check \
  -H "Content-Type: application/json" \
  -d '{
    "school_id": 1,
    "event_name": "Spring Festival",
    "event_type": "festival",
    "event_date": "2025-04-15",
    "start_time": "09:00",
    "end_time": "15:00",
    "budget": 1500,
    "target_demographic": "All students"
  }'
```

## Response Classification

The endpoint classifies issues into four levels:

| Type | Meaning | Action |
|------|---------|--------|
| `critical` | Immediate action required | Stop and fix before proceeding |
| `warning` | Attention needed | Review and adjust as needed |
| `notice` | Minor concern | Informational, optional adjustment |
| `ok` | No issues | Proceed normally |

## Mock Mode vs Production Mode

### Mock Mode (Default)
- **When:** No database or OpenAI API key available
- **Features:** Uses test data and generates mock AI responses
- **Setup:** Just run `npm run server` after `npm install`

### Production Mode
- **When:** MySQL database and OpenAI API key configured in `.env`
- **Features:** Real database queries, real AI analysis, proper logging
- **Setup:** See [SETUP.md](./SETUP.md)

## Testing Different Scenarios

### Test 1: High Budget Alert
```json
{
  "school_id": 1,
  "event_name": "Expensive Gala",
  "event_type": "gala",
  "event_date": "2025-05-20",
  "start_time": "18:00",
  "end_time": "22:00",
  "budget": 5000,
  "target_demographic": "Faculty and donors"
}
```

### Test 2: Low Budget Alert
```json
{
  "school_id": 1,
  "event_name": "Quick Lunch",
  "event_type": "lunch",
  "event_date": "2025-04-18",
  "start_time": "12:00",
  "end_time": "13:00",
  "budget": 100,
  "target_demographic": "Staff"
}
```

### Test 3: Normal Budget
```json
{
  "school_id": 1,
  "event_name": "Field Day",
  "event_type": "sports",
  "event_date": "2025-05-30",
  "start_time": "09:00",
  "end_time": "14:00",
  "budget": 750,
  "target_demographic": "All grades"
}
```

## Troubleshooting

### Issue: Connection refused on port 3001
**Solution:** Make sure the server is running (`npm run server`)

### Issue: Empty response from Thunder Client
**Solution:** 
- Check that the URL is correct: `http://localhost:3001/api/ai/conflict-check`
- Verify the method is POST
- Ensure Body is JSON format
- Check server console for errors

### Issue: "Cannot connect to database"
**Solution:** This is normal in mock mode. If you need real database:
1. Install MySQL Server
2. Update `.env` with correct credentials
3. Run SQL scripts from SETUP.md
4. Restart server

### Issue: OpenAI API errors
**Solution:** 
- In mock mode: The server automatically uses mock responses (no error)
- In production: Verify OPENAI_API_KEY is valid in `.env`
