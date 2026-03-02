/**
 * Navbar.jsx — Top navigation with logo and step links.
 */
import { Link, useLocation } from 'react-router-dom';
import { useDecision } from '../context/DecisionContext';

const steps = [
    { path: '/new', label: '1. Profile', icon: '🏗️' },
    { path: '/evaluate', label: '2. Evaluate', icon: '⚖️' },
    { path: '/results', label: '3. Results', icon: '📊' },
];

export default function Navbar() {
    const location = useLocation();
    const { project } = useDecision();

    return (
        <nav className="sticky top-0 z-50" style={{ background: 'rgba(15,15,26,0.9)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
            <div className="container mx-auto px-4 max-w-6xl flex items-center justify-between h-16">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <span className="text-2xl">🧭</span>
                    <span className="font-bold text-lg" style={{ background: 'linear-gradient(135deg,#818cf8,#c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        StackPilot
                    </span>
                    <span className="text-xs text-slate-500 hidden sm:block ml-1">Decision Companion</span>
                </Link>

                {/* Steps */}
                {project && (
                    <div className="flex items-center gap-1">
                        {steps.map((step) => {
                            const active = location.pathname === step.path;
                            return (
                                <Link
                                    key={step.path}
                                    to={step.path}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${active ? 'step-active' : 'step-inactive hover:step-completed'
                                        }`}
                                >
                                    <span>{step.icon}</span>
                                    <span className="hidden sm:block">{step.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Project badge */}
                {project && (
                    <div className="glass-card px-3 py-1.5 text-xs text-indigo-300 hidden md:flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                        {project.name}
                    </div>
                )}
            </div>
        </nav>
    );
}
