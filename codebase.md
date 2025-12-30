# Dockerfile

```
FROM node:18-slim

# Install FFmpeg
RUN apt-get update && \
    apt-get install -y ffmpeg && \
    rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Create downloads directory
RUN mkdir -p downloads

# Expose port
EXPOSE 3000

# Start command
CMD ["node", "src/server.js"]

```

# downloads/alkasstvsports_2025-12-29T21-32-45-053Z.mp4

This is a binary file of the type: Binary

# package.json

```json
{
  "name": "tiktok-web",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "description": "",
  "dependencies": {
    "axios": "^1.13.2",
    "axios-cookiejar-support": "^6.0.5",
    "cors": "^2.8.5",
    "dotenv": "^17.2.3",
    "express": "^5.2.1",
    "fluent-ffmpeg": "^2.1.3",
    "serve-index": "^1.9.1",
    "tough-cookie": "^6.0.0"
  }
}

```

# public/downloads.html

```html
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Downloads - TikTok Recorder</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
            background-color: #f4f4f9;
            color: #333;
            padding: 2rem;
            max-width: 800px;
            margin: 0 auto;
        }

        h1 {
            text-align: center;
            color: #fe2c55;
            margin-bottom: 2rem;
        }

        .nav-link {
            display: block;
            margin-bottom: 1rem;
            color: #666;
            text-decoration: none;
        }

        .nav-link:hover {
            text-decoration: underline;
        }

        table {
            width: 100%;
            background: white;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            border-collapse: collapse;
            overflow: hidden;
        }

        th,
        td {
            text-align: left;
            padding: 15px;
            border-bottom: 1px solid #eee;
        }

        th {
            background-color: #f8f9fa;
            font-weight: 600;
        }

        tr:last-child td {
            border-bottom: none;
        }

        .btn {
            padding: 5px 10px;
            border-radius: 5px;
            text-decoration: none;
            font-size: 14px;
            cursor: pointer;
            border: none;
            margin-right: 5px;
        }

        .btn-download {
            background-color: #28a745;
            color: white;
        }

        .btn-delete {
            background-color: #dc3545;
            color: white;
        }

        .btn:hover {
            opacity: 0.9;
        }
    </style>
</head>

<body>
    <a href="/" class="nav-link">← Back to Recorder</a>
    <h1>Recorded Videos</h1>

    <table>
        <thead>
            <tr>
                <th>Filename</th>
                <th>Size</th>
                <th>Date</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody id="filesTableBody">
            <!-- Files will be populated here -->
        </tbody>
    </table>

    <script>
        const API_URL = '/api/files';

        function formatBytes(bytes, decimals = 2) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const dm = decimals < 0 ? 0 : decimals;
            const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
        }

        function formatDate(dateString) {
            return new Date(dateString).toLocaleString();
        }

        async function fetchFiles() {
            try {
                const response = await fetch(API_URL);
                const files = await response.json();
                renderTable(files);
            } catch (error) {
                console.error('Error fetching files:', error);
            }
        }

        async function deleteFile(filename) {
            if (!confirm(`Are you sure you want to delete ${filename}?`)) return;

            try {
                const response = await fetch(`${API_URL}/${filename}`, {
                    method: 'DELETE'
                });
                if (response.ok) {
                    fetchFiles();
                } else {
                    alert('Failed to delete file');
                }
            } catch (error) {
                console.error('Error deleting file:', error);
            }
        }

        function renderTable(files) {
            const tbody = document.getElementById('filesTableBody');
            tbody.innerHTML = '';

            if (files.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center">No recordings found</td></tr>';
                return;
            }

            files.forEach(file => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${file.filename}</td>
                    <td>${formatBytes(file.size)}</td>
                    <td>${formatDate(file.date)}</td>
                    <td>
                        <a href="/downloads/${file.filename}" class="btn btn-download" download>Download</a>
                        <button class="btn btn-delete" onclick="deleteFile('${file.filename}')">Delete</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        fetchFiles();
    </script>
</body>

</html>
```

# public/index.html

