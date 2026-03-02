/**
 * Results.jsx — Step 3: Display ranked results, score breakdown, radar chart,
 * sensitivity analysis, explanations, and export button.
 */
import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDecision } from '../context/DecisionContext';
import RadarChart from '../components/RadarChart';
import ExplanationPanel from '../components/ExplanationPanel';
import SensitivityPanel from '../components/SensitivityPanel';
import ExportButton from '../components/ExportButton';

const RANK_MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' };

export default function Results() {
    const navigate = useNavigate();
    const { project, stacks, criteria, decision } = useDecision();

    useEffect(() => {
        if (!project) navigate('/');
        else if (!decision) navigate('/evaluate');
    }, [project, decision, navigate]);

    const rankedStacks = decision?.decision?.rankedStacks || [];
    const explanation = decision?.explanation;

    // Build a color map: stackId → color (from TechStack.color)
    const stackColors = useMemo(() => {
        const map = {};
        stacks.forEach((s) => { map[s._id] = s.color; });
        return map;
    }, [stacks]);

    if (!decision) return null;

    const scoreColor = (score) => {
        if (score >= 7.5) return '#34d399';
        if (score >= 5) return '#fbbf24';
        return '#f87171';
    };

    return (
        <div className="space-y-6 animate-slide-up">
            {/* Header */}
            <div className="text-center pb-4">
                <div className="text-5xl mb-3">📊</div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">Decision Results</h1>
                <p className="text-slate-400 text-sm">
                    Computed using the Weighted Sum Model (MCDA) · <span className="text-indigo-300">{project?.name}</span>
                </p>
            </div>

            {/* Action bar */}
            <div className="flex flex-wrap gap-3 items-center justify-between glass-card p-4">
                <div className="flex gap-2 flex-wrap">
                    <button onClick={() => navigate('/evaluate')} className="btn-secondary text-xs">
                        ← Back to Evaluate
                    </button>
                    <ExportButton />
                </div>
                <div className="text-xs text-slate-500">
                    {rankedStacks.length} stacks · {criteria.length} criteria
                </div>
            </div>

            {/* Ranking Table */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-slate-100 mb-4">🏆 Final Ranking</h3>
                <div className="space-y-3">
                    {rankedStacks.map((stack) => {
                        const score = (stack.totalScore * 10).toFixed(2);
                        const pct = ((stack.totalScore / 10) * 100).toFixed(1); // totalScore is 0–10 scale (0–1 * 10)
                        const color = stackColors[stack.stackId] || '#6366f1';
                        return (
                            <div key={stack.stackId} className={`p-4 rounded-xl transition-all ${stack.rank === 1 ? 'ring-1 ring-yellow-500/30' : ''}`}
                                style={{ background: 'rgba(15,15,26,0.8)', border: `1px solid ${color}33` }}>
                                <div className="flex items-center gap-4 mb-2">
                                    <span className="text-2xl">{RANK_MEDALS[stack.rank] || `#${stack.rank}`}</span>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-slate-100">{stack.stackName}</span>
                                            <span className="text-lg font-bold" style={{ color: scoreColor(parseFloat(score)) }}>
                                                {score} / 10
                                            </span>
                                        </div>
                                        {/* Score bar */}
                                        <div className="mt-2 h-2 rounded-full bg-slate-800 overflow-hidden">
                                            <div className="h-full rounded-full transition-all duration-700"
                                                style={{ width: `${Math.min(parseFloat(score) * 10, 100)}%`, background: `linear-gradient(90deg, ${color}, ${color}cc)` }} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Score Breakdown Table */}
            <div className="glass-card p-6 overflow-x-auto">
                <h3 className="text-lg font-semibold text-slate-100 mb-1">🔬 Score Breakdown</h3>
                <p className="text-xs text-slate-500 mb-4">Contribution per criterion = Normalized Weight × Adjusted Score</p>
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-slate-700/50">
                            <th className="text-left py-2 pr-4 text-slate-400 font-medium">Stack</th>
                            {criteria.map((c) => (
                                <th key={c._id} className="text-center py-2 px-2 text-slate-400 font-medium whitespace-nowrap">
                                    {c.name}<br />
                                    <span className="text-indigo-400 font-bold">
                                        {rankedStacks[0]?.breakdown?.find((b) => b.criterionId === c._id?.toString())?.normalizedWeight != null
                                            ? ((rankedStacks[0].breakdown.find((b) => b.criterionId === c._id?.toString()).normalizedWeight) * 100).toFixed(1) + '%'
                                            : '—'}
                                    </span>
                                </th>
                            ))}
                            <th className="text-center py-2 px-2 text-slate-400 font-medium">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rankedStacks.map((stack) => (
                            <tr key={stack.stackId} className="border-b border-slate-800/30 hover:bg-indigo-950/20 transition-colors">
                                <td className="py-3 pr-4">
                                    <div className="flex items-center gap-2">
                                        <span style={{ color: stackColors[stack.stackId] || '#6366f1' }}>
                                            {RANK_MEDALS[stack.rank] || `#${stack.rank}`}
                                        </span>
                                        <span className="font-medium text-slate-200">{stack.stackName}</span>
                                    </div>
                                </td>
                                {criteria.map((c) => {
                                    const item = stack.breakdown?.find((b) => b.criterionId === c._id?.toString() || b.criterionId === c._id);
                                    return (
                                        <td key={c._id} className="text-center py-3 px-2">
                                            {item ? (
                                                <div>
                                                    <div className="font-bold" style={{ color: scoreColor(item.rawScore) }}>
                                                        {item.rawScore}/10
                                                    </div>
                                                    <div className="text-slate-500 text-xs">+{(item.weightedContribution * 10).toFixed(2)}</div>
                                                </div>
                                            ) : <span className="text-slate-600">—</span>}
                                        </td>
                                    );
                                })}
                                <td className="text-center py-3 px-2 font-bold text-lg" style={{ color: scoreColor(stack.totalScore * 10) }}>
                                    {(stack.totalScore * 10).toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Radar Chart + Sensitivity side-by-side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <RadarChart rankedStacks={rankedStacks} criteria={criteria} stackColors={stackColors} />
                <SensitivityPanel criteria={criteria} stacks={stacks} />
            </div>

            {/* Explanation */}
            {explanation && <ExplanationPanel explanation={explanation} />}
        </div>
    );
}
