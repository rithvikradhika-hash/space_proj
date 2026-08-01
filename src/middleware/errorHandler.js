// src/middleware/errorHandler.js

// Wraps an async route handler so any thrown error (or rejected promise)
// is forwarded to the error-handling middleware below, instead of crashing
// the process or needing a try/catch in every controller.
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Express recognizes this as an error handler because it takes 4 arguments.
// Must be registered LAST, after all routes, in server.js.
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : "Something went wrong";

  if (!err.isOperational) {
    console.error("Unexpected error:", err);
  }

  res.status(statusCode).json({ error: message });
};