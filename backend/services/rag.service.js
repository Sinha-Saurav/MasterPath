
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL;
const RAG_INTERNAL_API_KEY = process.env.RAG_INTERNAL_API_KEY;

function getRagConfig() {
  if (!RAG_SERVICE_URL || !RAG_INTERNAL_API_KEY) {
    throw new Error("RAG service environment variables are missing.");
  }

  return {
    baseUrl: RAG_SERVICE_URL.replace(/\/+$/, ""),
    headers: {
      "X-Internal-API-Key": RAG_INTERNAL_API_KEY,
    },
  };
}

async function ragRequest(path, options = {}, timeoutMs = 180000) {
  const { baseUrl, headers } = getRagConfig();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
      signal: controller.signal,
    });

    const responseText = await response.text();

    let result = null;

    try {
      result = responseText ? JSON.parse(responseText) : null;
    } catch {
      console.error("RAG returned a non-JSON response.");
    }

    if (!response.ok) {
      const detail = result?.detail;

      const message =
        typeof detail === "string"
          ? detail
          : detail?.message ||
            result?.message ||
            `RAG service request failed with status ${response.status}`;

      const error = new Error(message);
      error.status = response.status;
      error.code = "RAG_SERVICE_ERROR";

      throw error;
    }

    return result;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeoutError = new Error("RAG service request timed out.");
      timeoutError.code = "RAG_TIMEOUT";
      throw timeoutError;
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// =====================================
// AI TUTOR
// =====================================

export async function queryRag({
  studentId,
  courseId,
  question,
  learnerContext = null,
  conversationHistory = [],
}) {
  const payload = {
    student_id: studentId,
    course_id: courseId,
    question,
    learner_context: learnerContext,
    conversation_history: conversationHistory.slice(-6),
  };

  return ragRequest(
    "/internal/tutor/ask",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
    60000
  );
}

// =====================================
// UPLOAD STUDENT DOCUMENT
// =====================================

export async function uploadStudentDocument({
  studentId,
  courseId,
  title,
  file,
}) {
  const formData = new FormData();

  formData.append("student_id", studentId);
  formData.append("course_id", String(courseId));
  formData.append("title", title);

  const pdfBlob = new Blob([file.buffer], {
    type: file.mimetype || "application/pdf",
  });

  formData.append("file", pdfBlob, file.originalname);

  return ragRequest("/internal/documents/student", {
    method: "POST",
    body: formData,
  });
}

// =====================================
// LIST STUDENT DOCUMENTS
// =====================================

export async function listStudentDocuments({
  studentId,
  courseId,
  limit = 20,
  offset = 0,
}) {
  const params = new URLSearchParams({
    student_id: studentId,
    limit: String(limit),
    offset: String(offset),
  });

  if (courseId !== null && courseId !== undefined) {
    params.set("course_id", String(courseId));
  }

  return ragRequest(
    `/internal/documents/student?${params.toString()}`,
    { method: "GET" },
    30000
  );
}

// =====================================
// DELETE STUDENT DOCUMENT
// =====================================

export async function deleteStudentDocument({
  studentId,
  documentId,
}) {
  const params = new URLSearchParams({
    student_id: studentId,
  });

  return ragRequest(
    `/internal/documents/student/${encodeURIComponent(documentId)}?${params.toString()}`,
    { method: "DELETE" },
    30000
  );
}

// =====================================
// RETRY DOCUMENT INGESTION
// =====================================

export async function retryStudentDocument({
  studentId,
  documentId,
}) {
  const params = new URLSearchParams({
    student_id: studentId,
  });

  return ragRequest(
    `/internal/documents/student/${encodeURIComponent(documentId)}/retry?${params.toString()}`,
    { method: "POST" }
  );
}
