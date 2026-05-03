import axios from "axios";

const LOG_URL = "https://jsonplaceholder.typicode.com/posts";

let TOKEN = "";

export const setToken = (t) => {
  TOKEN = t;
};

export const Log = async (stack, level, pkg, message) => {
  if (!TOKEN) {
    console.log(`[${stack.toUpperCase()}][${level}][${pkg}] ${message}`);
    return;
  }
  try {
    await axios.post(
      LOG_URL,
      { stack, level, package: pkg, message },
      { headers: { Authorization: `Bearer ${TOKEN}` } }
    );
  } catch (err) {
    console.error(`[Logger] Failed — ${err.message}`);
  }
};