```html
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TikTok Live Recorder</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
            background-color: #f4f4f9;
            color: #333;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
        }

        .container {
            background: white;
            padding: 2rem;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            width: 100%;
            max-width: 500px;
        }

        h1 {
            text-align: center;
            margin-bottom: 1.5rem;
            color: #fe2c55;
            /* TikTok Red */
        }

        .input-group {
            display: flex;
            gap: 10px;
            margin-bottom: 2rem;
        }

        input[type="text"] {
            flex: 1;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 16px;
        }

        button {
            background-color: #fe2c55;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.3s;
        }

        button:hover {
            background-color: #e02045;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th,
        td {
            text-align: left;
            padding: 12px;
            border-bottom: 1px solid #eee;
        }

        th {
            color: #666;
            font-weight: 600;
        }

        .status-recording {
            color: #28a745;
            font-weight: bold;
        }

        .status-waiting {
            color: #ffc107;
            font-weight: bold;
        }

        .delete-btn {
            background: none;
            border: none;
            color: #999;
            cursor: pointer;
            padding: 5px;
        }

        .delete-btn:hover {
            color: #fe2c55;
        }

        .downloads-link {
            display: block;
            text-align: center;
            margin-top: 1rem;
            color: #666;
            text-decoration: none;
        }

        .downloads-link:hover {
            text-decoration: underline;
        }
    </style>
</head>

<body>
    <div class="container">
        <h1>TikTok Recorder</h1>

        <div class="input-group">
            <input type="text" id="usernameInput" placeholder="Enter TikTok username">
            <button onclick="addUser()">Start Monitoring</button>
        </div>

        <table>
            <thead>
                <tr>
                    <th>User</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody id="userTableBody">
                <!-- Users will be populated here -->
            </tbody>
        </table>

        <a href="/downloads" target="_blank" class="downloads-link">View Downloads Folder</a>
    </div>

    <script>
        const API_URL = '/api/users';

        async function fetchUsers() {
            try {
                const response = await fetch(API_URL);
                const users = await response.json();
                renderTable(users);
            } catch (error) {
                console.error('Error fetching users:', error);
            }
        }

        async function addUser() {
            const input = document.getElementById('usernameInput');
            const username = input.value.trim();

            if (!username) return;

            try {
                await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username })
                });
                input.value = '';
                fetchUsers();
            } catch (error) {
                console.error('Error adding user:', error);
                alert('Failed to add user');
            }
        }

        async function removeUser(username) {
            if (!confirm(`Stop monitoring ${username}?`)) return;

            try {
                await fetch(`${API_URL}/${username}`, {
                    method: 'DELETE'
                });
                fetchUsers();
            } catch (error) {
                console.error('Error removing user:', error);
            }
        }

        async function stopUser(username) {
            try {
                await fetch(`${API_URL}/${username}/stop`, { method: 'POST' });
                fetchUsers();
            } catch (error) {
                console.error('Error stopping user:', error);
            }
        }

        async function restartUser(username) {
            try {
                await fetch(`${API_URL}/${username}/restart`, { method: 'POST' });
                fetchUsers();
            } catch (error) {
                console.error('Error restarting user:', error);
            }
        }

        function renderTable(users) {
            const tbody = document.getElementById('userTableBody');
            tbody.innerHTML = '';

            users.forEach(user => {
                const tr = document.createElement('tr');
                let statusClass = 'status-waiting';
                let statusText = 'Waiting...';

                if (user.isRecording) {
                    statusClass = 'status-recording';
                    statusText = 'Recording 🔴';
                } else if (user.isPaused) {
                    statusClass = 'status-waiting'; // Or a new class for paused
                    statusText = 'Paused ⏸️';
                }

                tr.innerHTML = `
                    <td>${user.username}</td>
                    <td class="${statusClass}">${statusText}</td>
                    <td>
                        <button onclick="restartUser('${user.username}')" title="Restart/Resume">🔄</button>
                        <button onclick="stopUser('${user.username}')" title="Stop/Pause">⏹️</button>
                        <button class="delete-btn" onclick="removeUser('${user.username}')" title="Remove">✕</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        // Initial fetch and polling
        fetchUsers();
        setInterval(fetchUsers, 5000); // Poll every 5 seconds
    </script>
</body>

</html>
```

# src/index.js

```js
const QueueManager = require('./queue_manager');

const users = process.argv.slice(2);

if (users.length === 0) {
    console.log("Usage: node src/index.js <username1> <username2> ...");
    process.exit(1);
}

const manager = new QueueManager(users);
manager.start();

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log("\nStopping...");
    manager.stop();
    process.exit(0);
});

```

# src/queue_manager.js

```js
const TikTokAPI = require('./tiktok_api');
const TikTokRecorder = require('./recorder');

