export type PlaygroundFocus = "html" | "css" | "js";

export interface PlaygroundSample {
  html: string;
  css: string;
  js: string;
}

export const PLAYGROUND_DEFAULT_SAMPLE: PlaygroundSample = {
  html: `<main class="card">
  <span class="pill">GetThisShitDone Sandbox</span>
  <h1>Interactive Playground</h1>
  <p id="status">Click the button to test local JS execution.</p>
  <button id="btn" type="button">Run action</button>
</main>`,
  css: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #f4f0e8;
  color: #161513;
}
.card {
  max-width: 440px;
  background: #ffffff;
  border: 2px solid #161513;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 4px 4px 0 #161513;
}
.pill {
  display: inline-block;
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 700;
  background: #ffd84d;
  border: 1.5px solid #161513;
  border-radius: 999px;
}
button {
  margin-top: 8px;
  padding: 8px 14px;
  font-weight: 700;
  border: 1.5px solid #161513;
  border-radius: 8px;
  background: #4d6fff;
  color: #ffffff;
  cursor: pointer;
}`,
  js: `let count = 0;
const btn = document.getElementById("btn");
const status = document.getElementById("status");
console.log("Playground ready.");
btn?.addEventListener("click", () => {
  count += 1;
  if (status) status.textContent = "Button clicked " + count + " times!";
  console.log("Clicked", { count });
});`,
};

export function buildPlaygroundSrcDoc(
  html: string,
  css: string,
  js: string,
  channelId: string
): string {
  const safeChannel = JSON.stringify(channelId);
  const escapedCss = css.replace(/<\/style/gi, "<\\/style");
  const escapedJs = js.replace(/<\/script/gi, "<\\/script");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:;" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${escapedCss}</style>
<script>
(function() {
  var CHANNEL = ${safeChannel};
  function formatArg(val) {
    if (typeof val === "string") return val;
    if (val instanceof Error) return val.name + ": " + val.message;
    try { return JSON.stringify(val); } catch (_) { return String(val); }
  }
  function send(level, args) {
    try {
      window.parent.postMessage({
        __gtsdPlayground: true,
        channel: CHANNEL,
        level: level,
        text: Array.prototype.slice.call(args).map(formatArg).join(" ")
      }, "*");
    } catch (_) {}
  }
  ["log", "info", "warn", "error"].forEach(function(lvl) {
    var orig = console[lvl] ? console[lvl].bind(console) : function() {};
    console[lvl] = function() {
      send(lvl, arguments);
      orig.apply(console, arguments);
    };
  });
  window.addEventListener("error", function(ev) {
    send("error", [ev.message || "Script error"]);
  });
  window.addEventListener("unhandledrejection", function(ev) {
    send("error", ["Unhandled rejection:", ev.reason]);
  });
})();
</script>
</head>
<body>
${html}
<script>
try {
${escapedJs}
} catch (err) {
  console.error(err);
}
</script>
</body>
</html>`;
}
