// backend/alerts-routes.js
import { parse as parseCsv } from "csv-parse/sync";
import fetch from "node-fetch";
import {
  addToHistory,
  fetchCurrentAlerts,
  getHistory,
  registerAlertsClient,
} from "./alerts-history.js";

const OFFICIAL_HISTORY_CSV_URL =
  "https://raw.githubusercontent.com/dleshem/israel-alerts-data/main/israel-alerts.csv";

export function registerAlertRoutes(app) {
  // real-time alerts stream (SSE)
  app.get("/api/alerts/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    if (res.flushHeaders) {
      res.flushHeaders();
    }

    // הודעה ראשונית (לא חובה)
    res.write('data: "connected"\n\n');

    registerAlertsClient(res);
  });

  // current alerts
  app.get("/api/alerts/current", async (req, res) => {
    try {
      const alerts = await fetchCurrentAlerts();
      console.log(
        "[alerts.current]",
        new Date().toISOString(),
        "alerts count:",
        alerts.length,
        "sample:",
        alerts[0] ?? null,
      );
      if (alerts.length > 0) {
        addToHistory(alerts);
      }
      res.json({ alerts });
    } catch (err) {
      console.error("Error in /api/alerts/current:", err);
      res.status(500).json({ error: "Failed to fetch current alerts" });
    }
  });

  // history
  app.get("/api/alerts/history", (req, res) => {
    const { from, to } = req.query;
    const alerts = getHistory({ from, to });
    res.json({ alerts });
  });

  // official history
  app.get("/api/alerts/official-history", async (req, res) => {
    const { from, to, area } = req.query;

    try {
      const response = await fetch(OFFICIAL_HISTORY_CSV_URL, {
        headers: { "User-Agent": "israel-alart-backend/1.0" },
      });

      if (!response.ok) {
        throw new Error(
          `official history CSV responded with ${response.status}`,
        );
      }

      const csvText = await response.text();

      const records = parseCsv(csvText, {
        columns: true,
        skip_empty_lines: true,
      });

      let items = records.map((row) => ({
        data: row.data,
        date: row.date,
        time: row.time,
        alertDate: row.alertDate,
        category: Number(row.category),
        categoryDesc: row.category_desc,
        matrixId: row.matrix_id,
        rid: Number(row.rid),
      }));

      if (from) {
        const fromDate = new Date(from);
        if (!isNaN(fromDate.getTime())) {
          items = items.filter((item) => new Date(item.alertDate) >= fromDate);
        }
      }

      if (to) {
        const toDate = new Date(to);
        if (!isNaN(toDate.getTime())) {
          items = items.filter((item) => new Date(item.alertDate) <= toDate);
        }
      }

      if (area && typeof area === "string" && area.trim() !== "") {
        const needle = area.trim();
        items = items.filter(
          (item) => typeof item.data === "string" && item.data.includes(needle),
        );
      }

      console.log(
        "[alerts.official-history]",
        new Date().toISOString(),
        "count:",
        items.length,
      );

      res.json({ alerts: items });
    } catch (err) {
      console.error("Error in /api/alerts/official-history:", err);
      res
        .status(500)
        .json({ error: "Failed to fetch official alerts history" });
    }
  });
}
