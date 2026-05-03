import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setToken } from "../../logging_middleware/logger";
import { TOKEN } from "./config";
import App from "./App.jsx";

// Initialise the logger token once, before any component mounts.
// Previously this was a side-effect inside App.jsx — bad practice.
setToken(TOKEN);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
