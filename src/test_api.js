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
