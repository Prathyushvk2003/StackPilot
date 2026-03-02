/**
 * SensitivityPanel.jsx — Interactive sensitivity analysis.
 * Users adjust weights to see how rankings change in real time.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useDecision } from '../context/DecisionContext';

export default function SensitivityPanel({ criteria, stacks }) {
    const { computeSensitivity, sensitivity } = useDecision();
    const [localWeights, setLocalWeights] = useState({});
    const debounceRef = useRef(null);

    // Init local weights from criteria
    useEffect(() => {
        const init = {};
        criteria.forEach((c) => { init[c._id] = c.weight; });
        setLocalWeights(init);
    }, [criteria]);

    const totalWeight = Object.values(localWeights).reduce((s, w) => s + w, 0);

    const handleWeightSlide = useCallback((cId, value) => {
        setLocalWeights((prev) => ({ ...prev, [cId]: Number(value) }));

        // Debounce API call to avoid flooding backend
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            computeSensitivity({ ...localWeights, [cId]: Number(value) }, 1);
        }, 400);
    }, [computeSensitivity, localWeights]);

    const rankColor = (rank) => {
        if (rank === 1) return '#fbbf24';
        if (rank === 2) return '#94a3b8';
        if (rank === 3) return '#d97706';
        return '#64748b';
    };

    return (
        <div className="glass-card p-6">
            <div className="mb-5">
                <h3 className="text-lg font-semibold text-slate-100 mb-1">🔄 Live Sensitivity Analysis</h3>
                <p className="text-xs text-slate-500">
                    Adjust weights below to see how rankings shift. This shows which criteria are "swing" criteria that can flip the winner.
                </p>
            </div>

            {/* Adjustable weights */}
            <div className="space-y-3 mb-6">
                {criteria.map((c) => {
                    const w = localWeights[c._id] || c.weight;
                    const norm = totalWeight > 0 ? ((w / totalWeight) * 100).toFixed(1) : '0.0';
                    return (
                        <div key={c._id} className="flex items-center gap-4">
                            <div className="w-36 text-xs text-slate-400 truncate" title={c.name}>{c.name}</div>
                            <input type="range" min="0.1" max="10" step="0.1" value={w}
                                onChange={(e) => handleWeightSlide(c._id, e.target.value)}
                                className="flex-1" />
                            <span className="w-10 text-sm font-bold text-slate-300 text-right">{parseFloat(w).toFixed(1)}</span>
                            <span className="w-14 text-right text-xs px-2 py-0.5 rounded-full"
                                style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}>
                                {norm}%
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Live ranking output */}
            {sensitivity && (
                <div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">Adjusted Ranking</h4>
                    <div className="space-y-2">
                        {sensitivity.baseRanking?.map((s) => (
                            <div key={s.stackId} className="flex items-center justify-between p-3 rounded-xl"
                                style={{ background: 'rgba(15,15,26,0.7)', border: `1px solid ${rankColor(s.rank)}33` }}>
                                <div className="flex items-center gap-3">
                                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                                        style={{ background: rankColor(s.rank) + '22', color: rankColor(s.rank) }}>
                                        {s.rank}
                                    </span>
                                    <span className="text-sm text-slate-200">{s.stackName}</span>
                                </div>
                                <span className="text-sm font-bold" style={{ color: rankColor(s.rank) }}>
                                    {(s.totalScore * 10).toFixed(2)}/10
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Swing criteria */}
                    {sensitivity.sensitivityResults?.some((r) => r.isSwingCriterion) && (
                        <div className="mt-4 p-3 rounded-xl text-xs"
                            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
                            <div className="font-semibold mb-1">⚠️ Swing Criteria Detected:</div>
                            {sensitivity.sensitivityResults
                                .filter((r) => r.isSwingCriterion)
                                .map((r) => (
                                    <div key={r.criterionId}>• {r.criterionName} — small weight changes can flip the winner</div>
                                ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
