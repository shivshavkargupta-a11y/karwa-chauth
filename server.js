// Shiv Shankar Gupta AI - GitHub helper
// Kaam sirf itna: chabi lekar GitHub se baat karna aur jawab lautana.

const http = require("http");

const PORT = process.env.PORT || 3000;
const KEY = process.env.SHIV_KEY || "";

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, X-Shiv-Key"
  });
  res.end(body);
}

async function gh(path, token, method, payload) {
  const r = await fetch("https://api.github.com" + path, {
    method: method || "GET",
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
      "User-Agent": "Shiv-AI",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    },
    body: payload ? JSON.stringify(payload) : undefined
  });
  let data = null;
  try { data = await r.json(); } catch (e) { data = null; }
  return { status: r.status, ok: r.ok, data: data };
}

async function handle(task, token) {
  if (task === "repos") {
    const r = await gh("/user/repos?per_page=100&sort=updated", token);
    if (!r.ok) return { ok: false, status: r.status, error: "repos" };
    const list = (r.data || []).map(function (x) {
      return {
        name: x.full_name,
        private: !!x.private,
        language: x.language || "",
        stars: x.stargazers_count || 0,
        description: x.description || "",
        updated: x.updated_at || ""
      };
    });
    return { ok: true, count: list.length, repos: list };
  }

  if (task === "user") {
    const r = await gh("/user", token);
    if (!r.ok) return { ok: false, status: r.status, error: "user" };
    return { ok: true, login: r.data.login, name: r.data.name || "", public_repos: r.data.public_repos || 0 };
  }

  if (task === "issues") {
    const r = await gh("/issues?per_page=30&filter=all", token);
    if (!r.ok) return { ok: false, status: r.status, error: "issues" };
    return { ok: true, issues: r.data || [] };
  }

  if (task === "create_repo") {
    const r = await gh("/user/repos", token, "POST", {
      name: arguments[2] || "naya-repo",
      private: true,
      auto_init: true
    });
    return { ok: r.ok, status: r.status, data: r.data };
  }

  return { ok: false, error: "unknown task" };
}

const server = http.createServer(function (req, res) {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.url === "/" || req.url === "/health") return send(res, 200, { ok: true, name: "Shiv Shankar Gupta AI server" });

  if (req.url.indexOf("/gh") === 0 && req.method === "POST") {
    let raw = "";
    req.on("data", function (c) { raw += c; if (raw.length > 200000) req.destroy(); });
    req.on("end", async function () {
      try {
        const body = JSON.parse(raw || "{}");
        const token = (body.token || "").toString().trim();
        const task = (body.task || "repos").toString();
        if (!token) return send(res, 400, { ok: false, error: "token chahiye" });
        if (KEY && body.key !== KEY) return send(res, 401, { ok: false, error: "key galat" });
        const out = await handle(task, token);
        return send(res, out.ok ? 200 : 502, out);
      } catch (e) {
        return send(res, 500, { ok: false, error: String(e).slice(0, 120) });
      }
    });
    return;
  }

  send(res, 404, { ok: false, error: "not found" });
});

server.listen(PORT, "0.0.0.0", function () {
  console.log("Shiv Shankar Gupta AI server chal raha hai, port " + PORT);
});
