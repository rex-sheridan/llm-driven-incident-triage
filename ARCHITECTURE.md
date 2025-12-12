# System Architecture

## Overview

The LLM-Driven Incident Triage System is designed to automate the initial analysis of system logs. It acts as an intelligent middleware between raw log streams and on-call alerting systems (PagerDuty).

## Components

1.  **Ingestion Layer**
    *   **CLI (`index.js`)**: Accepts single log entries via command line arguments.
    *   **HTTP Server (`server.js`)**: An Express.js application exposing `POST /events` for batch processing of log arrays.

2.  **Analysis Layer (`src/analyzer.js`)**
    *   Connects to a local **Ollama** instance via REST API.
    *   Uses the **Llama3:8b** model with a specialized prompt to act as an SRE.
    *   Outputs a structured JSON assessment containing a summary, reasoning, and suggested severity score.

3.  **Triage Engine (`src/triage.js`)**
    *   Deterministic logic that maps the LLM's suggested severity (SEV-1 to SEV-INFO) to actionable decisions.
    *   Filters out noise (SEV-3, INFO) to prevent alert fatigue.

4.  **Routing Layer (`src/router.js`)**
    *   Interfaces with the **PagerDuty Events API V2**.
    *   Maps internal severity levels to PagerDuty severity (critical, error, warning, info).
    *   Handles authentication via secure environment variables.

## Data Flow Diagram

```mermaid
graph TD
    subgraph "Ingestion Sources"
        CLI[CLI Input]
        HTTP["HTTP Client / Log Shipper"]
    end

    subgraph "Application Core"
        Ingest[Log Ingestion]
        Analyze[LLM Analyzer]
        Triage[Triage Engine]
        Router[PagerDuty Router]
    end

    subgraph "External Services"
        Ollama["Ollama (Local LLM)"]
        PD[PagerDuty API]
    end

    CLI --> Ingest
    HTTP -->|POST /events| Ingest
    
    Ingest -->|Log JSON| Analyze
    Analyze -->|Prompt| Ollama
    Ollama -->|Analysis JSON| Analyze
    
    Analyze -->|Analysis Result| Triage
    Triage -->|Severity Check| Router
    
    Router -- High Severity --> PD
    Router -. Low Severity .-> Ingest
```
