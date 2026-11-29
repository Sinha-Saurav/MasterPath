
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiUpload,
  FiFileText,
  FiGlobe,
  FiLock,
  FiRefreshCw,
  FiTrash2,
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
} from "react-icons/fi";

import api from "../services/api";

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.error?.message ||
    error.response?.data?.detail ||
    error.response?.data?.message ||
    fallback
  );
}

function formatFileSize(bytes) {
  if (!bytes) return "0 B";

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(
    index === 0 ? 0 : 1
  )} ${units[index]}`;
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const config = {
    completed: {
      label: "Ready",
      icon: FiCheckCircle,
      className: "bg-green-500/10 text-green-600",
    },
    processing: {
      label: "Processing",
      icon: FiClock,
      className: "bg-amber-500/10 text-amber-600",
    },
    pending: {
      label: "Pending",
      icon: FiClock,
      className: "bg-amber-500/10 text-amber-600",
    },
    failed: {
      label: "Failed",
      icon: FiAlertCircle,
      className: "bg-error/10 text-error",
    },
  };

  const item = config[status] || {
    label: status || "Unknown",
    icon: FiClock,
    className: "bg-surface-secondary text-muted",
  };

  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.className}`}
    >
      <Icon size={12} />
      {item.label}
    </span>
  );
}

