package com.chat.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.time.Instant;
import java.util.Map;

/**
 * Centralized exception handler.
 *
 * Without this, Spring Boot renders HTML error pages or leaks internal
 * stack traces to the client. Both are serious information disclosure risks.
 * This handler returns clean, consistent JSON for every error condition.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /** Build a standard error payload */
    private Map<String, Object> body(HttpStatus status, String message, String path) {
        return Map.of(
            "timestamp", Instant.now().toString(),
            "status",    status.value(),
            "error",     status.getReasonPhrase(),
            "message",   message,
            "path",      path
        );
    }

    /** 403 — authenticated but lacks permission */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDenied(AccessDeniedException ex, WebRequest request) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(body(HttpStatus.FORBIDDEN, "Access denied", request.getDescription(false)));
    }

    /** 404 — entity not found in service layer */
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntime(RuntimeException ex, WebRequest request) {
        // Surface "not found" explicitly; all other runtime errors become 400
        if (ex.getMessage() != null && ex.getMessage().toLowerCase().contains("not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(body(HttpStatus.NOT_FOUND, ex.getMessage(), request.getDescription(false)));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(body(HttpStatus.BAD_REQUEST, ex.getMessage(), request.getDescription(false)));
    }

    /** 500 — genuine unexpected errors (do NOT leak stack trace to client) */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneric(Exception ex, WebRequest request) {
        // Log the real error server-side; return generic message to client
        ex.printStackTrace(); // Replace with structured logger in production
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(body(HttpStatus.INTERNAL_SERVER_ERROR,
                        "An unexpected error occurred. Please try again later.",
                        request.getDescription(false)));
    }
}
