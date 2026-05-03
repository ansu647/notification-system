import { useState, useMemo } from "react";
import { keyframes } from "@emotion/react";
import {
  Box, Typography, FormControl, InputLabel, Select, MenuItem,
  Grid, Card, CardContent, Chip, Skeleton, Alert, Button,
  Stack, Divider, Avatar, Tooltip, Paper,
} from "@mui/material";

import { useNotifications }    from "../hooks/useNotifications";
import { getTopNotifications } from "../utils/priority";
import { Log }                 from "../../../logging_middleware/logger";

// ─── Animations ───────────────────────────────────────────────────────────
const slideUp = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const crownPulse = keyframes`
  0%, 100% { transform: scale(1) rotate(0deg); }
  25%       { transform: scale(1.15) rotate(-5deg); }
  75%       { transform: scale(1.15) rotate(5deg); }
`;

const rankGlow = keyframes`
  0%, 100% { box-shadow: 0 0 8px 2px rgba(255,215,0,0.3); }
  50%       { box-shadow: 0 0 20px 6px rgba(255,215,0,0.6); }
`;

// ─── Constants ────────────────────────────────────────────────────────────
const TYPE_COLOR  = { Placement: "secondary", Result: "primary", Event: "warning" };
const TYPE_ICON   = { Placement: "🎓", Result: "📊", Event: "📅" };
const RANK_META   = [
  { color: "#ffd700", glow: "rgba(255,215,0,0.3)",   label: "GOLD"   },
  { color: "#c0c0c0", glow: "rgba(192,192,192,0.3)", label: "SILVER" },
  { color: "#cd7f32", glow: "rgba(205,127,50,0.3)",  label: "BRONZE" },
];

// ─── Stat Card ────────────────────────────────────────────────────────────
function StatCard({ label, value, color }) {
  return (
    <Paper
      elevation={0}
      sx={{
        px: 2.5, py: 1.5, textAlign: "center",
        border: "1px solid", borderColor: "divider", borderRadius: 2,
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

// ─── Rank Badge ───────────────────────────────────────────────────────────
function RankBadge({ rank }) {
  const meta = RANK_META[rank - 1];
  return (
    <Avatar
      sx={{
        width: 36, height: 36, fontSize: 13, fontWeight: 800,
        bgcolor: meta?.color ?? "grey.700",
        color: rank <= 3 ? "#1e293b" : "white",
        boxShadow: rank === 1 ? `0 0 12px ${RANK_META[0].glow}` : "none",
        transition: "transform 0.2s",
        ...(rank === 1 && { animation: `${rankGlow} 2s ease-in-out infinite` }),
      }}
    >
      #{rank}
    </Avatar>
  );
}

// ─── Priority Card ────────────────────────────────────────────────────────
function PriorityCard({ n, rank, animDelay }) {
  const meta   = RANK_META[rank - 1];
  const isTop3 = rank <= 3;

  return (
    <Card
      elevation={isTop3 ? 6 : 2}
      sx={{
        borderLeft: "4px solid",
        borderColor: meta?.color ?? "divider",
        animation: `${slideUp} 0.45s ease both`,
        animationDelay: `${animDelay}ms`,
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-4px) scale(1.01)",
          boxShadow: isTop3
            ? `0 12px 32px ${meta?.glow ?? "rgba(0,0,0,0.2)"}`
            : "0 8px 20px rgba(0,0,0,0.3)",
        },
      }}
    >
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center" mb={1.5} flexWrap="wrap">
          <RankBadge rank={rank} />

          <Chip
            label={`${TYPE_ICON[n.Type] ?? "🔔"} ${n.Type}`}
            color={TYPE_COLOR[n.Type] ?? "default"}
            size="small"
            sx={{ fontWeight: 700 }}
          />

          {isTop3 && (
            <Tooltip title={`${meta.label} rank`}>
              <Box
                component="span"
                sx={{
                  fontSize: 20,
                  animation: `${crownPulse} 3s ease-in-out infinite`,
                  display: "inline-block",
                  animationDelay: `${rank * 200}ms`,
                }}
              >
                🏆
              </Box>
            </Tooltip>
          )}
        </Stack>

        <Typography variant="body1" fontWeight={600} gutterBottom sx={{ lineHeight: 1.5 }}>
          {n.Message}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          🕐 {new Date(n.Timestamp).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </Typography>
      </CardContent>
    </Card>
  );
}

// ─── Loading Skeletons ────────────────────────────────────────────────────
function LoadingSkeleton({ count }) {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid item xs={12} sm={6} md={4} key={i}>
          <Skeleton variant="rounded" height={145} sx={{ animationDelay: `${i * 45}ms` }} />
        </Grid>
      ))}
    </Grid>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────
export default function PriorityNotifications() {
  const [topN, setTopN]             = useState(10);
  const [typeFilter, setTypeFilter] = useState("All");

  const { notifications, loading, error, refetch } = useNotifications();

  /**
   * Memoised pipeline:
   * 1. Filter by type (reduces working set first)
   * 2. Min-Heap top-N → O(N log K)
   */
  const topNotifications = useMemo(() => {
    if (!notifications.length) return [];
    const filtered =
      typeFilter === "All"
        ? notifications
        : notifications.filter((n) => n.Type === typeFilter);
    return getTopNotifications(filtered, topN);
  }, [notifications, topN, typeFilter]);

  // Stats
  const stats = useMemo(() => ({
    total:   notifications.length,
    showing: topNotifications.length,
    placement: topNotifications.filter((n) => n.Type === "Placement").length,
    result:    topNotifications.filter((n) => n.Type === "Result").length,
    event:     topNotifications.filter((n) => n.Type === "Event").length,
  }), [notifications, topNotifications]);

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
            ⭐ Priority View
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Ranked: Placement {">"} Result {">"} Event · then by recency
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={typeFilter}
              label="Type"
              onChange={(e) => {
                setTypeFilter(e.target.value);
                Log("frontend", "debug", "component", `Priority type: ${e.target.value}`);
              }}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value="All">🔔 All Types</MenuItem>
              <MenuItem value="Placement">🎓 Placement</MenuItem>
              <MenuItem value="Result">📊 Result</MenuItem>
              <MenuItem value="Event">📅 Event</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 115 }}>
            <InputLabel>Show Top</InputLabel>
            <Select
              value={topN}
              label="Show Top"
              onChange={(e) => {
                const n = Number(e.target.value);
                setTopN(n);
                Log("frontend", "debug", "component", `Top-N: ${n}`);
              }}
              sx={{ borderRadius: 2 }}
            >
              {[5, 10, 15, 20].map((n) => (
                <MenuItem key={n} value={n}>Top {n}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Stack>

      {/* ── Stats Row ── */}
      {!loading && notifications.length > 0 && (
        <Grid container spacing={1.5} mb={3}>
          <Grid item xs={6} sm={3} md={2}>
            <StatCard label="Total"     value={stats.total}     color="text.primary" />
          </Grid>
          <Grid item xs={6} sm={3} md={2}>
            <StatCard label="Showing"   value={stats.showing}   color="primary.main" />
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
        <LoadingSkeleton count={topN} />
      ) : topNotifications.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 10, animation: `${slideUp} 0.5s ease both` }}>
          <Typography variant="h2" mb={1}>📭</Typography>
          <Typography variant="h6" color="text.secondary">
            No notifications match your filter
          </Typography>
          <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={() => setTypeFilter("All")}>
            Show all types
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {topNotifications.map((n, i) => (
            <Grid item xs={12} sm={6} md={4} key={n.ID}>
              <PriorityCard n={n} rank={i + 1} animDelay={i * 60} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
