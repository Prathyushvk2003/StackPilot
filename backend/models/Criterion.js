/**
 * Criterion.js — An evaluation criterion with a weight used in MCDA scoring.
 * Design decision: Raw weight is stored as entered; normalized weight is 
 * computed at decision time so users can freely adjust without worrying about
 * maintaining a sum of 1.0.
 */
const mongoose = require('mongoose');

const criterionSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: true,
        },
        name: {
            type: String,
            required: [true, 'Criterion name is required'],
            trim: true,
            maxlength: [80, 'Criterion name cannot exceed 80 characters'],
        },
        description: {
            type: String,
            maxlength: [300, 'Description cannot exceed 300 characters'],
            default: '',
        },
        // Raw weight as entered by the user (any positive number)
        weight: {
            type: Number,
            required: [true, 'Weight is required'],
            min: [0.1, 'Weight must be greater than 0'],
            max: [100, 'Weight cannot exceed 100'],
            default: 1,
        },
        // Higher is better (default) vs lower is better (e.g., cost)
        higherIsBetter: {
            type: Boolean,
            default: true,
        },
        order: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Criterion', criterionSchema);
