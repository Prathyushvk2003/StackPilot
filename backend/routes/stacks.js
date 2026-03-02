/**
 * stacks.js — REST routes for tech stack candidates.
 * All stacks belong to a project.
 */
const express = require('express');
const router = express.Router({ mergeParams: true });
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const TechStack = require('../models/TechStack');
const Project = require('../models/Project');

const STACK_COLORS = [
    '#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#10b981',
    '#f43f5e', '#8b5cf6', '#0ea5e9', '#84cc16', '#fb923c',
];

// POST /api/projects/:projectId/stacks
router.post(
    '/',
    [
        body('name').trim().notEmpty().withMessage('Stack name is required').isLength({ max: 100 }),
        body('ratings').optional().isObject().withMessage('Ratings must be an object'),
    ],
    validate,
    async (req, res, next) => {
        try {
            const project = await Project.findById(req.params.projectId);
            if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

            // Assign a distinct color based on current stack count
            const existingCount = await TechStack.countDocuments({ projectId: req.params.projectId });
            const color = STACK_COLORS[existingCount % STACK_COLORS.length];

            const stack = await TechStack.create({
                ...req.body,
                projectId: req.params.projectId,
                color,
            });
            res.status(201).json({ success: true, data: stack });
        } catch (err) {
            next(err);
        }
    }
);

// GET /api/projects/:projectId/stacks
router.get('/', async (req, res, next) => {
    try {
        const stacks = await TechStack.find({ projectId: req.params.projectId });
        res.json({ success: true, data: stacks });
    } catch (err) {
        next(err);
    }
});

// GET /api/projects/:projectId/stacks/:id
router.get('/:id', async (req, res, next) => {
    try {
        const stack = await TechStack.findOne({ _id: req.params.id, projectId: req.params.projectId });
        if (!stack) return res.status(404).json({ success: false, message: 'Stack not found' });
        res.json({ success: true, data: stack });
    } catch (err) {
        next(err);
    }
});

// PUT /api/projects/:projectId/stacks/:id
router.put('/:id', async (req, res, next) => {
    try {
        const stack = await TechStack.findOneAndUpdate(
            { _id: req.params.id, projectId: req.params.projectId },
            req.body,
            { new: true, runValidators: true }
        );
        if (!stack) return res.status(404).json({ success: false, message: 'Stack not found' });
        res.json({ success: true, data: stack });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/projects/:projectId/stacks/:id
router.delete('/:id', async (req, res, next) => {
    try {
        const stack = await TechStack.findOneAndDelete({
            _id: req.params.id,
            projectId: req.params.projectId,
        });
        if (!stack) return res.status(404).json({ success: false, message: 'Stack not found' });
        res.json({ success: true, message: 'Stack deleted' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
