export interface HttpHeaderRef {
  name: string;
  kind: "Request" | "Response" | "Security" | "Caching";
  summary: string;
  example: string;
}

export const HTTP_HEADERS_DATA: readonly HttpHeaderRef[] = [
  { name: "Authorization", kind: "Request", summary: "Credentials for HTTP authentication schemes.", example: "Authorization: Bearer <token>" },
  { name: "Content-Type", kind: "Request", summary: "Media type of the request or response payload.", example: "Content-Type: application/json; charset=utf-8" },
  { name: "Accept", kind: "Request", summary: "MIME types the client can handle.", example: "Accept: application/json" },
  { name: "Cache-Control", kind: "Caching", summary: "Directives for browser and CDN caching policies.", example: "Cache-Control: public, max-age=31536000, immutable" },
  { name: "ETag", kind: "Caching", summary: "Entity tag identifier for conditional GET requests.", example: 'ETag: "v3-8a9f12c"' },
  { name: "Content-Security-Policy", kind: "Security", summary: "Controls allowed script, style, and resource origins to mitigate XSS.", example: "Content-Security-Policy: default-src 'self'" },
  { name: "Strict-Transport-Security", kind: "Security", summary: "Enforces HTTPS connections for the origin.", example: "Strict-Transport-Security: max-age=63072000; includeSubDomains" },
  { name: "X-Content-Type-Options", kind: "Security", summary: "Disables MIME-type sniffing on responses.", example: "X-Content-Type-Options: nosniff" },
  { name: "X-Frame-Options", kind: "Security", summary: "Controls whether the page may load inside a frame/iframe.", example: "X-Frame-Options: DENY" },
  { name: "Referrer-Policy", kind: "Security", summary: "Controls referrer information sent across navigations.", example: "Referrer-Policy: strict-origin-when-cross-origin" },
  { name: "Access-Control-Allow-Origin", kind: "Response", summary: "Origins permitted by CORS to read response data.", example: "Access-Control-Allow-Origin: https://getthisshitdone.com" },
  { name: "Location", kind: "Response", summary: "Target URL for HTTP redirects or created resources.", example: "Location: /developer/" },
  { name: "Set-Cookie", kind: "Response", summary: "Instructs browser to store an HTTP cookie.", example: "Set-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax" },
  { name: "Retry-After", kind: "Response", summary: "Wait duration in seconds or date after 429/503 responses.", example: "Retry-After: 30" },
];

export interface GitCmdRef {
  command: string;
  group: "Branching" | "Commits" | "Sync" | "Undo" | "Inspect";
  description: string;
}

export const GIT_COMMANDS_DATA: readonly GitCmdRef[] = [
  { command: "git switch -c feat/name", group: "Branching", description: "Create and switch to a new branch." },
  { command: "git branch -d feat/name", group: "Branching", description: "Delete a merged local branch safely." },
  { command: "git commit --amend --no-edit", group: "Commits", description: "Fold staged changes into the previous commit." },
  { command: "git cherry-pick <sha>", group: "Commits", description: "Apply a specific commit onto current HEAD." },
  { command: "git stash push -u -m 'wip'", group: "Undo", description: "Stash tracked and untracked changes with a label." },
  { command: "git restore --staged <file>", group: "Undo", description: "Unstage a file without losing working directory edits." },
  { command: "git reset --soft HEAD~1", group: "Undo", description: "Undo last commit while keeping changes staged." },
  { command: "git revert <sha>", group: "Undo", description: "Create a safe inverse commit without rewriting history." },
  { command: "git fetch --prune", group: "Sync", description: "Update remote refs and prune deleted remote branches." },
  { command: "git rebase -i HEAD~3", group: "Commits", description: "Interactively squash, reword, or reorder last 3 commits." },
  { command: "git log --oneline --graph --decorate -20", group: "Inspect", description: "Compact visual branch history for last 20 commits." },
  { command: "git diff --staged", group: "Inspect", description: "Review staged diff queued for the next commit." },
];

export interface HttpStatusEntry {
  code: number;
  phrase: string;
  category: "1xx" | "2xx" | "3xx" | "4xx" | "5xx";
  description: string;
}

