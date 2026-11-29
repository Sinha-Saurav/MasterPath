
import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import meRoutes from "./routes/me.routes.js";
import coursesRoutes from "./routes/courses.routes.js";
import authRoutes from "./routes/auth.routes.js";
import quizzesRoutes from "./routes/quizzes.routes.js";
import youtubeRoutes from "./routes/youtube.routes.js";
import aiTutorRoutes from "./routes/aiTutor.routes.js";
import documentsRoutes from "./routes/documents.routes.js";

const app = express();

const allowedOrigin =
  process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/me", meRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/quizzes", quizzesRoutes);
app.use("/api/resources/youtube", youtubeRoutes);
app.use("/api/ai-tutor", aiTutorRoutes);
app.use("/api/documents", documentsRoutes);

// Centralized error handler — keep this after all routes.

app.use((err, req, res, next) => {
  console.error("API error:", err);

  if (res.headersSent) {
    return next(err);
  }

  // Preserve errors returned by the RAG service.
  if (err.code === "RAG_SERVICE_ERROR") {
    return res.status(err.status || 502).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  // Handle RAG service timeouts.
  if (err.code === "RAG_TIMEOUT") {
    return res.status(504).json({
      error: {
        code: "RAG_TIMEOUT",
        message: "The document service took too long to respond.",
      },
    });
  }

  // Handle unexpected errors.
  return res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred.",
    },
  });
});


export default app;
