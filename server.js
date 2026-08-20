const { exec } = require('child_process');
const path = require("path");
const express = require("express");
const WebSocket = require("ws");
const app = express();

const HTTPS_PORT = 8000;
const WS_PORT1 = 8888; // Video
const WS_PORT2 = 8889; // Audio

const wsServer1 = new WebSocket.Server({ port: WS_PORT1 });
const wsServer2 = new WebSocket.Server({ port: WS_PORT2 });

console.log(`Servers started. Video: ${WS_PORT1}, Audio: ${WS_PORT2}, Web: ${HTTPS_PORT}`);

// --- Heartbeat Logic ---
function heartbeat() { this.isAlive = true; }

const interval = setInterval(() => {
    [wsServer1, wsServer2].forEach(server => {
        server.clients.forEach((ws) => {
            if (ws.isAlive === false) return ws.terminate();
            ws.isAlive = false;
            ws.ping(); // Send a ping to the client
        });
    });
}, 30000); // Check every 30 seconds

// --- Video Socket ---
wsServer1.on("connection", (ws) => {
    ws.isAlive = true;
    ws.on('pong', heartbeat); // Client responded to ping
    console.log("Video Client Connected");

    // Open browser only once
    if (global.count !== 1) {
        exec("start http://localhost:8000/client");
        global.count = 1;
    }

    ws.on("message", (data) => {
        wsServer1.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    });

    ws.on("close", () => console.log("Video Client Disconnected"));
    ws.on("error", (err) => console.error("Video Socket Error:", err.message));
});

// --- Audio Socket ---
wsServer2.on("connection", (ws) => {
    ws.isAlive = true;
    ws.on('pong', heartbeat);
    console.log("Audio Client Connected");

    ws.on("message", (data) => {
        wsServer2.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    });

    ws.on("close", () => console.log("Audio Client Disconnected"));
    ws.on("error", (err) => console.error("Audio Socket Error:", err.message));
});

wsServer1.on('close', () => clearInterval(interval));

// --- Web Server ---
app.use(express.static("."));
app.get("/client", (req, res) => res.sendFile(path.resolve(__dirname, "./client.html")));

app.listen(HTTPS_PORT, "0.0.0.0", () => {
    console.log(`HTTP server listening at http://localhost:${HTTPS_PORT}`);
});