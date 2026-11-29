
import { supabase } from "../config/supabase.js";

import {
    uploadStudentDocument,
    listStudentDocuments,
    deleteStudentDocument,
    retryStudentDocument,
} from "../services/rag.service.js";

// =====================================
// HELPERS
// =====================================

function isValidPositiveInteger(value) {
    return Number.isSafeInteger(Number(value)) && Number(value) > 0;
}

function sendError(res, status, code, message) {
    return res.status(status).json({
        error: {
            code,
            message,
        },
    });
}

async function verifyCourseEnrollment(studentId, courseId) {
    const [
        { data: course, error: courseError },
        { data: enrollment, error: enrollmentError },
    ] = await Promise.all([
        supabase
            .from("courses")
            .select("id, rag_course_id")
            .eq("id", courseId)
            .maybeSingle(),

        supabase
            .from("enrollments")
            .select("course_id")
            .eq("student_id", studentId)
            .eq("course_id", courseId)
            .maybeSingle(),
    ]);

    if (courseError) throw courseError;
    if (enrollmentError) throw enrollmentError;

    if (!course) {
        return {
            valid: false,
            status: 404,
            code: "COURSE_NOT_FOUND",
            message: "Course not found.",
        };
    }

    if (!enrollment) {
        return {
            valid: false,
            status: 403,
            code: "COURSE_NOT_ENROLLED",
            message: "You are not enrolled in this course.",
        };
    }

    if (!course.rag_course_id) {
        throw new Error("RAG course ID is not configured.");
    }

    return { valid: true };
}

// =====================================
// UPLOAD STUDENT DOCUMENT
// =====================================

export async function uploadDocument(req, res, next) {
    try {
        const studentId = req.user.id;

        const { course_id, title } = req.body ?? {};
        const file = req.file;

        if (!isValidPositiveInteger(course_id)) {
            return sendError(
                res,
                400,
                "INVALID_COURSE_ID",
                "A valid course_id is required."
            );
        }

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 150
        ) {
            return sendError(
                res,
                400,
                "INVALID_TITLE",
                "Document title must be between 1 and 150 characters."
            );
        }

        if (!file) {
            return sendError(
                res,
                400,
                "FILE_REQUIRED",
                "Please select a PDF file."
            );
        }

        if (
            file.mimetype !== "application/pdf" ||
            !file.originalname.toLowerCase().endsWith(".pdf") ||
            !file.buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))
        ) {
            return sendError(
                res,
                400,
                "INVALID_FILE",
                "Only valid PDF files are supported."
            );
        }

        const numericCourseId = Number(course_id);

        const enrollment = await verifyCourseEnrollment(
            studentId,
            numericCourseId
        );

        if (!enrollment.valid) {
            return sendError(
                res,
                enrollment.status,
                enrollment.code,
                enrollment.message
            );
        }

        const result = await uploadStudentDocument({
            studentId,
            courseId: numericCourseId,
            title: title.trim(),
            file,
        });

        return res.status(201).json(result);
    } catch (error) {
        next(error);
    }
}

// =====================================
// LIST STUDENT DOCUMENTS
// =====================================

export async function getStudentDocuments(req, res, next) {
    try {
        const studentId = req.user.id;

        const {
            course_id,
            limit = "20",
            offset = "0",
        } = req.query;

        if (!isValidPositiveInteger(course_id)) {
            return sendError(
                res,
                400,
                "INVALID_COURSE_ID",
                "Invalid course_id."
            );
        }

        if (!/^\d+$/.test(String(limit)) || Number(limit) < 1 || Number(limit) > 100) {
            return sendError(
                res,
                400,
                "INVALID_LIMIT",
                "Limit must be between 1 and 100."
            );
        }

        if (!/^\d+$/.test(String(offset))) {
            return sendError(
                res,
                400,
                "INVALID_OFFSET",
                "Offset must be zero or greater."
            );
        }

        const numericCourseId = Number(course_id);

        const enrollment = await verifyCourseEnrollment(
            studentId,
            numericCourseId
        );

        if (!enrollment.valid) {
            return sendError(
                res,
                enrollment.status,
                enrollment.code,
                enrollment.message
            );
        }

        const result = await listStudentDocuments({
            studentId,
            courseId: numericCourseId,
            limit: Number(limit),
            offset: Number(offset),
        });

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

// =====================================
// DELETE STUDENT DOCUMENT
// =====================================

export async function removeStudentDocument(req, res, next) {
    try {
        const studentId = req.user.id;
        const { documentId } = req.params;

        if (
            typeof documentId !== "string" ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(documentId)
        ) {
            return sendError(
                res,
                400,
                "INVALID_DOCUMENT_ID",
                "Invalid document ID."
            );
        }

        const result = await deleteStudentDocument({
            studentId,
            documentId,
        });

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

// =====================================
// RETRY DOCUMENT INGESTION
// =====================================

export async function retryDocumentIngestion(req, res, next) {
    try {
        const studentId = req.user.id;
        const { documentId } = req.params;

        if (
            typeof documentId !== "string" ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(documentId)
        ) {
            return sendError(
                res,
                400,
                "INVALID_DOCUMENT_ID",
                "Invalid document ID."
            );
        }

        const result = await retryStudentDocument({
            studentId,
            documentId,
        });

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}
