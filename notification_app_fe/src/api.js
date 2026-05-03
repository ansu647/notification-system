import axios from "axios";
import { TOKEN, API_BASE } from "./config";
import { Log } from "../../logging_middleware/logger";

/**
 * Fetch notifications from the AffordMed evaluation API.
 * Supports server-side filtering and pagination via query params.
 *
 * @param {Object} [options]
 * @param {number} [options.limit]             - Max items to return
 * @param {number} [options.page]              - Page number (1-indexed)
 * @param {string} [options.notification_type] - "Event"|"Result"|"Placement"|undefined for all
 * @returns {Promise<Object[]>} Array of notification objects
 */
export const fetchNotifications = async ({
  limit,
  page,
  notification_type,
} = {}) => {
  // Build query params — only include defined, non-"All" values
  const params = {};
  if (limit)                                       params.limit = limit;
  if (page)                                        params.page = page;
  if (notification_type && notification_type !== "All") params.notification_type = notification_type;

  await Log(
    "frontend", "info", "api",
    `Fetching notifications — params: ${JSON.stringify(params)}`
  );

  try {
    const res = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
      params,
    });

    const notifications = res.data.notifications ?? [];

    await Log(
      "frontend", "info", "api",
      `Successfully received ${notifications.length} notifications`
    );

    return notifications;
  } catch (err) {
    await Log(
      "frontend", "error", "api",
      `Notification fetch failed: ${err.response?.status ?? "network"} — ${err.message}`
    );
    throw err;
  }
};