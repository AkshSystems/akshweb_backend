import "dotenv/config";
import cors from "cors";
import express from "express";
import { assertAuthEnv, config } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundApi } from "./middleware/notFound.js";
import { apiRouter } from "./routes/api.js";

const app = express();

app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
  })
);
app.use(express.json({ limit: "1mb" }));

app.use("/api", apiRouter);
app.use("/api", notFoundApi);

app.use(errorHandler);

async function bootstrap() {
  try {
    assertAuthEnv();
    app.listen(config.port, () => {
      console.log(`API listening on http://localhost:${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

bootstrap();