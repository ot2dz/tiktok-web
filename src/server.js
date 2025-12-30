import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import QueueManager from './queue_manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
