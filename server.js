require('dotenv').config();
const express = require('express');
const { analyzeLog } = require('./src/analyzer');
const { determineSeverity } = require('./src/triage');
const { triggerPagerDuty } = require('./src/router');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.post('/events', async (req, res) => {
    const events = req.body;

    if (!Array.isArray(events)) {
        return res.status(400).json({ error: "Input must be a JSON array of log objects." });
    }

    console.log(`\n[SERVER] Received batch of ${events.length} events.`);

    const results = [];

    // Process sequentially to avoid overwhelming local LLM? 
    // Parallel is faster but might hit rate limits or race conditions on the LLM.
    // Let's do sequential for safety with local model.
    for (const logObject of events) {
        try {
            console.log(`[SERVER] Processing event: ${logObject.message}`);

            // 1. Analyze
            const analysis = await analyzeLog(logObject);

            // 2. Triage
            const triageResult = determineSeverity(analysis);

            // 3. Route
            let actionTaken = "none";
            if (triageResult.shouldPage) {
                const incidentDetails = {
                    title: analysis.summary,
                    urgency: "high",
                    details: analysis,
                    original_log: logObject
                };
                const sent = await triggerPagerDuty(incidentDetails);
                actionTaken = sent ? "pagerduty_triggered" : "pagerduty_failed";
            }

            results.push({
                original_log: logObject,
                severity: triageResult.severity,
                action: actionTaken
            });

        } catch (e) {
            console.error(`[SERVER] Error processing event: ${e.message}`);
            results.push({
                original_log: logObject,
                error: e.message
            });
        }
    }

    res.json({
        message: "Batch processed",
        processed_count: results.length,
        results: results
    });
});

app.listen(PORT, () => {
    console.log(`Incident Triage Server running on http://localhost:${PORT}`);
});
