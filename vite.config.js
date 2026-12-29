import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { sendBookingEmail } from "./api/booking.js";

function brevoDevApiPlugin(env) {
  return {
    name: "brevo-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/booking", async (req, res, next) => {
        if (req.method !== "POST") return next();
        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
          const result = await sendBookingEmail(payload, env);
          res.statusCode = result.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(result.body));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: err?.message || "Failed to process booking request." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), brevoDevApiPlugin(env)],
  };
});
