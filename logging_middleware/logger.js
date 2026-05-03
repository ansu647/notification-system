import axios from "axios";

const LOG_URL = "http://20.207.122.201/evaluation-service/logs";

let TOKEN = "";

/**
 * Set the Bearer token used for all authenticated log requests.
 * Must be called once before any Log() calls.
 * @param {string} t - JWT token
 */
export const setToken = (t) => {
  TOKEN = t;
};

/**
 * Send a structured log entry to the AffordMed evaluation server.
 *
 * @param {"backend"|"frontend"} stack - The application layer
 * @param {"debug"|"info"|"warn"|"error"|"fatal"} level - Severity level
 * @param {string} pkg - Package/layer name (must match allowed values per spec)
 * @param {string} message - Descriptive log message
 */
export const Log = async (stack, level, pkg, message) => {
  try {
    await axios.post(
      LOG_URL,
      { stack, level, package: pkg, message },
      { headers: { Authorization: `Bearer ${TOKEN}` } }
    );
  } catch (err) {
    // Use console.error so error details are visible for debugging
    console.error(`[Logger] Failed to send log — ${err.message}`);
  }
};