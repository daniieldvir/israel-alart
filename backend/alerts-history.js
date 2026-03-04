import fs from "fs";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALERTS_URL = "https://www.oref.org.il/WarningMessages/alert/alerts.json";
const HISTORY_FILE = path.join(__dirname, "data", "alerts-history.json");

/** @type {Array<any>} */
let history = [];

/** @type {Array<import('http').ServerResponse>} */
const sseClients = [];

function ensureDataDir() {
  const dataDir = path.dirname(HISTORY_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

export function loadHistory() {
  ensureDataDir();
  if (fs.existsSync(HISTORY_FILE)) {
    try {
      const raw = fs.readFileSync(HISTORY_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        history = parsed;
      }
    } catch (err) {
      console.error("Failed to load history file:", err);
      history = [];
    }
  }
}

function saveHistory() {
  ensureDataDir();
  try {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to save history file:", err);
  }
}

export async function fetchCurrentAlerts() {
  const res = await fetch(ALERTS_URL, {
    headers: { "User-Agent": "israel-alart-backend/1.0" },
  });

  if (!res.ok) {
    throw new Error(`oref alerts responded with ${res.status}`);
  }

  const text = await res.text();

  if (!text || text.trim() === "") {
    return [];
  }

  try {
    const json = JSON.parse(text);
    if (Array.isArray(json)) {
      return json;
    }
    return json ? [json] : [];
  } catch (err) {
    console.error("Failed to parse alerts JSON:", err, "raw:", text);
    throw err;
  }
}

export function addToHistory(alerts) {
  const now = new Date().toISOString();

  for (const alert of alerts) {
    history.push({
      ...alert,
      seenAt: now,
    });
  }

  saveHistory();
}

export function getHistory({ from, to }) {
  let filtered = history;

  if (from) {
    const fromDate = new Date(from);
    if (!isNaN(fromDate.getTime())) {
      filtered = filtered.filter((item) => new Date(item.seenAt) >= fromDate);
    }
  }

  if (to) {
    const toDate = new Date(to);
    if (!isNaN(toDate.getTime())) {
      filtered = filtered.filter((item) => new Date(item.seenAt) <= toDate);
    }
  }

  return filtered;
}

// רישום לקוח SSE חדש
export function registerAlertsClient(res) {
  sseClients.push(res);

  res.on("close", () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) {
      sseClients.splice(idx, 1);
    }
  });
}

// שידור התרעות חדשות לכל הלקוחות
export function broadcastAlerts(alerts) {
  if (!alerts || alerts.length === 0) {
    return;
  }

  const data = JSON.stringify(alerts);
  for (const client of sseClients) {
    client.write(`data: ${data}\n\n`);
  }
}

export async function startPolling() {
  async function poll() {
    try {
      const alerts = await fetchCurrentAlerts();
      if (alerts.length > 0) {
        addToHistory(alerts);
        broadcastAlerts(alerts);
      }
    } catch (err) {
      console.error("Polling error:", err.message || err);
    } finally {
      setTimeout(poll, 10_000);
    }
  }

  poll();
}
