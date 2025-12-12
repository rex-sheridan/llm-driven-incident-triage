/**
 * Real Log Analyzer using Ollama
 * 
 * Calls the local Ollama API to analyze logs using llama3:8b.
 */

async function analyzeLog(logObject) {
  console.log("Analyzying log with Ollama (llama3:8b):", JSON.stringify(logObject));

  const prompt = `
You are an expert SRE / Incident Responder. Analyze the following log entry and provide a JSON response.
Do NOT output any markdown, only raw JSON.

Log Entry:
${JSON.stringify(logObject)}

Determine the severity based on these guidelines:
- SEV-1: Critical infrastructure failure, data loss, total outage.
- SEV-2: Major feature failure, partial outage, high error rate.
- SEV-3: Minor issue, non-critical bug.
- SEV-INFO: Informational, benign, routine operation.

Output Format:
{
  "summary": "Brief description of the event",
  "suggestedSeverity": "SEV-...",
  "reasoning": "Why you chose this severity"
}
`;

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3:8b",
        prompt: prompt,
        stream: false,
        format: "json"
      })
    });

    const data = await response.json();
    const result = JSON.parse(data.response);

    return result;
  } catch (error) {
    console.error("Ollama Analysis Failed:", error.message);
    // Fallback to safe default
    return {
      summary: "Analysis failed",
      suggestedSeverity: "SEV-3",
      reasoning: "LLM unreachable or error parsing response."
    };
  }
}

module.exports = { analyzeLog };
