# Setup Guide

## Prerequisites

Before running the backend server, ensure you have the following installed:
- Node.js (v18 or higher)
- npm

## Installation

1. Install dependencies:
```bash
npm install
```

## Environment Setup

Create a `.env` file in the project root with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=edventara

# OpenAI Configuration (for real AI analysis - optional for testing)
OPENAI_API_KEY=sk-your-actual-api-key-here

# Server Port
PORT=3001
```

### Getting API Keys

#### OpenAI API Key
1. Go to https://platform.openai.com/account/api-keys
2. Create a new API key
3. Copy and paste into `.env` as `OPENAI_API_KEY`

#### Database Setup (MySQL)
1. Install MySQL Server if not already installed
2. Create a database called `edventara`:
```sql
CREATE DATABASE edventara;
USE edventara;
```

3. Create the required tables:
```sql
CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  school_id INT NOT NULL,
  event_name VARCHAR(255) NOT NULL,
  event_type VARCHAR(100),
  event_date DATE,
  start_time TIME,
  end_time TIME,
  budget DECIMAL(10, 2),
  target_demographic VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE school_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  school_id INT NOT NULL UNIQUE,
  min_event_spacing_days INT DEFAULT 7,
  budget_warning_threshold DECIMAL(10, 2) DEFAULT 1000,
  ai_sensitivity_level VARCHAR(50) DEFAULT 'medium',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_analysis_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  school_id INT NOT NULL,
  event_name VARCHAR(255),
  event_type VARCHAR(100),
  event_date DATE,
  start_time TIME,
  end_time TIME,
  budget DECIMAL(10, 2),
  target_demographic VARCHAR(255),
  prompt_sent LONGTEXT,
  ai_response LONGTEXT,
  warnings_flagged JSON,
  tokens_used INT,
  analysis_result JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Running the Server

### Development Mode
```bash
npm run server
```

The server will start on the port specified in `.env` (default: 3001).

### Expected Output
```
⚠ Database connection failed. Running in mock mode for testing.
Server running on port 3001
```

**Note:** If you haven't set up the MySQL database yet, the server will gracefully fall back to mock mode using test data. This is perfect for initial development and testing.

## Testing

See [TESTING.md](./TESTING.md) for endpoint testing instructions.