class QueueManager {
    constructor(users = [], checkInterval = 60000) {
        this.users = users;
        this.checkInterval = checkInterval;
        this.api = new TikTokAPI();
        this.recorder = new TikTokRecorder();
        this.activeRecordings = new Map(); // user -> { stop, promise }
        this.pausedUsers = new Set();
        this.isRunning = false;
    }

    addUser(user) {
        if (!this.users.includes(user)) {
            this.users.push(user);
            console.log(`Added user ${user} to monitoring list.`);
            // Check immediately
            this.checkUser(user);
        }
    }

    removeUser(user) {
        this.users = this.users.filter(u => u !== user);
        if (this.activeRecordings.has(user)) {
            const { stop } = this.activeRecordings.get(user);
            stop();
            this.activeRecordings.delete(user);
            console.log(`Stopped recording and removed user ${user}.`);
        }
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log("Queue Manager started.");
        this.checkLoop();
    }

    stop() {
        this.isRunning = false;
        console.log("Queue Manager stopped.");
        // Optional: stop all recordings?
    }

    async checkLoop() {
        if (!this.isRunning) return;

        console.log("Checking users status...");
        for (const user of this.users) {
            await this.checkUser(user);
        }

        setTimeout(() => this.checkLoop(), this.checkInterval);
    }

    async checkUser(user) {
        if (this.pausedUsers.has(user)) {
            return;
        }

        if (this.activeRecordings.has(user)) {
            // Already recording
            return;
        }

        try {
            const roomId = await this.api.getRoomIdFromUser(user);
            if (!roomId) return;

            const isAlive = await this.api.isRoomAlive(roomId);
            if (isAlive) {
                console.log(`User ${user} is LIVE! Starting recording...`);
                const liveUrl = await this.api.getLiveUrl(roomId);

                if (liveUrl) {
                    const { promise, stop } = this.recorder.startRecording(liveUrl, user);
                    const startTime = Date.now();

                    this.activeRecordings.set(user, { stop, promise, startTime });

                    promise
                        .then((outputPath) => {
                            console.log(`Recording finished for ${user}: ${outputPath}`);
                        })
                        .catch((err) => {
                            console.error(`Recording error for ${user}:`, err.message);
                        })
                        .finally(() => {
                            this.activeRecordings.delete(user);
                            console.log(`Removed ${user} from active recordings.`);
                        });
                }
            }
        } catch (error) {
            console.error(`Error checking ${user}:`, error.message);
        }
    }

    stopRecording(user) {
        if (this.activeRecordings.has(user)) {
            const { stop } = this.activeRecordings.get(user);
            stop();
            this.activeRecordings.delete(user);
            console.log(`Stopped recording for ${user} (User request).`);
        }
        this.pausedUsers.add(user);
        console.log(`User ${user} paused.`);
    }

    restartRecording(user) {
        this.pausedUsers.delete(user);
        console.log(`User ${user} resumed.`);

        if (this.activeRecordings.has(user)) {
            const { stop } = this.activeRecordings.get(user);
            stop();
            this.activeRecordings.delete(user);
            console.log(`Restarting recording for ${user}...`);
        }

        // Trigger immediate check
        this.checkUser(user);
    }

    getStatus() {
        return this.users.map(user => {
            const recording = this.activeRecordings.get(user);
            return {
                username: user,
                isRecording: !!recording,
                startTime: recording ? recording.startTime : null,
                isPaused: this.pausedUsers.has(user)
            };
        });
    }
}

module.exports = QueueManager;

```

# src/recorder.js

```js
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

class TikTokRecorder {
    constructor(outputDir = 'downloads') {
        this.outputDir = outputDir;
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    startRecording(liveUrl, username) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `${username}_${timestamp}.mp4`;
        const outputPath = path.join(this.outputDir, filename);

        console.log(`Starting recording for ${username} to ${outputPath}`);

        let command;
        const promise = new Promise((resolve, reject) => {
            command = ffmpeg(liveUrl)
                .inputOptions([
                    '-headers', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.127 Safari/537.36',
                    '-rw_timeout', '15000000', // 15 seconds timeout
                ])
                .outputOptions([
                    '-c', 'copy', // Copy stream without re-encoding
                    '-bsf:a', 'aac_adtstoasc', // Fix audio stream
                ])
                .output(outputPath)
                .on('start', (commandLine) => {
                    console.log('Spawned Ffmpeg with command: ' + commandLine);
                })
                .on('error', (err) => {
                    console.error('Error:', err.message);
                    reject(err);
                })
                .on('end', () => {
                    console.log('Recording finished!');
                    resolve(outputPath);
                });

            command.run();
        });

        return {
            promise,
            stop: () => {
                if (command) {
                    command.kill('SIGINT');
                }
            }
        };
    }
}

