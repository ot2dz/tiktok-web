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