export const HTTP_STATUS_CODES: readonly HttpStatusEntry[] = [
  { code: 100, phrase: "Continue", category: "1xx", description: "Initial headers received; client should continue sending request body." },
  { code: 101, phrase: "Switching Protocols", category: "1xx", description: "Server agrees to switch protocols (e.g. WebSocket upgrade)." },
  { code: 200, phrase: "OK", category: "2xx", description: "Standard response for successful HTTP requests." },
  { code: 201, phrase: "Created", category: "2xx", description: "Request succeeded and resulted in a new resource." },
  { code: 204, phrase: "No Content", category: "2xx", description: "Request succeeded with no response body." },
  { code: 206, phrase: "Partial Content", category: "2xx", description: "Delivering byte-range subset requested by Range header." },
  { code: 301, phrase: "Moved Permanently", category: "3xx", description: "Resource permanently assigned a new URI." },
  { code: 302, phrase: "Found", category: "3xx", description: "Temporary redirect to another URI." },
  { code: 304, phrase: "Not Modified", category: "3xx", description: "Cached client version is still fresh; no body sent." },
  { code: 307, phrase: "Temporary Redirect", category: "3xx", description: "Temporary redirect preserving original HTTP method." },
  { code: 308, phrase: "Permanent Redirect", category: "3xx", description: "Permanent redirect preserving original HTTP method." },
  { code: 400, phrase: "Bad Request", category: "4xx", description: "Server could not understand malformed request syntax." },
  { code: 401, phrase: "Unauthorized", category: "4xx", description: "Missing or invalid authentication credentials." },
  { code: 403, phrase: "Forbidden", category: "4xx", description: "Authenticated client lacks permission for this resource." },
  { code: 404, phrase: "Not Found", category: "4xx", description: "Requested resource could not be located on server." },
  { code: 405, phrase: "Method Not Allowed", category: "4xx", description: "Target route does not support the used HTTP method." },
  { code: 409, phrase: "Conflict", category: "4xx", description: "Request conflicts with current resource state or version." },
  { code: 413, phrase: "Payload Too Large", category: "4xx", description: "Request body exceeds server limit." },
  { code: 415, phrase: "Unsupported Media Type", category: "4xx", description: "Payload Content-Type is not supported by endpoint." },
  { code: 422, phrase: "Unprocessable Content", category: "4xx", description: "Syntax valid, but semantic/validation rules failed." },
  { code: 429, phrase: "Too Many Requests", category: "4xx", description: "Client exceeded rate limit quota." },
  { code: 500, phrase: "Internal Server Error", category: "5xx", description: "Unexpected server-side exception prevented fulfillment." },
  { code: 502, phrase: "Bad Gateway", category: "5xx", description: "Upstream origin returned an invalid response to proxy/gateway." },
  { code: 503, phrase: "Service Unavailable", category: "5xx", description: "Server temporarily overloaded or under maintenance." },
  { code: 504, phrase: "Gateway Timeout", category: "5xx", description: "Upstream server failed to respond in time." },
];

export interface MimeEntry {
  ext: string;
  mime: string;
  group: "Web" | "Image" | "Document" | "Media" | "Archive";
  note: string;
}

export const MIME_TYPES_DATA: readonly MimeEntry[] = [
  { ext: ".json", mime: "application/json", group: "Web", note: "JSON data interchange format" },
  { ext: ".js / .mjs", mime: "text/javascript", group: "Web", note: "JavaScript / ES module" },
  { ext: ".css", mime: "text/css", group: "Web", note: "Cascading Style Sheets" },
  { ext: ".html", mime: "text/html", group: "Web", note: "HTML document" },
  { ext: ".xml", mime: "application/xml", group: "Web", note: "XML document" },
  { ext: ".svg", mime: "image/svg+xml", group: "Image", note: "Scalable Vector Graphics" },
  { ext: ".png", mime: "image/png", group: "Image", note: "Portable Network Graphics" },
  { ext: ".jpg / .jpeg", mime: "image/jpeg", group: "Image", note: "JPEG raster photo" },
  { ext: ".webp", mime: "image/webp", group: "Image", note: "WebP lossless/lossy image" },
  { ext: ".avif", mime: "image/avif", group: "Image", note: "AV1 Image File Format" },
  { ext: ".ico", mime: "image/x-icon", group: "Image", note: "Windows / favicon icon" },
  { ext: ".pdf", mime: "application/pdf", group: "Document", note: "Portable Document Format" },
  { ext: ".csv", mime: "text/csv", group: "Document", note: "Comma-separated values" },
  { ext: ".md", mime: "text/markdown", group: "Document", note: "Markdown plain text" },
  { ext: ".yaml / .yml", mime: "application/yaml", group: "Document", note: "YAML configuration" },
  { ext: ".docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", group: "Document", note: "Word OOXML" },
  { ext: ".mp4", mime: "video/mp4", group: "Media", note: "MPEG-4 video container" },
  { ext: ".webm", mime: "video/webm", group: "Media", note: "WebM open media container" },
  { ext: ".mp3", mime: "audio/mpeg", group: "Media", note: "MP3 audio" },
  { ext: ".wav", mime: "audio/wav", group: "Media", note: "Uncompressed PCM WAVE" },
  { ext: ".zip", mime: "application/zip", group: "Archive", note: "ZIP archive" },
  { ext: ".wasm", mime: "application/wasm", group: "Web", note: "WebAssembly binary module" },
];

export interface AsciiEntry {
  dec: number;
  hex: string;
  oct: string;
  bin: string;
  char: string;
  group: "Control" | "Printable";
  note: string;
}

const CONTROL_NAMES = [
  "NUL", "SOH", "STX", "ETX", "EOT", "ENQ", "ACK", "BEL",
  "BS", "TAB", "LF", "VT", "FF", "CR", "SO", "SI",
  "DLE", "DC1", "DC2", "DC3", "DC4", "NAK", "SYN", "ETB",
  "CAN", "EM", "SUB", "ESC", "FS", "GS", "RS", "US",
];

export function getAsciiTable(): AsciiEntry[] {
  const rows: AsciiEntry[] = [];
  for (let i = 0; i <= 127; i++) {
    const isCtrl = i < 32 || i === 127;
    const ch = i < 32 ? CONTROL_NAMES[i]! : i === 32 ? "SP" : i === 127 ? "DEL" : String.fromCharCode(i);
    rows.push({
      dec: i,
      hex: `0x${i.toString(16).toUpperCase().padStart(2, "0")}`,
      oct: i.toString(8).padStart(3, "0"),
      bin: i.toString(2).padStart(8, "0"),
      char: ch,
      group: isCtrl ? "Control" : "Printable",
      note: i === 10 ? "Line Feed (\\n)" : i === 13 ? "Carriage Return (\\r)" : i === 9 ? "Horizontal Tab (\\t)" : i === 32 ? "Space" : isCtrl ? "Control character" : `Character '${ch}'`,
    });
  }
  return rows;
}