module.exports = TikTokRecorder;

```

# src/server.js

```js
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const QueueManager = require('./queue_manager');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use('/downloads', express.static(path.join(__dirname, '../downloads')));

// Initialize QueueManager
const manager = new QueueManager();
manager.start();

// API Routes

// Get all users and their status
app.get('/api/users', (req, res) => {
    res.json(manager.getStatus());
});

// Add a user to monitor
app.post('/api/users', (req, res) => {
    const { username } = req.body;
    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }
    manager.addUser(username);
    res.json({ message: `User ${username} added` });
});

// Remove a user
app.delete('/api/users/:username', (req, res) => {
    const { username } = req.params;
    manager.removeUser(username);
    res.json({ message: `User ${username} removed` });
});

// Stop recording for a user
app.post('/api/users/:username/stop', (req, res) => {
    const { username } = req.params;
    manager.stopRecording(username);
    res.json({ message: `Recording stopped for ${username}` });
});

// Restart recording for a user
app.post('/api/users/:username/restart', (req, res) => {
    const { username } = req.params;
    manager.restartRecording(username);
    res.json({ message: `Recording restarted for ${username}` });
});

// Serve downloads page
app.get('/downloads', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/downloads.html'));
});

// File Management API

// List files
app.get('/api/files', (req, res) => {
    const downloadsDir = path.join(__dirname, '../downloads');
    fs.readdir(downloadsDir, (err, files) => {
        if (err) {
            return res.status(500).json({ error: 'Unable to scan directory' });
        }

        const fileInfos = files
            .filter(file => file.endsWith('.mp4'))
            .map(file => {
                const stats = fs.statSync(path.join(downloadsDir, file));
                return {
                    filename: file,
                    size: stats.size,
                    date: stats.mtime
                };
            })
            .sort((a, b) => b.date - a.date); // Sort by date desc

        res.json(fileInfos);
    });
});

