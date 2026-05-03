import axios from "axios";
import { getTopNotifications } from "./logic.js";
import { Log, setToken } from "../logging_middleware/logger.js";

// ─── Auth ────────────────────────────────────────────────────────────────────
const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhczIxNTJAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwMjkzNSwiaWF0IjoxNzc3NzAyMDM1LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiNmRmOWZhYzUtZjg2MC00NzkwLThkMTQtYjc0MmZiNDA4NDRmIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYW5zdSBzaW5oYSIsInN1YiI6Ijg0YjRiZjdmLWY4Y2UtNDNlNS1iMDJkLTdhZWZjMDI5ZjA3MyJ9LCJlbWFpbCI6ImFzMjE1MkBzcm1pc3QuZWR1LmluIiwibmFtZSI6ImFuc3Ugc2luaGEiLCJyb2xsTm8iOiJyYTIzMTEwMDMwMTA0NzUiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiI4NGI0YmY3Zi1mOGNlLTQzZTUtYjAyZC03YWVmYzAyOWYwNzMiLCJjbGllbnRTZWNyZXQiOiJYd1pIRGJ4bkRUYlNKY2RzIn0.cyElyhdPLw9An9zmSZI-1FTGe_BCOym0RfcxSc1-ZZ0";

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