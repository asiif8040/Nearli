export interface ParsedInvite {
  code: string;
  token: string;
}

/**
 * Extracts a clean room code and invite token from either raw inputs or a pasted NEARLI invite URL.
 */
export function parseInviteInput(
  rawCodeOrUrl: string,
  rawTokenOrUrl = ""
): ParsedInvite {
  let code = "";
  let token = rawTokenOrUrl.trim();

  const tryParseUrl = (value: string): ParsedInvite | null => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (!/^(https?:\/\/|\/room\/)/i.test(trimmed) && !trimmed.includes("/room/")) {
      return null;
    }
    try {
      const normalized = trimmed.startsWith("http")
        ? trimmed
        : trimmed.startsWith("/")
          ? `https://nearli.local${trimmed}`
          : `https://${trimmed}`;
      const url = new URL(normalized);
      const match = url.pathname.match(/\/room\/([A-Za-z0-9_-]+)/i);
      const extractedCode = match ? match[1].toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
      const extractedToken = url.searchParams.get("token")?.trim() || "";
      return { code: extractedCode, token: extractedToken };
    } catch {
      return null;
    }
  };

  const fromCodeField = tryParseUrl(rawCodeOrUrl);
  if (fromCodeField) {
    code = fromCodeField.code;
    if (fromCodeField.token) token = fromCodeField.token;
  } else {
    code = rawCodeOrUrl.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  const fromTokenField = tryParseUrl(token);
  if (fromTokenField) {
    if (!code && fromTokenField.code) code = fromTokenField.code;
    if (fromTokenField.token) token = fromTokenField.token;
  }

  return { code, token };
}

export function buildInviteUrl(origin: string, code: string, token: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const cleanCode = code.trim().toUpperCase();
  return `${cleanOrigin}/room/${encodeURIComponent(cleanCode)}?token=${encodeURIComponent(token)}`;
}
