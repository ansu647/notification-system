# 📢 Campus Notification System

A full-stack campus notification management app with a **React frontend**, **Node.js backend**, and a shared **logging middleware** — optimised with an `O(N log K)` Min-Heap priority algorithm.

🔗 **Live Demo:** [https://ansu647.github.io/notification-system/](https://ansu647.github.io/notification-system/)

---

## About

The Campus Notification System helps students stay on top of important campus updates — Placement drives, Exam Results, and Events — ranked and filtered by priority.

Key highlights:
- **Min-Heap algorithm** (`O(N log K)`) replaces the original `O(N log N)` sort — significantly faster for large notification sets
- **Priority View** surfaces the most important notifications first: Placement > Result > Event, then by recency
- **Unread tracking** persisted in `localStorage` — NEW badges and pulsing glow on unseen notifications
- **Server-side type filtering** via query params — minimal data over the wire
- **Shared logging middleware** logs to a centralised API from both frontend and backend
- **Material UI dark theme** with staggered card animations, hover glows, rank badges, and live stats

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Material UI v5, React Router v6 |
| Backend | Node.js (ES Modules), Axios |
| Logging | Shared middleware (`logging_middleware/logger.js`) |
| Data Source | JSONPlaceholder REST API (free, no auth) |
| Styling | MUI dark theme, Emotion keyframes animations |

---

## Project Structure

```
notification-system/
├── logging_middleware/
│   ├── logger.js           # Shared Log() function used by BE + FE
│   └── package.json
├── notification_app_be/
│   ├── logic.js            # Min-Heap O(N log K) priority algorithm
│   ├── test.js             # Backend runner — fetches & ranks notifications
│   └── package.json
├── notification_app_fe/
│   ├── src/
│   │   ├── config.js       # Central config (API URLs, constants)
│   │   ├── api.js          # Data fetching + notification shape mapping
│   │   ├── App.jsx         # MUI theme + BrowserRouter shell
│   │   ├── hooks/
│   │   │   └── useNotifications.js   # Custom data-fetching hook
│   │   ├── pages/
│   │   │   ├── AllNotifications.jsx  # Page 1: filter, unread, stats
│   │   │   └── PriorityNotifications.jsx  # Page 2: Min-Heap top-N view
│   │   └── utils/
│   │       └── priority.js  # Frontend Min-Heap (mirrors backend logic)
│   └── vite.config.js
└── notification_system_design.md
```

---

## Features

### All Notifications Page
- 100 notifications across 3 types: 🎓 Placement, 📊 Result, 📅 Event
- Type filter dropdown (server-side filtering)
- Stats row — Total, Unread, per-type counts
- Staggered card slide-up animations
- Pulsing **NEW** badge on unread notifications
- Click a card to mark it read (persisted in `localStorage`)
- Mark all read button + Refresh with spin animation

### Priority View Page
- Top-N notifications ranked by Min-Heap
- Gold 🥇 / Silver 🥈 / Bronze 🥉 rank badges with glow animations
- Animated 🏆 trophy icon for top 3
- Configurable Top 5 / 10 / 15 / 20 selector
- Client-side type pre-filter before heap calculation

---

## Running Locally

**Frontend:**
```bash
cd notification_app_fe
npm install
npm run dev
# Opens at http://localhost:5713
```

**Backend:**
```bash
cd notification_app_be
npm install
node test.js
# Prints Top 10 priority notifications in terminal
```

---

## Algorithm — Min-Heap O(N log K)

The original implementation used `Array.sort()` — `O(N log N)` — on the full dataset.

The optimised approach maintains a **Min-Heap of size K**:
- Push each item → if heap size exceeds K, pop the minimum
- Final heap contains exactly the top-K items by priority score
- **Priority score** = `typeWeight × 10⁹ + timestamp` (Placement=3, Result=2, Event=1)

For 1000 notifications, top-10: `O(1000 × log 10)` vs `O(1000 × log 1000)` — **~3× faster**

---

## License

MIT
