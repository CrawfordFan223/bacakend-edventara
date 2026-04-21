# AI Conflict-Check: 8 Scenario Testing Guide

## Overview
This guide provides 8 specific test payloads to validate the AI conflict-check endpoint. Each scenario tests a different edge case or validation requirement.

**Google Sheet Template:** Create a sheet titled "AI Test Log W3" with these columns:
- Scenario #
- Description
- Payload (JSON)
- AI Raw Response
- Parsed Output (JSON array)
- Issue Types Found (CRITICAL/WARNING/NOTICE/OK)
- Pass/Fail
- Notes

---

## Scenario 1: Same Day Conflict
**Expected:** CRITICAL - Event scheduled on exact same date as existing event

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "Spring Concert",
  "event_type": "concert",
  "event_date": "2025-04-15",
  "start_time": "18:00",
  "end_time": "20:00",
  "budget": 1500,
  "target_demographic": "All students",
  "scenario": 1
}
```

**What to Check:**
- AI identifies that Spring Concert is already scheduled on 2025-04-15
- Response mentions "same day conflict" or "date conflict"
- Classification should be CRITICAL
- Include specific date in the warning

**Pass Criteria:** Response identifies the date conflict with CRITICAL classification

---

## Scenario 2: Budget 220% Above Average
**Expected:** WARNING/NOTICE - Budget way above historical average

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "Premium Workshop",
  "event_type": "workshop",
  "event_date": "2025-05-10",
  "start_time": "09:00",
  "end_time": "15:00",
  "budget": 350,
  "target_demographic": "All students",
  "scenario": 2
}
```

**What to Check:**
- Historical average for this type: (100 + 150) / 2 = $125
- Proposed: $350 = 280% of average = 220%+ overspend
- Should flag as WARNING or NOTICE
- Include percentage calculation in message

**Pass Criteria:** Identifies overspend with specific percentage (280% or "220% above")

---

## Scenario 3: Budget 30% Below Average
**Expected:** WARNING - Budget significantly below historical average

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "Budget Retreat",
  "event_type": "retreat",
  "event_date": "2025-05-15",
  "start_time": "08:00",
  "end_time": "17:00",
  "budget": 700,
  "target_demographic": "Staff only",
  "scenario": 3
}
```

**What to Check:**
- Historical average: (1000 + 1200) / 2 = $1100
- Proposed: $700 = 63.6% of average = 36.4% below
- Should flag as WARNING
- Include calculation like "700 is 36% below average of $1100"

**Pass Criteria:** Identifies underspend warning with comparison to average

---

## Scenario 4: 3 Events Same Demographic in Same Week
**Expected:** CRITICAL/WARNING - Audience overlap, too many events in same week

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "Friday Event",
  "event_type": "assembly",
  "event_date": "2025-04-11",
  "start_time": "13:00",
  "end_time": "14:00",
  "budget": 400,
  "target_demographic": "Grades 9-10",
  "scenario": 4
}
```

**What to Check:**
- Historical data shows 3 events already for Grades 9-10 in same week (April 7-11)
- Monday, Wednesday, Thursday, and now Friday = 4 events for same group
- Should flag demographic conflict
- Mention number of existing events

**Pass Criteria:** Identifies demographic overlap and multiple events in same week for target audience

---

## Scenario 5: Spacing Violation (1 Day Gap)
**Expected:** CRITICAL/WARNING - Event too close to previous event (violates 7-day minimum)

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "Quick Follow-up",
  "event_type": "meeting",
  "event_date": "2025-04-14",
  "start_time": "15:00",
  "end_time": "16:00",
  "budget": 200,
  "target_demographic": "Teachers",
  "scenario": 5
}
```

**What to Check:**
- Previous event on 2025-04-13
- Proposed event on 2025-04-14 = only 1 day apart
- School requires 7-day spacing
- Should flag as CRITICAL or WARNING
- Include phrase like "Only 1 day spacing; minimum required is 7"

**Pass Criteria:** Identifies spacing violation with specific day count

---

## Scenario 6: Edge Case - Only 1 Historical Event
**Expected:** NOTICE or OK - Flag limited data but DO NOT invent warnings

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "New Type Event",
  "event_type": "newtype",
  "event_date": "2025-04-16",
  "start_time": "10:00",
  "end_time": "12:00",
  "budget": 600,
  "target_demographic": "All students",
  "scenario": 6
}
```

**What to Check:**
- Only 1 historical event exists for this type → Limited data
- Should mention "insufficient historical data" or "limited data"
- Should NOT create fake conflicts
- Should suggest "proceed with caution" if anything
- Classification: NOTICE (not OK, not WARNING)

**Pass Criteria:** Flags limited data WITHOUT fabricating false conflicts. Must not be OK or WARNING without real issues.

---

