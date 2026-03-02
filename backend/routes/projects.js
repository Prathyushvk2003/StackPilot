/**
 * projects.js — REST routes for startup project profiles.
 */
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const Project = require('../models/Project');

const projectValidation = [
    body('name').trim().notEmpty().withMessage('Project name is required').isLength({ max: 100 }),
    body('stage').isIn(['idea', 'mvp', 'growth', 'scale']).withMessage('Invalid stage'),
    body('teamSize').isInt({ min: 1 }).withMessage('Team size must be a positive integer'),
    body('budget').isIn(['bootstrap', 'seed', 'series-a', 'series-b+']).withMessage('Invalid budget'),
    body('productType')
        .isIn(['saas', 'marketplace', 'mobile-app', 'api', 'e-commerce', 'internal-tool', 'other'])
        .withMessage('Invalid product type'),
    body('scalabilityExpectation')
        .isIn(['low', 'medium', 'high', 'extreme'])
        .withMessage('Invalid scalability expectation'),
];

// POST /api/projects — Create a new project
router.post('/', projectValidation, validate, async (req, res, next) => {
    try {
        const project = await Project.create(req.body);
        res.status(201).json({ success: true, data: project });
    } catch (err) {
        next(err);
    }
});

// GET /api/projects — List all projects
router.get('/', async (req, res, next) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        res.json({ success: true, data: projects });
    } catch (err) {
        next(err);
    }
});

// GET /api/projects/:id — Get one project
router.get('/:id', async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        res.json({ success: true, data: project });
    } catch (err) {
        next(err);
    }
});

// PUT /api/projects/:id — Update project
router.put('/:id', projectValidation, validate, async (req, res, next) => {
    try {
        const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        res.json({ success: true, data: project });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/projects/:id — Delete project
router.delete('/:id', async (req, res, next) => {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        res.json({ success: true, message: 'Project deleted' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
