import axios from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

const jar = new CookieJar();
const client = wrapper(axios.create({
    jar,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.127 Safari/537.36',
        'Referer': 'https://www.tiktok.com/'
    }
}));

async function getRoomId(username) {
    try {
        console.log(`Fetching live page for ${username}...`);
        const url = `https://www.tiktok.com/@${username}/live`;
        const response = await client.get(url);
        const html = response.data;

        // Look for roomId in the HTML
        // Pattern 1: "roomId":"1234567890"
        const match1 = html.match(/"roomId":"(\d+)"/);
        if (match1) {
            console.log(`Found roomId (pattern 1): ${match1[1]}`);
            return match1[1];
        }

        // Pattern 2: "room_id":1234567890
        const match2 = html.match(/"room_id":(\d+)/);
        if (match2) {
            console.log(`Found roomId (pattern 2): ${match2[1]}`);
            return match2[1];
        }

        console.log("Room ID not found in HTML.");
        // console.log(html.substring(0, 1000)); // Debug
    } catch (error) {
        console.error("Error scraping:", error.message);
        if (error.response) {
            console.error("Status:", error.response.status);
        }
    }
}

getRoomId('alkasstvsports'); // Try a known live user or just a user
