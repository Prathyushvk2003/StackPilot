/**
 * criteria.js — REST routes for evaluation criteria.
 * Criteria belong to a project and drive the scoring weights.
 */
const express = require('express');
const router = express.Router({ mergeParams: true });
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const Criterion = require('../models/Criterion');
const Project = require('../models/Project');

// POST /api/projects/:projectId/criteria
router.post(
    '/',
    [
        body('name').trim().notEmpty().withMessage('Criterion name is required').isLength({ max: 80 }),
        body('weight')
            .isFloat({ min: 0.1, max: 100 })
            .withMessage('Weight must be between 0.1 and 100'),
        body('higherIsBetter')
            .optional()
            .isBoolean()
            .withMessage('higherIsBetter must be a boolean'),
    ],
    validate,
    async (req, res, next) => {
        try {
            const project = await Project.findById(req.params.projectId);
            if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

            const order = await Criterion.countDocuments({ projectId: req.params.projectId });
            const criterion = await Criterion.create({
                ...req.body,
                projectId: req.params.projectId,
                order,
            });
            res.status(201).json({ success: true, data: criterion });
        } catch (err) {
            next(err);
        }
    }
);

// GET /api/projects/:projectId/criteria
router.get('/', async (req, res, next) => {
    try {
        const criteria = await Criterion.find({ projectId: req.params.projectId }).sort({ order: 1 });
        res.json({ success: true, data: criteria });
    } catch (err) {
        next(err);
    }
});

// PUT /api/projects/:projectId/criteria/:id — Update weight or other fields
router.put('/:id', async (req, res, next) => {
    try {
        const criterion = await Criterion.findOneAndUpdate(
            { _id: req.params.id, projectId: req.params.projectId },
            req.body,
            { new: true, runValidators: true }
        );
        if (!criterion) return res.status(404).json({ success: false, message: 'Criterion not found' });
        res.json({ success: true, data: criterion });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/projects/:projectId/criteria/:id
router.delete('/:id', async (req, res, next) => {
    try {
        const criterion = await Criterion.findOneAndDelete({
            _id: req.params.id,
            projectId: req.params.projectId,
        });
        if (!criterion) return res.status(404).json({ success: false, message: 'Criterion not found' });
        res.json({ success: true, message: 'Criterion deleted' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
