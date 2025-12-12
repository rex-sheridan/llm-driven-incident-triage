/**
 * Triage Engine
 * 
 * Determines if a pageduty incident should be triggered based on analysis.
 */

function determineSeverity(analysisResult) {
    const sev = analysisResult.suggestedSeverity;

    // Simple mapping: SEV-1 and SEV-2 trigger pages.
    const shouldPage = (sev === "SEV-1" || sev === "SEV-2");

    return {
        severity: sev,
        shouldPage: shouldPage
    };
}

module.exports = { determineSeverity };
