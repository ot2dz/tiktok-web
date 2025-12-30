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
            // Fallback: Scrape the live page directly
            // This is more reliable than 3rd party APIs which go down
            const url = `https://www.tiktok.com/@${username}/live`;
            const response = await this.client.get(url);
            const html = response.data;

            // Look for roomId in the HTML
            // Pattern 1: "roomId":"1234567890"
            const match1 = html.match(/"roomId":"(\d+)"/);
            if (match1) {
                return match1[1];
            }

            // Pattern 2: "room_id":1234567890
            const match2 = html.match(/"room_id":(\d+)/);
            if (match2) {
                return match2[1];
            }

            // Pattern 3: "roomId": "1234567890" (with spaces)
            const match3 = html.match(/"roomId":\s*"(\d+)"/);
            if (match3) {
                return match3[1];
            }

            console.error(`Room ID not found in HTML for ${username}`);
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
            const url = `https://webcast.tiktok.com/webcast/room/info/?aid=1988&room_id=${roomId}`;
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
            let sdkData = {};
            if (sdkDataStr) {
                sdkData = JSON.parse(sdkDataStr).data;
            }

            const qualities = streamUrlData.live_core_sdk_data?.pull_data?.options?.qualities || [];

            if (!qualities.length) {
                // Fallback to legacy URLs if no qualities found
                return streamUrlData.flv_pull_url?.FULL_HD1 ||
                    streamUrlData.flv_pull_url?.HD1 ||
                    streamUrlData.flv_pull_url?.SD2 ||
                    streamUrlData.flv_pull_url?.SD1 ||
                    streamUrlData.rtmp_pull_url;
            }

            // Map qualities to find the best one
            const levelMap = {};
            qualities.forEach(q => {
                levelMap[q.sdk_key] = q.level;
            });

            let bestLevel = -1;
            let bestFlv = null;

            // If we have SDK data, use it to find the best FLV
            if (sdkData) {
                for (const [sdkKey, entry] of Object.entries(sdkData)) {
                    const level = levelMap[sdkKey] || -1;
                    if (level > bestLevel) {
                        bestLevel = level;
                        bestFlv = entry.main?.flv;
                    }
                }
            }

            if (bestFlv) return bestFlv;

            // Fallback if SDK parsing failed but we have qualities
            return streamUrlData.flv_pull_url?.FULL_HD1 || streamUrlData.rtmp_pull_url;

        } catch (error) {
            console.error("Error getting Live URL:", error.message);
            return null;
        }
    }
}

export default TikTokAPI;

