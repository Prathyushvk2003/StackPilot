/**
 * decisions.js — Route to run the decision engine and save results.
 * 
 * POST /api/projects/:projectId/decide — Run MCDA, save result
 * POST /api/projects/:projectId/sensitivity — Run sensitivity analysis
 * GET  /api/projects/:projectId/decisions — List past decisions
 * GET  /api/projects/:projectId/decisions/:id — Get specific decision
 */
const express = require('express');
const router = express.Router({ mergeParams: true });
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { computeScores } = require('../engine/decisionEngine');
const { runSensitivity } = require('../engine/sensitivityAnalysis');
const { generateExplanation } = require('../engine/explanationEngine');
const { polishExplanation } = require('../ai/aiPolisher');
const Project = require('../models/Project');
const TechStack = require('../models/TechStack');
const Criterion = require('../models/Criterion');
const Decision = require('../models/Decision');

// POST /api/projects/:projectId/decide — Run the decision engine
router.post('/decide', async (req, res, next) => {
    try {
        const { projectId } = req.params;

        const [project, stacks, criteria] = await Promise.all([
            Project.findById(projectId),
            TechStack.find({ projectId }),
            Criterion.find({ projectId }).sort({ order: 1 }),
        ]);

        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        if (stacks.length < 2)
            return res.status(400).json({ success: false, message: 'At least 2 tech stacks are required' });
        if (criteria.length < 1)
            return res.status(400).json({ success: false, message: 'At least 1 criterion is required' });

        // Step 1: Run deterministic MCDA engine
        const decisionResult = computeScores(stacks, criteria);

        // Step 2: Generate rule-based explanation
        const explanation = generateExplanation(decisionResult, criteria, project);

        // Step 3: Optionally polish with AI (never changes scores)
        const polishedText = await polishExplanation(explanation.fullText);

        // Step 4: Save decision to DB for audit trail
        const decision = await Decision.create({
            projectId,
            rankedStacks: decisionResult.rankedStacks,
            normalizedWeights: decisionResult.normalizedWeights,
            rawExplanation: explanation.fullText,
            polishedExplanation: polishedText,
            criteriaSnapshot: criteria.map((c) => ({
                id: c._id,
                name: c.name,
                weight: c.weight,
                higherIsBetter: c.higherIsBetter,
            })),
        });

        res.status(201).json({
            success: true,
            data: {
                decision,
                explanation: {
                    summary: explanation.summary,
                    keyDrivers: explanation.keyDrivers,
                    warnings: explanation.warnings,
                    fullText: polishedText || explanation.fullText,
                    rankedStacks: explanation.rankedStacks,
                },
            },
        });
    } catch (err) {
        next(err);
    }
});

// POST /api/projects/:projectId/sensitivity — Sensitivity analysis with optional weight overrides
router.post(
    '/sensitivity',
    [body('delta').optional().isFloat({ min: 0.01, max: 10 }).withMessage('Delta must be between 0.01 and 10')],
    validate,
    async (req, res, next) => {
        try {
            const { projectId } = req.params;
            const delta = req.body.delta || 1;
            // Allow frontend to pass temporary weight overrides for live sensitivity
            const weightOverrides = req.body.weightOverrides || {}; // { criterionId: newWeight }

            const [stacks, criteria] = await Promise.all([
                TechStack.find({ projectId }),
                Criterion.find({ projectId }).sort({ order: 1 }),
            ]);

            if (stacks.length < 2)
                return res.status(400).json({ success: false, message: 'At least 2 tech stacks are required' });
            if (criteria.length < 1)
                return res.status(400).json({ success: false, message: 'At least 1 criterion is required' });

            // Apply weight overrides if provided
            const effectiveCriteria = criteria.map((c) => {
                const cid = c._id.toString();
                if (weightOverrides[cid] !== undefined) {
                    return { ...c.toObject(), weight: parseFloat(weightOverrides[cid]) };
                }
                return c;
            });

            const sensitivityResult = runSensitivity(stacks, effectiveCriteria, delta);

            res.json({ success: true, data: sensitivityResult });
        } catch (err) {
            next(err);
        }
    }
);

// GET /api/projects/:projectId/decisions
router.get('/', async (req, res, next) => {
    try {
        const decisions = await Decision.find({ projectId: req.params.projectId }).sort({ createdAt: -1 });
        res.json({ success: true, data: decisions });
    } catch (err) {
        next(err);
    }
});

// GET /api/projects/:projectId/decisions/:id
router.get('/:id', async (req, res, next) => {
    try {
        const decision = await Decision.findOne({
            _id: req.params.id,
            projectId: req.params.projectId,
        });
        if (!decision) return res.status(404).json({ success: false, message: 'Decision not found' });
        res.json({ success: true, data: decision });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
