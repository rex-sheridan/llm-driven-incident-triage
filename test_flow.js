const { execSync } = require('child_process');

function runTest(name, logObject) {
    console.log(`\n=== Running Test: ${name} ===`);
    const jsonStr = JSON.stringify(logObject).replace(/"/g, '\\"');
    try {
        const output = execSync(`node index.js --log "${jsonStr}"`, { encoding: 'utf-8' });
        console.log(output);
    } catch (e) {
        console.error("Execution failed:", e.message);
    }
}

// Test 1: Critical DB Error
runTest("Critical Database Error", {
    timestamp: "2025-03-17T12:00:05Z",
    level: "ERROR",
    message: "Primary database connection failed: timeout"
});

// Test 2: Benign Info Log
runTest("Benign Info Log", {
    timestamp: "2025-03-17T12:01:00Z",
    level: "INFO",
    message: "User logged in successfully"
});

// Test 3: Non-critical Error
runTest("App Error (Non-Critical)", {
    timestamp: "2025-03-17T12:02:30Z",
    level: "ERROR",
    message: "Failed to load user avatar image"
});
