import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  CssBaseline, AppBar, Toolbar, Typography,
  Tabs, Tab, Box, Container,
} from "@mui/material";

import AllNotifications    from "./pages/AllNotifications";
import PriorityNotifications from "./pages/PriorityNotifications";

// ─── MUI Dark Theme ────────────────────────────────────────────────────────
const theme = createTheme({
  palette: {
    mode: "dark",
    primary:    { main: "#818cf8" },
    secondary:  { main: "#fbbf24" },
    success:    { main: "#34d399" },
    warning:    { main: "#fb923c" },
    error:      { main: "#f87171" },
    background: { default: "#0f172a", paper: "#1e293b" },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h4: { fontWeight: 700 },
    h6: { fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard:  { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiChip:  { styleOverrides: { root: { fontWeight: 600 } } },
  },
});

// ─── Navigation Tabs ────────────────────────────────────────────────────────
// Using onClick + useNavigate instead of component={Link}
// to avoid the React 18/MUI v5 "Element type is invalid" crash.
function NavTabs() {
  const navigate    = useNavigate();
  const { pathname } = useLocation();
  const value       = pathname === "/priority" ? 1 : 0;

  return (
    <Tabs
      value={value}
      textColor="inherit"
      indicatorColor="secondary"
      sx={{ ml: 2 }}
    >
      <Tab
        label="📋 All Notifications"
        onClick={() => navigate("/")}
        sx={{ textTransform: "none", fontWeight: 600, minHeight: 48 }}
      />
      <Tab
        label="⭐ Priority View"
        onClick={() => navigate("/priority")}
        sx={{ textTransform: "none", fontWeight: 600, minHeight: 48 }}
      />
    </Tabs>
  );
}

// ─── App Shell ──────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider",
            backdropFilter: "blur(12px)",
            background: "rgba(15,23,42,0.85)",
          }}
        >
          <Toolbar>
            <Typography variant="h6" sx={{ letterSpacing: "-0.5px" }}>
              📢 Campus Notifications
            </Typography>
            <NavTabs />
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}
        >
          <Container maxWidth="lg">
            <Routes>
              <Route path="/"         element={<AllNotifications />} />
              <Route path="/priority" element={<PriorityNotifications />} />
            </Routes>
          </Container>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}