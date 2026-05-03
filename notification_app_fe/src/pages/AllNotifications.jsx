import { useState, useMemo, useCallback } from "react";
import { keyframes } from "@emotion/react";
import {
  Box, Typography, FormControl, InputLabel, Select, MenuItem,
  Grid, Card, CardActionArea, Chip, Skeleton,
  Alert, Tooltip, IconButton, Divider, Button, Stack, Paper,
} from "@mui/material";

import { useNotifications } from "../hooks/useNotifications";
import { Log }              from "../../../logging_middleware/logger";
import { VIEWED_KEY }       from "../config";

// ─── Keyframe Animations ──────────────────────────────────────────────────
const slideUp = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const pulseBorder = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(251,191,36,0.0); }
  50%       { box-shadow: 0 0 0 6px rgba(251,191,36,0.25); }
`;

const badgePulse = keyframes`
  0%, 100% { transform: scale(1); }
  50%       { transform: scale(1.1); }
`;

// ─── localStorage helpers ─────────────────────────────────────────────────
const loadViewed = () =>
  new Set(JSON.parse(localStorage.getItem(VIEWED_KEY) || "[]"));
const saveViewed = (set) =>
  localStorage.setItem(VIEWED_KEY, JSON.stringify([...set]));

// ─── Type colour map ──────────────────────────────────────────────────────
const TYPE_COLOR  = { Placement: "secondary", Result: "primary", Event: "warning" };
const TYPE_ICON   = { Placement: "🎓", Result: "📊", Event: "📅" };
// Glow colours for hover state per type
const TYPE_GLOW   = {
  Placement: "rgba(251,191,36,0.18)",
  Result:    "rgba(129,140,248,0.18)",
  Event:     "rgba(251,146,60,0.18)",
};

// ─── Stat Card ────────────────────────────────────────────────────────────
function StatCard({ label, value, color }) {
  return (
    <Paper
      elevation={0}
      sx={{
        px: 2.5, py: 1.5, textAlign: "center",
        border: "1px solid", borderColor: "divider",
        borderRadius: 2,
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": { transform: "translateY(-2px)", boxShadow: 4 },
      }}
    >
      <Typography variant="h5" fontWeight={700} color={color ?? "text.primary"}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" textTransform="uppercase" letterSpacing={0.8}>
        {label}
      </Typography>
    </Paper>
  );
}

// ─── Single Notification Card ─────────────────────────────────────────────
function NotificationCard({ n, isNew, onView, animDelay }) {
  return (
    <Card
      elevation={isNew ? 3 : 1}
      sx={{
        borderLeft: "4px solid",
        borderColor: isNew ? "secondary.main" : "divider",
        animation: `${slideUp} 0.4s ease both`,
        animationDelay: `${animDelay}ms`,
        transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s",
        // Pulsing glow on unread cards
        ...(isNew && {
          animation: `${slideUp} 0.4s ease both, ${pulseBorder} 2.5s ease-in-out infinite`,
          animationDelay: `${animDelay}ms, 0.5s`,
        }),
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: `0 8px 24px ${TYPE_GLOW[n.Type] ?? "rgba(0,0,0,0.2)"}`,
          borderColor: isNew ? "secondary.main" : `${n.Type === "Placement" ? "secondary" : n.Type === "Result" ? "primary" : "warning"}.main`,
        },
        cursor: "pointer",
      }}
    >
      <CardActionArea onClick={() => onView(n.ID)} sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center" mb={1} flexWrap="wrap">
          <Chip
            label={`${TYPE_ICON[n.Type] ?? "🔔"} ${n.Type}`}
            color={TYPE_COLOR[n.Type] ?? "default"}
            size="small"
            sx={{ fontWeight: 700 }}
          />
          {isNew && (
            <Chip
              label="NEW"
              color="secondary"
              size="small"
              variant="outlined"
              sx={{
                fontWeight: 700,
                animation: `${badgePulse} 1.8s ease-in-out infinite`,
              }}
            />
          )}
        </Stack>

        <Typography
          variant="body1"
          fontWeight={isNew ? 600 : 400}
          gutterBottom
          sx={{ lineHeight: 1.5 }}
        >
          {n.Message}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          🕐 {new Date(n.Timestamp).toLocaleString("en-IN", {
            dateStyle: "medium", timeStyle: "short",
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
          <Skeleton
            variant="rounded"
            height={130}
            sx={{ animationDelay: `${i * 40}ms` }}
          />
        </Grid>
      ))}
    </Grid>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────
export default function AllNotifications() {
  const [typeFilter, setTypeFilter] = useState("All");
  const [viewed, setViewed]         = useState(loadViewed);

  const fetchParams = useMemo(
    () => ({ notification_type: typeFilter === "All" ? undefined : typeFilter }),
    [typeFilter]
  );

  const { notifications, loading, error, refetch } = useNotifications(fetchParams);

  // Stats (memoised)
  const stats = useMemo(() => ({
    total:     notifications.length,
    unread:    notifications.filter((n) => !viewed.has(n.ID)).length,
    placement: notifications.filter((n) => n.Type === "Placement").length,
    result:    notifications.filter((n) => n.Type === "Result").length,
    event:     notifications.filter((n) => n.Type === "Event").length,
  }), [notifications, viewed]);

  const markViewed = useCallback(async (id) => {
    setViewed((prev) => {
      const next = new Set(prev);
      next.add(id);
      saveViewed(next);
      return next;
    });
    await Log("frontend", "info", "state", `Notification ${id} marked as viewed`);
  }, []);

  const markAllViewed = useCallback(async () => {
    const allIds = new Set(notifications.map((n) => n.ID));
    saveViewed(allIds);
    setViewed(allIds);
    await Log("frontend", "info", "state", `All ${allIds.size} notifications marked as viewed`);
  }, [notifications]);

  if (error) {
    return (
      <Alert
        severity="error"
        action={<Button size="small" onClick={refetch}>Retry</Button>}
        sx={{ borderRadius: 2 }}
      >
        Failed to load notifications: {error}
      </Alert>
    );
  }

  return (
    <Box>
      {/* ── Header ── */}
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
              <Chip label={notifications.length} size="small" color="primary" sx={{ ml: 1.5 }} />
            )}
          </Typography>
          {!loading && stats.unread > 0 && (
            <Typography variant="caption" color="secondary.main" fontWeight={600}>
              ✨ {stats.unread} unread — click a card to mark it read
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 165 }}>
            <InputLabel>Notification Type</InputLabel>
            <Select
              value={typeFilter}
              label="Notification Type"
              onChange={(e) => {
                setTypeFilter(e.target.value);
                Log("frontend", "debug", "component", `Type filter: ${e.target.value}`);
              }}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value="All">🔔 All Types</MenuItem>
              <MenuItem value="Placement">🎓 Placement</MenuItem>
              <MenuItem value="Result">📊 Result</MenuItem>
              <MenuItem value="Event">📅 Event</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title="Mark all as read">
            <span>
              <IconButton
                onClick={markAllViewed}
                disabled={loading || stats.unread === 0}
                size="small"
                sx={{
                  border: "1px solid", borderColor: "divider", borderRadius: 2,
                  transition: "background 0.2s",
                  "&:hover:not(:disabled)": { background: "rgba(52,211,153,0.12)" },
                }}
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
              sx={{
                border: "1px solid", borderColor: "divider", borderRadius: 2,
                transition: "transform 0.3s, background 0.2s",
                "&:hover:not(:disabled)": { transform: "rotate(180deg)", background: "rgba(129,140,248,0.12)" },
              }}
            >
              🔄
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* ── Stats Row ── */}
      {!loading && notifications.length > 0 && (
        <Grid container spacing={1.5} mb={3}>
          <Grid item xs={6} sm={3} md={2}>
            <StatCard label="Total"     value={stats.total}     color="text.primary" />
          </Grid>
          <Grid item xs={6} sm={3} md={2}>
            <StatCard label="Unread"    value={stats.unread}    color="secondary.main" />
          </Grid>
          <Grid item xs={4} sm={2} md={2}>
            <StatCard label="Placement" value={stats.placement} color="secondary.light" />
          </Grid>
          <Grid item xs={4} sm={2} md={2}>
            <StatCard label="Result"    value={stats.result}    color="primary.light" />
          </Grid>
          <Grid item xs={4} sm={2} md={2}>
            <StatCard label="Event"     value={stats.event}     color="warning.light" />
          </Grid>
        </Grid>
      )}

      <Divider sx={{ mb: 3 }} />

      {/* ── Content ── */}
      {loading ? (
        <LoadingSkeleton />
      ) : notifications.length === 0 ? (
        <Box
          sx={{
            textAlign: "center", py: 10,
            animation: `${slideUp} 0.5s ease both`,
          }}
        >
          <Typography variant="h2" mb={1}>🔕</Typography>
          <Typography variant="h6" color="text.secondary">
            No notifications for this type
          </Typography>
          <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={() => setTypeFilter("All")}>
            Show all
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {notifications.map((n, i) => (
            <Grid item xs={12} sm={6} md={4} key={n.ID}>
              <NotificationCard
                n={n}
                isNew={!viewed.has(n.ID)}
                onView={markViewed}
                animDelay={i * 55}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
