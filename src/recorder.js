```javascript
import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';

class TikTokRecorder {
    constructor() {
        // Ensure downloads directory exists
        this.downloadsDir = path.join(process.cwd(), 'downloads');
        if (!fs.existsSync(this.downloadsDir)) {
            fs.mkdirSync(this.downloadsDir);
        }
    }

    startRecording(streamUrl, username) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `${ username }_${ timestamp }.mp4`;
        const outputPath = path.join(this.downloadsDir, filename);

        console.log(`Starting recording for ${ username } to ${ outputPath } `);

        let command;
        const promise = new Promise((resolve, reject) => {
            command = ffmpeg(streamUrl)
                .inputOptions([
                    '-headers', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.127 Safari/537.36',
                    '-rw_timeout', '15000000' // 15 seconds timeout
                ])
                .outputOptions([
                    '-c', 'copy',
                    '-bsf:a', 'aac_adtstoasc'
                ])
                .output(outputPath)
                .on('start', (cmdLine) => {
                    console.log('Spawned Ffmpeg with command: ' + cmdLine);
                })
                .on('error', (err) => {
                    console.error(`Recording error for ${ username }: `, err.message);
                    reject(err);
                })
                .on('end', () => {
                    console.log(`Recording finished for ${ username }`);
                    resolve(outputPath);
                })
                .run();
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

export default TikTokRecorder;
```
