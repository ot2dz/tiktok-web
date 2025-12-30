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
