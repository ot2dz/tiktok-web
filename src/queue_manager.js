```javascript
import TikTokAPI from './tiktok_api.js';
import TikTokRecorder from './recorder.js';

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
            console.log(`Added user ${ user } to monitoring list.`);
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
            console.log(`Stopped recording and removed user ${ user }.`);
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
                console.log(`User ${ user } is LIVE! Starting recording...`);
                const liveUrl = await this.api.getLiveUrl(roomId);

                if (liveUrl) {
                    const { promise, stop } = this.recorder.startRecording(liveUrl, user);
                    const startTime = Date.now();

                    this.activeRecordings.set(user, { stop, promise, startTime });

                    promise
                        .then((outputPath) => {
                            console.log(`Recording finished for ${ user }: ${ outputPath } `);
                        })
                        .catch((err) => {
                            console.error(`Recording error for ${ user }: `, err.message);
                        })
                        .finally(() => {
                            this.activeRecordings.delete(user);
                            console.log(`Removed ${ user } from active recordings.`);
                        });
                }
            }
        } catch (error) {
            console.error(`Error checking ${ user }: `, error.message);
        }
    }

    stopRecording(user) {
        if (this.activeRecordings.has(user)) {
            const { stop } = this.activeRecordings.get(user);
            stop();
            this.activeRecordings.delete(user);
            console.log(`Stopped recording for ${ user }(User request).`);
        }
        this.pausedUsers.add(user);
        console.log(`User ${ user } paused.`);
    }

    restartRecording(user) {
        this.pausedUsers.delete(user);
        console.log(`User ${ user } resumed.`);

        if (this.activeRecordings.has(user)) {
            const { stop } = this.activeRecordings.get(user);
            stop();
            this.activeRecordings.delete(user);
            console.log(`Restarting recording for ${ user }...`);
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

export default QueueManager;
```
