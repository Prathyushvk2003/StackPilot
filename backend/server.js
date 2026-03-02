/**
 * server.js — StackPilot Express entry point.
 * 
 * Design decisions:
 * - helmet() adds security headers with minimal config
 * - cors() is intentionally permissive in dev; restrict origins in production
 * - All routes are prefixed /api for clear REST boundary
 * - Error handler is last middleware (Express convention)
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const projectRoutes = require('./routes/projects');
const stackRoutes = require('./routes/stacks');
const criteriaRoutes = require('./routes/criteria');
const decisionRoutes = require('./routes/decisions');
const exportRoutes = require('./routes/export');

const app = express();

// Connect to MongoDB
connectDB();

// ── Middleware ──────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? process.env.FRONTEND_URL || 'http://localhost:5173'
        : '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Health Check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'StackPilot API', timestamp: new Date().toISOString() });
});

// ── API Routes ───────────────────────────────────────────────
app.use('/api/projects', projectRoutes);

// Nested routes: stacks and criteria under a project
app.use('/api/projects/:projectId/stacks', stackRoutes);
app.use('/api/projects/:projectId/criteria', criteriaRoutes);
app.use('/api/projects/:projectId', decisionRoutes);  // /decide and /sensitivity
app.use('/api/projects/:projectId/export', exportRoutes);

// ── 404 Handler ──────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} not found` });
});

// ── Centralized Error Handler ────────────────────────────────
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 StackPilot API running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   AI polishing: ${process.env.OPENAI_API_KEY ? '✅ enabled' : '⬜ disabled (no OPENAI_API_KEY)'}`);
});

module.exports = app;
