/**
 * export.js — Route to export a decision summary as downloadable JSON.
 * GET /api/projects/:projectId/export — Export the latest decision
 */
const express = require('express');
const router = express.Router({ mergeParams: true });
const Decision = require('../models/Decision');
const Project = require('../models/Project');
const TechStack = require('../models/TechStack');
const Criterion = require('../models/Criterion');

router.get('/', async (req, res, next) => {
    try {
        const { projectId } = req.params;

        const [project, stacks, criteria, decisions] = await Promise.all([
            Project.findById(projectId),
            TechStack.find({ projectId }),
            Criterion.find({ projectId }).sort({ order: 1 }),
            Decision.find({ projectId }).sort({ createdAt: -1 }).limit(1),
        ]);

        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        const latestDecision = decisions[0] || null;

        const exportPayload = {
            exportedAt: new Date().toISOString(),
            exportedBy: 'StackPilot v1.0.0',
            project: {
                id: project._id,
                name: project.name,
                stage: project.stage,
                teamSize: project.teamSize,
                budget: project.budget,
                productType: project.productType,
                scalabilityExpectation: project.scalabilityExpectation,
                description: project.description,
            },
            candidateStacks: stacks.map((s) => ({
                id: s._id,
                name: s.name,
                description: s.description,
                ratings: Object.fromEntries(s.ratings || new Map()),
            })),
            evaluationCriteria: criteria.map((c) => ({
                id: c._id,
                name: c.name,
                description: c.description,
                weight: c.weight,
                higherIsBetter: c.higherIsBetter,
            })),
            decision: latestDecision
                ? {
                    id: latestDecision._id,
                    createdAt: latestDecision.createdAt,
                    rankedStacks: latestDecision.rankedStacks,
                    normalizedWeights: Object.fromEntries(latestDecision.normalizedWeights || new Map()),
                    explanation: latestDecision.polishedExplanation || latestDecision.rawExplanation,
                }
                : null,
        };

        res.setHeader('Content-Disposition', `attachment; filename="stackpilot-${project.name.replace(/\s+/g, '-')}-${Date.now()}.json"`);
        res.setHeader('Content-Type', 'application/json');
        res.json(exportPayload);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
