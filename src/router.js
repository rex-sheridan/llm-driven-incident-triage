/**
 * Real PagerDuty Router
 * 
 * Sends event to PagerDuty Events API V2.
 */

const ROUTING_KEY = process.env.PAGERDUTY_ROUTING_KEY;

async function triggerPagerDuty(details) {
    console.log("\n[PAGERDUTY] Sending Alert...");

    const severityMap = {
        "SEV-1": "critical",
        "SEV-2": "error",
        "SEV-3": "warning",
        "SEV-INFO": "info"
    };

    const pdSeverity = severityMap[details.details.suggestedSeverity] || "info";

    const payload = {
        routing_key: ROUTING_KEY,
        event_action: "trigger",
        dedup_key: `log-triage-${Date.now()}`, // Simple dedup key
        payload: {
            summary: details.title,
            severity: pdSeverity,
            source: "llm-triage-bot",
            custom_details: {
                reasoning: details.details.reasoning,
                original_log: details.original_log
            }
        }
    };

    try {
        const response = await fetch("https://events.pagerduty.com/v2/enqueue", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const txt = await response.text();
            throw new Error(`PagerDuty API Error: ${response.status} - ${txt}`);
        }

        const data = await response.json();
        console.log(`[PAGERDUTY] Alert sent successfully! Dedup Key: ${data.dedup_key}\n`);
        return true;

    } catch (e) {
        console.error(`[PAGERDUTY] Failed to trigger alert: ${e.message}`);
        return false;
    }
}

module.exports = { triggerPagerDuty };
