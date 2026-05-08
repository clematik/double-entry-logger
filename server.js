const express = require('express');
const crypto = require('crypto'); // Built-in Node tool for hashing
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

let ledgerValue = 0;
let auditLog = [];

// Simple Hash Function: Turns a string into a short scrambled code
function createHash(input) {
    return crypto.createHash('md5').update(input).digest('hex').substring(0, 8);
}

function addLog(action, value, user) {
    const entry = {
        time: new Date().toLocaleTimeString(),
        action: action,
        change: value,
        session: createHash(user + Date.now()) // Unique hash per click
    };
    auditLog.unshift(entry); // Put newest at the top
    if (auditLog.length > 15) auditLog.pop();
}

app.post('/login', (req, res) => {
    const rawUser = req.body.username || "ANONYMOUS";
    ledgerValue += 1;
    addLog("AUTH_FLOOD", "+1", rawUser);
    
    res.json({ 
        balance: ledgerValue, 
        logs: auditLog, 
        status: ledgerValue === 0 ? "SECURE" : "INTEGRITY_COMPROMISED" 
    });
});

app.post('/presence', (req, res) => {
    ledgerValue -= 1;
    addLog("SYS_PING", "-1", "SYSTEM_DAEMON");
    res.json({ balance: ledgerValue, logs: auditLog, status: ledgerValue === 0 ? "SECURE" : "INTEGRITY_COMPROMISED" });
});

app.listen(PORT, () => console.log(`Hacker Core Online: ${PORT}`));