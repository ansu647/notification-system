import { useState, useMemo, useCallback } from "react";
import {
  Box, Typography, FormControl, InputLabel, Select, MenuItem,
  Grid, Card, CardActionArea, Chip, Skeleton,
  Alert, Tooltip, IconButton, Divider, Button, Stack,
} from "@mui/material";

import { useNotifications } from "../hooks/useNotifications";
import { Log }              from "../../../logging_middleware/logger";
import { VIEWED_KEY }       from "../config";

// ─── localStorage helpers ─────────────────────────────────────────────────
const loadViewed = () =>
  new Set(JSON.parse(localStorage.getItem(VIEWED_KEY) || "[]"));
const saveViewed = (set) =>
  localStorage.setItem(VIEWED_KEY, JSON.stringify([...set]));

// ─── Type colour/icon maps ────────────────────────────────────────────────
const TYPE_COLOR = { Placement: "secondary", Result: "primary", Event: "warning" };
const TYPE_ICON  = { Placement: "🎓", Result: "📊", Event: "📅" };

// ─── Single Notification Card ─────────────────────────────────────────────
function NotificationCard({ n, isNew, onView }) {
  return (
    <Card
      elevation={isNew ? 4 : 1}
      sx={{
        borderLeft: "4px solid",
        borderColor: isNew ? "secondary.main" : "divider",
        transition: "box-shadow 0.2s, border-color 0.2s",
        "&:hover": { boxShadow: 8 },
      }}
    >
      <CardActionArea onClick={() => onView(n.ID)} sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center" mb={1} flexWrap="wrap">
          <Chip
            label={`${TYPE_ICON[n.Type] ?? "🔔"} ${n.Type}`}
            color={TYPE_COLOR[n.Type] ?? "default"}
            size="small"
          />
          {isNew && (
            <Chip label="NEW" color="secondary" size="small" variant="outlined" />
          )}
        </Stack>

        <Typography variant="body1" fontWeight={isNew ? 600 : 400} gutterBottom>
          {n.Message}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          {new Date(n.Timestamp).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </Typography>
      </CardActionArea>
    </Card>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: 9 }).map((_, i) => (
        <Grid item xs={12} sm={6} md={4} key={i}>
          <Skeleton variant="rounded" height={120} />
        </Grid>
      ))}
    </Grid>
  );
}

// ─── Page Component ───────────────────────────────────────────────────────
export default function AllNotifications() {
  const [typeFilter, setTypeFilter] = useState("All");
  const [viewed, setViewed]         = useState(loadViewed);

  // Build fetch params — notification_type is server-side filtered
  const fetchParams = useMemo(
    () => ({ notification_type: typeFilter === "All" ? undefined : typeFilter }),
    [typeFilter]
  );

  const { notifications, loading, error, refetch } = useNotifications(fetchParams);

  // Count unread (memoised — only changes when notifications or viewed changes)
  const newCount = useMemo(
    () => notifications.filter((n) => !viewed.has(n.ID)).length,
    [notifications, viewed]
  );

  // Mark a single notification as viewed
  const markViewed = useCallback(async (id) => {
    setViewed((prev) => {
      const next = new Set(prev);
      next.add(id);
      saveViewed(next);
      return next;
    });
    await Log("frontend", "info", "state", `Notification ${id} marked as viewed`);
  }, []);

  // Mark all visible notifications as viewed
  const markAllViewed = useCallback(async () => {
    const allIds = new Set(notifications.map((n) => n.ID));
    saveViewed(allIds);
    setViewed(allIds);
    await Log("frontend", "info", "state", `Marked ${allIds.size} notifications as viewed`);
  }, [notifications]);

  // ── Error state ──────────────────────────────────────────────────────────
  if (error) {
    return (
      <Alert severity="error" action={<Button onClick={refetch}>Retry</Button>}>
        Failed to load notifications: {error}
      </Alert>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Box>
      {/* Header row */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4">
            All Notifications
            {!loading && (
              <Chip label={notifications.length} size="small" sx={{ ml: 1 }} />
            )}
          </Typography>
          {!loading && newCount > 0 && (
            <Typography variant="caption" color="secondary.main">
              {newCount} unread — click a card to mark it read
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          {/* Type filter — triggers server-side re-fetch */}
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Notification Type</InputLabel>
            <Select
              value={typeFilter}
              label="Notification Type"
              onChange={(e) => {
                setTypeFilter(e.target.value);
                Log("frontend", "debug", "component",
                  `Type filter changed: ${e.target.value}`);
              }}
            >
              <MenuItem value="All">All Types</MenuItem>
              <MenuItem value="Placement">🎓 Placement</MenuItem>
              <MenuItem value="Result">📊 Result</MenuItem>
              <MenuItem value="Event">📅 Event</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title="Mark all as read">
            <span>
              <IconButton
                onClick={markAllViewed}
                disabled={loading || newCount === 0}
                size="small"
                sx={{ border: "1px solid", borderColor: "divider" }}
              >
                ✅
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Refresh">
            <IconButton
              onClick={refetch}
              disabled={loading}
              size="small"
              sx={{ border: "1px solid", borderColor: "divider" }}
            >
              🔄
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* Content */}
      {loading ? (
        <LoadingSkeleton />
      ) : notifications.length === 0 ? (
        <Alert severity="info">No notifications found for the selected type.</Alert>
      ) : (
        <Grid container spacing={2}>
          {notifications.map((n) => (
            <Grid item xs={12} sm={6} md={4} key={n.ID}>
              <NotificationCard
                n={n}
                isNew={!viewed.has(n.ID)}
                onView={markViewed}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
