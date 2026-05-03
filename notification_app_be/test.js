import axios from "axios";
import { getTopNotifications } from "./logic.js";
import { Log, setToken } from "../logging_middleware/logger.js";

// ─── Auth ────────────────────────────────────────────────────────────────────
// ⚠️  Paste your fresh Bearer token here (from POST /evaluation-service/auth)
const TOKEN = ""; // ← paste your token here

const API_BASE = "http://20.207.122.201/evaluation-service";

setToken(TOKEN);

// ─── Main ─────────────────────────────────────────────────────────────────────
const run = async () => {
  try {
    // Log: starting the fetch process
    await Log("backend", "info", "service", "Starting notification fetch process");

    const res = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });

    const data = res.data.notifications ?? [];

    await Log("backend", "info", "service", `Fetched ${data.length} notifications successfully`);

    // Compute top 10 using Min-Heap (O(N log K))
    const top10 = getTopNotifications(data, 10);

    await Log("backend", "debug", "utils", `Min-Heap sorting complete. Top ${top10.length} selected`);

    console.log("\n──── TOP 10 PRIORITY NOTIFICATIONS ────\n");
    top10.forEach((n, i) => {
      console.log(`#${i + 1} [${n.Type}] ${n.Message} — ${n.Timestamp}`);
    });

  } catch (err) {
    await Log("backend", "error", "service", `Notification fetch failed: ${err.message}`);
    console.error("Error:", err.response?.data || err.message);
  }
};

run();