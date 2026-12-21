import { env } from "../config/env.js";

const DEFAULT_STUN = [{ urls: "stun:stun.l.google.com:19302" }];

export async function generateIceServers(ttlSeconds = 3600): Promise<{
  iceServers: Array<{ urls: string | string[]; username?: string; credential?: string }>;
  turnEnabled: boolean;
}> {
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) {
    if (env.TURN_SERVER_URL && env.TURN_USERNAME && env.TURN_CREDENTIAL) {
      const urls = env.TURN_SERVER_URL.split(",")
        .map((u) => u.trim())
        .filter((u) => /^(turns?|stuns?):/i.test(u));
      if (urls.length > 0) {
        return {
          iceServers: [
            ...DEFAULT_STUN,
            {
              urls: urls.length === 1 ? urls[0] : urls,
              username: env.TURN_USERNAME,
              credential: env.TURN_CREDENTIAL,
            },
          ],
          turnEnabled: true,
        };
      }
    }
    return { iceServers: DEFAULT_STUN, turnEnabled: false };
  }

  const res = await fetch(
    `https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(
      env.TURN_KEY_ID
    )}/credentials/generate-ice-servers`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ttl: ttlSeconds }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Cloudflare TURN error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    iceServers?: Array<{ urls: string | string[]; username?: string; credential?: string }>;
  };

  const list = Array.isArray(data.iceServers) ? data.iceServers : [];
  return {
    iceServers: [...DEFAULT_STUN, ...list],
    turnEnabled: list.length > 0,
  };
}
