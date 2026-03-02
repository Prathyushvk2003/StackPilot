/**
 * Home.jsx — Landing page with hero section and recent projects list.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjects } from '../api/apiClient';
import { useDecision } from '../context/DecisionContext';
import toast from 'react-hot-toast';

export default function Home() {
    const navigate = useNavigate();
    const { loadProject, resetDecision } = useDecision();
    const [projects, setProjects] = useState([]);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        getProjects()
            .then((r) => setProjects(r.data.data))
            .catch(() => toast.error('Could not load projects'))
            .finally(() => setFetching(false));
    }, []);

    const handleLoad = async (id) => {
        await loadProject(id);
        navigate('/evaluate');
    };

    const stageBadge = { idea: '💡', mvp: '🚀', growth: '📈', scale: '🌐' };
    const budgetColor = { bootstrap: 'text-emerald-400', seed: 'text-sky-400', 'series-a': 'text-violet-400', 'series-b+': 'text-amber-400' };

    return (
        <div className="animate-fade-in">
            {/* Hero */}
            <section className="text-center py-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium mb-6"
                    style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc' }}>
                    ✨ Deterministic · Transparent · Explainable
                </div>
                <h1 className="text-5xl md:text-6xl font-extrabold mb-4 leading-tight"
                    style={{ background: 'linear-gradient(135deg, #e0e7ff, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Choose Your Stack<br />With Confidence
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10">
                    StackPilot uses a <strong className="text-indigo-300">Multi-Criteria Decision Analysis (MCDA)</strong> model
                    to evaluate, rank, and explain tech stack choices — transparently, with no black boxes.
                </p>
                <div className="flex gap-4 justify-center flex-wrap">
                    <button className="btn-primary text-base px-8 py-4" onClick={() => { resetDecision(); navigate('/new'); }}>
                        🆕 Start New Evaluation
                    </button>
                </div>

                {/* Feature Pills */}
                <div className="flex flex-wrap justify-center gap-3 mt-10">
                    {[
                        ['⚖️', 'Weighted Scoring'],
                        ['🔄', 'Live Sensitivity'],
                        ['🕸️', 'Radar Charts'],
                        ['📝', 'Rule-based Explanations'],
                        ['💾', 'Export Summary'],
                        ['🤖', 'Optional AI Polish'],
                    ].map(([icon, label]) => (
                        <span key={label} className="badge" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc', padding: '6px 14px' }}>
                            {icon} {label}
                        </span>
                    ))}
                </div>
            </section>

            {/* How it works */}
            <section className="mb-16">
                <h2 className="text-2xl font-bold text-center text-slate-200 mb-8">How It Works</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { step: '01', title: 'Define Your Startup', desc: 'Enter your startup stage, team size, budget, product type, and scalability expectations.', icon: '🏗️' },
                        { step: '02', title: 'Compare Stacks', desc: 'Add candidate tech stacks and rate each one across your custom evaluation criteria.', icon: '⚖️' },
                        { step: '03', title: 'Get Clear Answers', desc: 'See ranked results, score breakdowns, radar charts, and transparent explanations of why each stack ranked where it did.', icon: '📊' },
                    ].map((item) => (
                        <div key={item.step} className="glass-card glass-card-hover p-6">
                            <div className="text-4xl mb-4">{item.icon}</div>
                            <div className="text-xs font-bold text-indigo-400 mb-2 tracking-widest">STEP {item.step}</div>
                            <h3 className="text-lg font-semibold text-slate-100 mb-2">{item.title}</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Recent Projects */}
            <section>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-200">Recent Evaluations</h2>
                    {projects.length > 0 && (
                        <span className="text-xs text-slate-500">{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
                    )}
                </div>

                {fetching ? (
                    <div className="text-center text-slate-500 py-8">Loading projects…</div>
                ) : projects.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <div className="text-5xl mb-4">🗒️</div>
                        <p className="text-slate-400">No evaluations yet. Start one above!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {projects.map((p) => (
                            <button
                                key={p._id}
                                onClick={() => handleLoad(p._id)}
                                className="glass-card glass-card-hover p-5 text-left w-full"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">{stageBadge[p.stage] || '📁'}</span>
                                            <span className="font-semibold text-slate-100">{p.name}</span>
                                        </div>
                                        <div className="text-xs text-slate-500 mt-1">{p.productType} · {p.teamSize} person team</div>
                                    </div>
                                    <span className={`text-xs font-medium ${budgetColor[p.budget] || 'text-slate-400'}`}>
                                        {p.budget}
                                    </span>
                                </div>
                                <div className="flex gap-2 flex-wrap">
                                    <span className="badge text-indigo-300" style={{ background: 'rgba(99,102,241,0.1)' }}>{p.stage}</span>
                                    <span className="badge text-teal-300" style={{ background: 'rgba(20,184,166,0.1)' }}>{p.scalabilityExpectation} scale</span>
                                </div>
                                <div className="text-xs text-slate-600 mt-3">
                                    {new Date(p.createdAt).toLocaleDateString()} · Click to continue →
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
