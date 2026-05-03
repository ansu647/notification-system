import { useState, useEffect, useCallback } from "react";
import { fetchNotifications } from "../api";
import { Log } from "../../../logging_middleware/logger";

export const useNotifications = (params = {}) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  const paramKey = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    await Log("frontend", "info", "hook", `Loading notifications — ${paramKey}`);
    try {
      const data = await fetchNotifications(JSON.parse(paramKey));
      setNotifications(data);
      await Log("frontend", "debug", "hook", `${data.length} notifications loaded`);
    } catch (err) {
      setError(err.message ?? "Unknown error");
      await Log("frontend", "error", "hook", `Fetch failed — ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [paramKey]);

  useEffect(() => { load(); }, [load]);

  return { notifications, loading, error, refetch: load };
};
