/**
 * errorHandler.js — Centralized error handling middleware.
 * Catches all errors thrown in route handlers and returns consistent JSON responses.
 */
const errorHandler = (err, req, res, next) => {
    console.error(`[ERROR] ${err.message}`, err.stack);

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ success: false, message: messages.join(', ') });
    }

    // Mongoose cast error (invalid ObjectId)
    if (err.name === 'CastError') {
        return res.status(400).json({ success: false, message: 'Invalid ID format' });
    }

    // Duplicate key error
    if (err.code === 11000) {
        return res.status(409).json({ success: false, message: 'Duplicate entry' });
    }

    // Default to 500
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Internal server error',
    });
};

module.exports = errorHandler;
