# LLM-Driven Incident Triage System

An automated incident triage service that ingests logs, uses a local LLM (Ollama) to analyze their severity, and routes critical incidents to PagerDuty.

## Features

- **Log Ingestion**: Accepts structured JSON logs via CLI or HTTP Batch Endpoint.
- **AI Analysis**: Uses specific prompts with a local LLM (`llama3:8b` via Ollama) to determine the nature of the event.
- **Smart Triage**: 
    - **SEV-1/SEV-2**: Triggers PagerDuty Alert.
    - **SEV-3/INFO**: Logs locally, no pager.
- **PagerDuty Integration**: Uses Events API V2.

## Prerequisites

1. **Node.js**: v14+ installed.
2. **Ollama**: Installed and running locally.
    - Ensure `llama3:8b` model is pulled: `ollama pull llama3:8b`
    - Run Ollama: `ollama serve`

## Installation

```bash
git clone <repository-url>
cd llm-incident-triage
npm install
```

## Usage

### 1. CLI Mode (Single Log)

Analyze a single log entry passed as a JSON string.

```bash
node index.js --log '{"timestamp": "2025-03-17T12:00:00Z", "level": "ERROR", "message": "Database connection timeout"}'
```

### 2. Server Mode (HTTP Batch)

Start the Express server:

```bash
node server.js
```

Send a batch of events (POST /events):

```bash
curl -X POST http://localhost:3000/events \
-H "Content-Type: application/json" \
-d '[
    {
        "timestamp": "2025-03-17T12:00:00Z",
        "level": "ERROR",
        "message": "Critical: Main payment gateway unresponsive"
    },
    {
        "timestamp": "2025-03-17T12:01:00Z",
        "level": "INFO",
        "message": "Scheduled maintenance started"
    }
]'
```

### Configuration

1. Create a `.env` file in the root directory:
   ```
   PAGERDUTY_ROUTING_KEY=your_integration_key_here
   ```
2. **LLM Model**: Configured in `src/analyzer.js` (default: `llama3:8b`).

## Project Structure

- `index.js`: CLI entry point.
- `server.js`: HTTP server entry point.
- `src/analyzer.js`: Interaction with Ollama API.
- `src/triage.js`: Severity mapping logic.
- `src/router.js`: PagerDuty API client.
