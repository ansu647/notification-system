import { useState, useEffect, useCallback } from "react";
import { fetchNotifications } from "../api";
import { Log } from "../../../logging_middleware/logger";

/**
 * Custom hook to fetch and manage notifications.
 * Accepts the same query params as fetchNotifications so each
 * page can control what it fetches independently.
 *
 * @param {Object} params - { limit, page, notification_type }
 * @returns {{ notifications, loading, error, refetch }}
 */
export const useNotifications = (params = {}) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  // Serialize params to a stable string so useEffect re-runs only on real changes
  const paramKey = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    await Log("frontend", "info", "hook", `useNotifications: loading with params ${paramKey}`);
    try {
      const data = await fetchNotifications(JSON.parse(paramKey));
      setNotifications(data);
      await Log("frontend", "debug", "hook", `useNotifications: ${data.length} notifications loaded`);
    } catch (err) {
      setError(err.message ?? "Unknown error");
      await Log("frontend", "error", "hook", `useNotifications: fetch failed — ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [paramKey]);

  useEffect(() => { load(); }, [load]);

  return { notifications, loading, error, refetch: load };
};
