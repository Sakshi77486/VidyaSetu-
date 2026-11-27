
import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 8000;

const server = app.listen(PORT, () => {
  console.log(`VidyaSetu API running on port ${PORT}`);
});

process.on("SIGINT", () => {
  console.log("Server shutting down...");
  server.close(() => {
    process.exit(0);
  });
});
