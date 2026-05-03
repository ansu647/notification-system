import { useState, useMemo } from "react";
import {
  Box, Typography, FormControl, InputLabel, Select, MenuItem,
  Grid, Card, CardContent, Chip, Skeleton, Alert, Button,
  Stack, Divider, Avatar, Tooltip,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

import { useNotifications }         from "../hooks/useNotifications";
import { getTopNotifications }      from "../utils/priority";
import { Log }                      from "../../../logging_middleware/logger";

// ─── Constants ────────────────────────────────────────────────────────────
const TYPE_COLOR  = { Placement: "secondary", Result: "primary", Event: "warning" };
const TYPE_ICON   = { Placement: "🎓", Result: "📊", Event: "📅" };
const RANK_COLORS = ["#ffd700", "#c0c0c0", "#cd7f32"]; // gold, silver, bronze

// ─── Rank Badge ───────────────────────────────────────────────────────────
function RankBadge({ rank }) {
  return (
    <Avatar
      sx={{
        width: 32, height: 32, fontSize: 13, fontWeight: 700,
        bgcolor: RANK_COLORS[rank - 1] ?? "grey.700",
        color: rank <= 3 ? "#1e293b" : "white",
      }}
    >
      #{rank}
    </Avatar>
  );
}

// ─── Priority Card ────────────────────────────────────────────────────────
function PriorityCard({ n, rank }) {
  const isTop3 = rank <= 3;

  return (
    <Card
      elevation={isTop3 ? 6 : 2}
      sx={{
        borderLeft: "4px solid",
        borderColor: isTop3 ? RANK_COLORS[rank - 1] : "divider",
        transition: "transform 0.15s, box-shadow 0.15s",
        "&:hover": { transform: "translateY(-2px)", boxShadow: 10 },
      }}
    >
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center" mb={1.5}>
          <RankBadge rank={rank} />
          <Chip
            label={`${TYPE_ICON[n.Type]} ${n.Type}`}
            color={TYPE_COLOR[n.Type] ?? "default"}
            size="small"
          />
          {isTop3 && (
            <Tooltip title="Top priority">
              <EmojiEventsIcon
                sx={{ fontSize: 18, color: RANK_COLORS[rank - 1] }}
              />
            </Tooltip>
          )}
        </Stack>

        <Typography variant="body1" fontWeight={600} gutterBottom>
          {n.Message}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          {new Date(n.Timestamp).toLocaleString("en-IN", {
            dateStyle: "medium", timeStyle: "short",
          })}
        </Typography>
      </CardContent>
    </Card>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────
function LoadingSkeleton({ count }) {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid item xs={12} sm={6} md={4} key={i}>
          <Skeleton variant="rounded" height={140} />
        </Grid>
      ))}
    </Grid>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────
export default function PriorityNotifications() {
  const [topN, setTopN]           = useState(10);
  const [typeFilter, setTypeFilter] = useState("All");

  // Fetch ALL notifications (no server-side limit/type here)
  // because our custom priority formula can't be applied server-side.
  const { notifications, loading, error, refetch } = useNotifications();

  /**
   * Pipeline (memoised — only recalculates when deps change):
   * 1. Filter by type (if selected) — reduce working set first
   * 2. Apply Min-Heap to get top-N by priority — O(N log K)
   */
  const topNotifications = useMemo(() => {
    if (!notifications.length) return [];

    const filtered =
      typeFilter === "All"
        ? notifications
        : notifications.filter((n) => n.Type === typeFilter);

    Log("frontend", "debug", "utils",
      `Priority calc: ${filtered.length} items → top ${topN}`);

    return getTopNotifications(filtered, topN);
  }, [notifications, topN, typeFilter]);

  if (error) {
    return (
      <Alert severity="error" action={<Button onClick={refetch}>Retry</Button>}>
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
          <Typography variant="h4" display="flex" alignItems="center" gap={1}>
            <EmojiEventsIcon color="secondary" />
            Priority View
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Ranked by type weight × recency — Placement &gt; Result &gt; Event
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          {/* Type filter — client-side (applied before Min-Heap) */}
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={typeFilter}
              label="Type"
              onChange={(e) => {
                setTypeFilter(e.target.value);
                Log("frontend", "debug", "component",
                  `Priority type filter changed to: ${e.target.value}`);
              }}
            >
              <MenuItem value="All">All Types</MenuItem>
              <MenuItem value="Placement">🎓 Placement</MenuItem>
              <MenuItem value="Result">📊 Result</MenuItem>
              <MenuItem value="Event">📅 Event</MenuItem>
            </Select>
          </FormControl>

          {/* Top-N selector */}
          <FormControl size="small" sx={{ minWidth: 110 }}>
            <InputLabel>Show Top</InputLabel>
            <Select
              value={topN}
              label="Show Top"
              onChange={(e) => {
                setTopN(Number(e.target.value));
                Log("frontend", "debug", "component",
                  `Top-N changed to: ${e.target.value}`);
              }}
            >
              {[5, 10, 15, 20].map((n) => (
                <MenuItem key={n} value={n}>Top {n}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* ── Content ── */}
      {loading ? (
        <LoadingSkeleton count={topN} />
      ) : topNotifications.length === 0 ? (
        <Alert severity="info">No notifications match your filter.</Alert>
      ) : (
        <Grid container spacing={2}>
          {topNotifications.map((n, i) => (
            <Grid item xs={12} sm={6} md={4} key={n.ID}>
              <PriorityCard n={n} rank={i + 1} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
