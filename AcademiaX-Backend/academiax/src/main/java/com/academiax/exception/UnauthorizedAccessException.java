package com.academiax.exception;

/**
 * Thrown when a user attempts to access a resource that does not belong
 * to them - e.g. a Faculty member trying to access a course/student they
 * are not assigned to, or a Student trying to access another student's data.
 */
public class UnauthorizedAccessException extends RuntimeException {
    public UnauthorizedAccessException(String message) {
        super(message);
    }
}
