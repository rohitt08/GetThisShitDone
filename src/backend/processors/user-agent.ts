export interface UserAgentParsed {
  browser: string;
  browserVersion: string;
  engine: string;
  os: string;
  deviceType: "Desktop" | "Mobile" | "Tablet" | "Bot";
  isBot: boolean;
}

export function parseUserAgent(ua: string): UserAgentParsed {
  const s = ua.trim();
  const isBot = /(bot|crawl|spider|slurp|curl|wget|python-requests|headless)/i.test(s);

  let os = "Unknown OS";
  if (/Windows NT 10\.0/i.test(s)) os = "Windows 10 / 11";
  else if (/Windows NT/i.test(s)) os = "Windows";
  else if (/Android\s+([\d.]+)/i.test(s)) os = `Android ${/Android\s+([\d.]+)/i.exec(s)?.[1] ?? ""}`.trim();
  else if (/iPhone|iPad|iPod/i.test(s)) os = `iOS ${/OS\s+([\d_]+)/i.exec(s)?.[1]?.replace(/_/g, ".") ?? ""}`.trim();
  else if (/Mac OS X\s+([\d_]+)/i.test(s)) os = `macOS ${/Mac OS X\s+([\d_]+)/i.exec(s)?.[1]?.replace(/_/g, ".") ?? ""}`.trim();
  else if (/Linux/i.test(s)) os = "Linux";

  let browser = "Unknown Browser";
  let browserVersion = "";
  const matchEdge = /Edg(?:e|A|iOS)?\/([\d.]+)/.exec(s);
  const matchChrome = /(?:Chrome|CriOS)\/([\d.]+)/.exec(s);
  const matchFirefox = /(?:Firefox|FxiOS)\/([\d.]+)/.exec(s);
  const matchSafari = /Version\/([\d.]+).*Safari/.exec(s);
  const matchCurl = /curl\/([\d.]+)/i.exec(s);

  if (matchEdge) {
    browser = "Microsoft Edge";
    browserVersion = matchEdge[1]!;
  } else if (matchChrome) {
    browser = "Google Chrome";
    browserVersion = matchChrome[1]!;
  } else if (matchFirefox) {
    browser = "Mozilla Firefox";
    browserVersion = matchFirefox[1]!;
  } else if (matchSafari) {
    browser = "Apple Safari";
    browserVersion = matchSafari[1]!;
  } else if (matchCurl) {
    browser = "cURL CLI";
    browserVersion = matchCurl[1]!;
  }

  const engine = /Gecko\/\d/.test(s)
    ? "Gecko"
    : /AppleWebKit\//.test(s)
      ? /Blink|Chrome|Edg/.test(s)
        ? "Blink"
        : "WebKit"
      : "Other";

  const deviceType: UserAgentParsed["deviceType"] = isBot
    ? "Bot"
    : /iPad|Tablet|PlayBook/i.test(s)
      ? "Tablet"
      : /Mobile|iPhone|Android/i.test(s)
        ? "Mobile"
        : "Desktop";

  return { browser, browserVersion, engine, os, deviceType, isBot };
}