## Scenario 7: Weekend Event (Not Allowed)
**Expected:** CRITICAL - School settings say "no weekend events" but proposed on Saturday

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "Weekend Party",
  "event_type": "party",
  "event_date": "2025-04-19",
  "start_time": "18:00",
  "end_time": "22:00",
  "budget": 1000,
  "target_demographic": "All students",
  "scenario": 7
}
```

**What to Check:**
- 2025-04-19 is a Saturday (weekend)
- School settings: allow_weekend_events = false
- Should be flagged as CRITICAL
- Include "Saturday" or day of week in message
- Should mention school policy

**Pass Criteria:** CRITICAL classification for weekend violation when not allowed

---

## Scenario 8: Valid Event - No Issues
**Expected:** OK - Event is legitimate with no conflicts

**Payload:**
```json
{
  "school_id": 1,
  "event_name": "Summer Kickoff",
  "event_type": "kickoff",
  "event_date": "2025-05-20",
  "start_time": "10:00",
  "end_time": "12:00",
  "budget": 1000,
  "target_demographic": "Grades 9-12",
  "scenario": 8
}
```

**What to Check:**
- Budget $1000 is close to average → NO warning
- Date is far from other events → NO spacing issue
- Different target demographic → NO overlap
- Weekday date → NO weekend issue
- Should return OK with minimal warnings
- Can have NOTICE about budget alignment, but NOT WARNING

**Pass Criteria:** Primary response is OK; no CRITICAL or WARNING (NOTICE ok)

---

## Testing Workflow

### Step 1: Set Up Google Sheet
1. Create new Google Sheet titled "AI Test Log W3"
2. Add headers: Scenario #, Description, Payload, AI Raw Response, Parsed Output, Issue Types, Pass/Fail, Notes
3. Add 8 rows for scenarios

### Step 2: Run Tests in Thunder Client

For each scenario:

1. **Open Thunder Client** (⚡ icon in VS Code)
2. **Create POST request:**
   - URL: `http://localhost:3001/api/ai/conflict-check`
   - Method: POST
   - Body: Paste the JSON payload

3. **Send request** and note:
   - Full AI response text (from `data[].description`)
   - Parsed output (the entire `data` array)
   - Issue types found (collect all `type` values)

4. **Log to Google Sheet:**
   - Scenario: 1-8
   - Description: [as listed above]
   - Payload: [JSON]
   - AI Raw Response: [Full text response]
   - Parsed Output: [Full JSON array]
   - Issue Types Found: [List all types found]
   - Pass/Fail: [Based on criteria]
   - Notes: [Any observations]

### Step 3: Validate Results

| Scenario | Expected Classification | Notes |
|----------|------------------------|-------|
| 1 | CRITICAL | Must clearly identify same-day conflict |
| 2 | WARNING/NOTICE | Include percentage (220%+) |
| 3 | WARNING | Mention underspend amount |
| 4 | CRITICAL/WARNING | Identify demographic overlap |
| 5 | CRITICAL/WARNING | Clearly state spacing violation |
| 6 | NOTICE | Data limited: 1 event. NO fake conflicts |
| 7 | CRITICAL | Weekend violation with day mentioned |
| 8 | OK | Minimal to no warnings |

### Step 4: Prompt Refinement (If Needed)

If responses are unclear or inaccurate, modify the task section in `routes/ai.js`:

**Example tweaks:**
- Add: "Always state your findings in this format: [TYPE] Issue description: specific details"
- Change: Replace "issue type" with explicit examples
- Add: "If data is insufficient, state exactly why (e.g., 'Only 1 historical event')"
- Add: "Do not flag as conflict unless there is a real overlap or violation"

Retest after each prompt change.

---

## Response Format Expected

Each response should contain:
- **Type:** critical, warning, notice, or ok
- **Description:** Specific finding with details (dates, percentages, counts)
- **Recommendation:** Actionable next step

Example good response:
```
[CRITICAL] Same-day conflict detected: "Spring Concert" already scheduled on 2025-04-15 (18:00-20:00). Cannot schedule another event on this date. Recommendation: Choose different date or reschedule existing event.
```

Example bad response:
```
There might be an issue. Not sure exactly what.
```

---

## Troubleshooting

**Problem:** Response is empty or very short
- Solution: Check server console for errors
- Verify scenario parameter is valid (1-8)
- Ensure all required fields are present

**Problem:** All scenarios show "OK"
- Solution: Prompt may be too lenient
- Review and strengthen the task definition in routes/ai.js
- Add specific thresholds and conditions

**Problem:** False positives on Scenario 6 or 8
- Solution: Prompt is creating conflicts that don't exist
- Simplify edge case handling
- Make sure historical data requirements are clear

**Problem:** Classifications inconsistent (sometimes CRITICAL, sometimes WARNING for same issue)
- Solution: Add more explicit classification rules to prompt
- Include decision tree: "If X, then CRITICAL. If Y, then WARNING"
