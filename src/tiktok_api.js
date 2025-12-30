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
