
import { Router } from "express";
import multer from "multer";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  uploadDocument,
  getStudentDocuments,
  removeStudentDocument,
  retryDocumentIngestion,
} from "../controllers/documents.controller.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1,
  },
});

// All document routes require authentication.
router.use(authenticate);

// Upload a private student PDF.
router.post(
  "/student",
  upload.single("file"),
  uploadDocument
);

// List the authenticated student's documents.
router.get(
  "/student",
  getStudentDocuments
);

// Delete a private student document.
router.delete(
  "/student/:documentId",
  removeStudentDocument
);

// Retry failed document ingestion.
router.post(
  "/student/:documentId/retry",
  retryDocumentIngestion
);

// Handle Multer-specific errors.
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: {
          code: "FILE_TOO_LARGE",
          message: "PDF cannot exceed 20 MB.",
        },
      });
    }

    return res.status(400).json({
      error: {
        code: "UPLOAD_ERROR",
        message: err.message,
      },
    });
  }

  next(err);
});

export default router;
