import axios from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

class TikTokAPI {
    constructor() {
        this.jar = new CookieJar();
        this.client = wrapper(axios.create({
            jar: this.jar,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.127 Safari/537.36',
                'Referer': 'https://www.tiktok.com/'
            }
        }));
    }

    async getRoomIdFromUser(username) {
        try {
            // Use tikrec.com to get signed URL (bypassing X-Bogus for now)
            const tikrecUrl = `https://tikrec.com/api/v1/room_id_sign/${username}`;
            const tikrecResponse = await this.client.get(tikrecUrl);

            if (!tikrecResponse.data || !tikrecResponse.data.data || !tikrecResponse.data.data.url) {
                console.error(`Could not get signed URL for ${username}`);
                return null;
            }

            const signedUrl = tikrecResponse.data.data.url;

            // Now fetch the actual room ID from TikTok using the signed URL
            const response = await this.client.get(signedUrl);
            const data = response.data;

            if (data && data.data && data.data.user && data.data.user.roomId) {
                return data.data.user.roomId;
            }
            return null;
        } catch (error) {
            console.error(`Error getting room ID for ${username}:`, error.message);
            return null;
        }
    }

    async isRoomAlive(roomId) {
        try {
            const url = `https://webcast.tiktok.com/webcast/room/check_alive/?aid=1988&region=CH&room_ids=${roomId}&user_is_login=true`;
            const response = await this.client.get(url);
            const data = response.data;

            if (data && data.data && data.data.length > 0) {
                return data.data[0].alive;
            }
            return false;
        } catch (error) {
            console.error(`Error checking if room ${roomId} is alive:`, error.message);
            return false;
        }
    }

    async getLiveUrl(roomId) {
        try {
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

export default TikTokAPI;