export default function DocumentLibrary({ selectedCourse }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [documentsError, setDocumentsError] = useState("");

  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  const [actionDocumentId, setActionDocumentId] = useState(null);

  const fileInputRef = useRef(null);

  const loadDocuments = useCallback(async () => {
    if (!selectedCourse) {
      setDocuments([]);
      return;
    }

    try {
      setLoading(true);
      setDocumentsError("");

      const response = await api.get("/documents/student", {
        params: {
          course_id: Number(selectedCourse),
        },
      });

      setDocuments(response.data?.documents || []);
    } catch (error) {
      setDocumentsError(
        getErrorMessage(error, "Failed to load course documents.")
      );
    } finally {
      setLoading(false);
    }
  }, [selectedCourse]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    setFile(null);
    setUploadError("");
    setUploadSuccess("");

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setUploadError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      setUploadError("PDF files cannot exceed 20 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedCourse) {
      setUploadError("Please select a course first.");
      return;
    }

    if (!title.trim()) {
      setUploadError("Please enter a document title.");
      return;
    }

    if (!file) {
      setUploadError("Please select a PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("course_id", String(selectedCourse));
    formData.append("title", title.trim());
    formData.append("file", file);

    try {
      setUploading(true);
      setUploadError("");
      setUploadSuccess("");

      await api.post("/documents/student", formData);

      setTitle("");
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setUploadSuccess("Your document was uploaded successfully.");
      await loadDocuments();
    } catch (error) {
      setUploadError(
        getErrorMessage(error, "Unable to upload your document.")
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleRetry(documentId) {
    try {
      setActionDocumentId(documentId);
      setDocumentsError("");

      await api.post(`/documents/student/${documentId}/retry`);

      await loadDocuments();
    } catch (error) {
      setDocumentsError(
        getErrorMessage(error, "Unable to retry document processing.")
      );
    } finally {
      setActionDocumentId(null);
    }
  }

  async function handleDelete(documentId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setActionDocumentId(documentId);
      setDocumentsError("");

      await api.delete(`/documents/student/${documentId}`);

      setDocuments((previous) =>
        previous.filter((document) => document.id !== documentId)
      );
    } catch (error) {
      setDocumentsError(
        getErrorMessage(error, "Unable to delete this document.")
      );
    } finally {
      setActionDocumentId(null);
    }
  }

  if (!selectedCourse) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-6">
        <div className="max-w-sm text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-hover">
            <FiFileText size={25} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-foreground">
            Select a course
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            Choose an enrolled course from the context selector above to view
            its learning resources and upload your own notes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">

        {/* Heading */}

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Course documents
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Browse shared learning material and manage your personal notes.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDocuments}
            disabled={loading}
            className="flex h-9 items-center gap-2 rounded-xl border border-border px-3 text-xs font-semibold text-foreground transition hover:border-brand disabled:opacity-50"
          >
            <FiRefreshCw
              size={13}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Upload form */}

        <section className="rounded-2xl border border-border bg-app p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand-hover">
              <FiUpload size={17} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Upload your notes
              </h3>
              <p className="text-[11px] text-muted">
                Add a private PDF to your course library · Max 20 MB
              </p>
            </div>
          </div>

          <form onSubmit={handleUpload} className="space-y-3">
            <div>
              <label
                htmlFor="document-title"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Document title
              </label>

              <input
                id="document-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={150}
                placeholder="e.g. DBMS Unit 1 Notes"
                disabled={uploading}
                className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="document-file"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                PDF file
              </label>

              <input
                ref={fileInputRef}
                id="document-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                disabled={uploading}
                className="block w-full cursor-pointer rounded-xl border border-border bg-surface p-2 text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-hover hover:file:bg-brand/10 disabled:opacity-60"
              />

              {file && (
                <p className="mt-1.5 text-[11px] text-muted">
                  {file.name} · {formatFileSize(file.size)}
                </p>
              )}
            </div>

            {uploadError && (
              <p className="text-xs text-error">{uploadError}</p>
            )}

            {uploadSuccess && (
              <p className="text-xs text-green-600">{uploadSuccess}</p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={uploading || !title.trim() || !file}
                className="flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-xs font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <FiRefreshCw size={14} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FiUpload size={14} />
                    Upload document
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Document list */}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Available documents
              </h3>
              <p className="mt-1 text-[11px] text-muted">
                {documents.length} document{documents.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {documentsError && (
            <div className="mb-3 rounded-xl border border-error/20 bg-error/5 p-3">
              <p className="text-xs text-error">{documentsError}</p>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-border py-12 text-xs text-muted">
              <FiRefreshCw className="animate-spin" size={15} />
              Loading documents...
            </div>
          ) : documents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-5 py-12 text-center">
              <FiFileText
                size={25}
                className="mx-auto text-muted"
              />
              <p className="mt-3 text-sm font-semibold text-foreground">
                No documents yet
              </p>
              <p className="mt-1 text-xs text-muted">
                Upload a PDF or check back when shared course material is
                available.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((document) => {
                const isGlobal = document.visibility === "global";
                const isBusy = actionDocumentId === document.id;

                return (
                  <article
                    key={document.id}
                    className="rounded-2xl border border-border bg-surface p-4 transition hover:border-brand/50 sm:p-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover">
                        <FiFileText size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="break-words text-sm font-semibold text-foreground">
                            {document.title}
                          </h4>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${
                              isGlobal
                                ? "bg-blue-500/10 text-blue-600"
                                : "bg-brand-soft text-brand-hover"
                            }`}
                          >
                            {isGlobal ? (
                              <FiGlobe size={11} />
                            ) : (
                              <FiLock size={11} />
                            )}
                            {isGlobal ? "Global" : "Private"}
                          </span>
                        </div>

                        <p className="mt-1 break-all text-[11px] text-muted">
                          {document.file_name}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] text-muted">
                          <span>{formatFileSize(document.file_size_bytes)}</span>

                          {document.page_count != null && (
                            <span>{document.page_count} pages</span>
                          )}

                          <span>{formatDate(document.created_at)}</span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <StatusBadge status={document.status} />

                          {!isGlobal && (
                            <div className="flex items-center gap-2">
                              {document.status === "failed" && (
                                <button
                                  type="button"
                                  onClick={() => handleRetry(document.id)}
                                  disabled={isBusy}
                                  className="flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-[11px] font-semibold text-foreground transition hover:border-brand disabled:opacity-50"
                                >
                                  <FiRefreshCw
                                    size={12}
                                    className={isBusy ? "animate-spin" : ""}
                                  />
                                  Retry
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDelete(document.id)}
                                disabled={isBusy}
                                aria-label={`Delete ${document.title}`}
                                className="flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-[11px] font-semibold text-error transition hover:border-error/40 hover:bg-error/5 disabled:opacity-50"
                              >
                                <FiTrash2 size={12} />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>

                        {document.status === "failed" &&
                          document.error_message && (
                            <p className="mt-3 rounded-lg bg-error/5 p-2.5 text-[11px] leading-5 text-error">
                              {document.error_message}
                            </p>
                          )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