// Delete file
app.delete('/api/files/:filename', (req, res) => {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../downloads', filename);

    // Basic security check to prevent directory traversal
    if (filename.includes('..') || filename.includes('/')) {
        return res.status(400).json({ error: 'Invalid filename' });
    }

    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        res.json({ message: `File ${filename} deleted` });
    } else {
        res.status(404).json({ error: 'File not found' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log("\nStopping server...");
    manager.stop();
    process.exit(0);
});

```

# src/test_api.js

```js
const TikTokAPI = require('./tiktok_api');

async function main() {
    const api = new TikTokAPI();
    const user = process.argv[2] || 'tiktok'; // Default to 'tiktok' official account

    console.log(`Testing for user: ${user}`);

    try {
        const roomId = await api.getRoomIdFromUser(user);
        console.log(`Room ID for ${user}: ${roomId}`);

        if (roomId) {
            console.log("Attempting to get Live URL...");
            const liveUrl = await api.getLiveUrl(roomId);
            if (liveUrl) {
                console.log(`Live URL: ${liveUrl}`);
            } else {
                console.log("User is likely not live or no stream URL found.");
            }
        }
    } catch (error) {
        console.error("Test failed:", error.message);
    }
}

main();

```

# src/test_recorder.js

```js
const TikTokAPI = require('./tiktok_api');
const TikTokRecorder = require('./recorder');

async function main() {
    const api = new TikTokAPI();
    const recorder = new TikTokRecorder();
    const user = process.argv[2] || 'tiktok';

    console.log(`Testing recorder for user: ${user}`);

    try {
        const roomId = await api.getRoomIdFromUser(user);
        console.log(`Room ID: ${roomId}`);

        const isAlive = await api.isRoomAlive(roomId);
        console.log(`Is Room Alive? ${isAlive}`);

        if (isAlive) {
            const liveUrl = await api.getLiveUrl(roomId);
            console.log(`Live URL: ${liveUrl}`);

            if (liveUrl) {
                console.log("Starting recording for 10 seconds...");
                const { promise, stop } = recorder.startRecording(liveUrl, user);

                // Stop after 10 seconds
                setTimeout(() => {
                    console.log("Stopping recording...");
                    stop();
                }, 10000);

                try {
                    const outputPath = await promise;
                    console.log(`Recording saved to: ${outputPath}`);
                } catch (err) {
                    if (err.message.includes('SIGKILL')) {
                        console.log("Recording stopped successfully.");
                    } else {
                        console.error("Recording error:", err);
                    }
                }
            } else {
                console.log("No live URL found.");
            }
        }
    } catch (error) {
        console.error("Test failed:", error.message);
    }
}

main();

```

# src/tiktok_api.js

```js
const axios = require('axios');
const { wrapper } = require('axios-cookiejar-support');
const { CookieJar } = require('tough-cookie');

class TikTokAPI {
    constructor(cookies = []) {
        this.jar = new CookieJar();
        this.client = wrapper(axios.create({
            jar: this.jar,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.127 Safari/537.36",
                "Referer": "https://www.tiktok.com/",
            }
        }));

        this.BASE_URL = "https://www.tiktok.com";
        this.WEBCAST_URL = "https://webcast.tiktok.com";
        this.TIKREC_API = "https://tikrec.com";

        if (cookies && Array.isArray(cookies)) {
            cookies.forEach(cookie => {
                this.jar.setCookieSync(`${cookie.name}=${cookie.value}`, this.BASE_URL);
            });
        }
    }

    async getRoomIdFromUser(user) {
        try {
            // Step 1: Get signed URL from tikrec
            const signResponse = await this.client.get(`${this.TIKREC_API}/tiktok/room/api/sign`, {
                params: { unique_id: user }
            });

            if (!signResponse.data || !signResponse.data.signed_path) {
                throw new Error("Failed to get signed path from tikrec");
            }

            const signedUrl = `${this.BASE_URL}${signResponse.data.signed_path}`;

            // Step 2: Get room ID from TikTok
            const response = await this.client.get(signedUrl);
            const data = response.data;

            if (!data) {
                throw new Error("Empty response from TikTok");
            }

            const roomId = data.data?.user?.roomId;
            if (!roomId) {
                throw new Error("Room ID not found in response");
            }

            return roomId;
        } catch (error) {
            console.error("Error getting room ID:", error.message);
            throw error;
        }
    }

    async isRoomAlive(roomId) {
        try {
            const url = `${this.WEBCAST_URL}/webcast/room/check_alive/?aid=1988&region=CH&room_ids=${roomId}&user_is_login=true`;
            const response = await this.client.get(url);
            const data = response.data;

            if (!data.data || data.data.length === 0) {
                return false;
            }

            return data.data[0].alive || false;
        } catch (error) {
            console.error("Error checking if room is alive:", error.message);
            return false;
        }
    }

    async getLiveUrl(roomId) {
        try {
            const url = `${this.WEBCAST_URL}/webcast/room/info/?aid=1988&room_id=${roomId}`;
            const response = await this.client.get(url);
            const data = response.data;

            if (data.data?.status_code === 4003110) {
                throw new Error("Live restriction (Age restricted or region blocked)");
            }

            const streamUrlData = data.data?.stream_url;
            if (!streamUrlData) {
                throw new Error("Stream URL data not found");
            }

            const sdkDataStr = streamUrlData.live_core_sdk_data?.pull_data?.stream_data;

            if (!sdkDataStr) {
                // Fallback to legacy URLs
                console.warn("No SDK stream data found, falling back to legacy URLs");
                return streamUrlData.flv_pull_url?.FULL_HD1 ||
                    streamUrlData.flv_pull_url?.HD1 ||
                    streamUrlData.flv_pull_url?.SD2 ||
                    streamUrlData.flv_pull_url?.SD1 ||
                    streamUrlData.rtmp_pull_url;
            }

            const sdkData = JSON.parse(sdkDataStr).data;
            const qualities = streamUrlData.live_core_sdk_data?.pull_data?.options?.qualities || [];

            if (!qualities.length) {
                return null;
            }

            // Map qualities to find the best one
            const levelMap = {};
            qualities.forEach(q => {
                levelMap[q.sdk_key] = q.level;
            });

            let bestLevel = -1;
            let bestFlv = null;

            for (const [sdkKey, entry] of Object.entries(sdkData)) {
                const level = levelMap[sdkKey] || -1;
                if (level > bestLevel) {
                    bestLevel = level;
                    bestFlv = entry.main?.flv;
                }
            }

            return bestFlv;

        } catch (error) {
            console.error("Error getting Live URL:", error.message);
            throw error;
        }
    }
}

module.exports = TikTokAPI;

```

