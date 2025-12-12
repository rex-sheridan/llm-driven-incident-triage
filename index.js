#!/usr/bin/env node

require('dotenv').config();
const minimist = require('minimist');
const { analyzeLog } = require('./src/analyzer');
const { determineSeverity } = require('./src/triage');
const { triggerPagerDuty } = require('./src/router');

async function main() {
    const args = minimist(process.argv.slice(2));
    const logInput = args.log;

    if (!logInput) {
        console.error("Error: Please provide a log entry using --log '<JSON_STRING>'");
        process.exit(1);
    }

    let logObject;
    try {
        logObject = JSON.parse(logInput);
    } catch (e) {
        console.error("Error: Failed to parse log JSON.");
        console.error(e.message);
        process.exit(1);
    }

    console.log("--- Incident Triage System ---");

    // 1. Analyze
    const analysis = await analyzeLog(logObject);

    // 2. Triage
    const triageResult = determineSeverity(analysis);
    console.log("Calculated Severity:", triageResult.severity);

    // 3. Route
    if (triageResult.shouldPage) {
        console.log("Action: High severity detected. Initiating PagerDuty protocol...");
        const incidentDetails = {
            title: analysis.summary,
            urgency: "high",
            details: analysis,
            original_log: logObject
        };
        await triggerPagerDuty(incidentDetails);
    } else {
        console.log("Action: No immediate PagerDuty response required.");
    }
}

main().catch(err => {
    console.error("Fatal Error:", err);
    process.exit(1);
});
