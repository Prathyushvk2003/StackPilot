/**
 * App.jsx — Root component with routing and layout.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { DecisionProvider } from './context/DecisionContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import NewProject from './pages/NewProject';
import Evaluate from './pages/Evaluate';
import Results from './pages/Results';

export default function App() {
    return (
        <BrowserRouter>
            <DecisionProvider>
                <div className="min-h-screen animated-bg">
                    <Navbar />
                    <main className="container mx-auto px-4 py-8 max-w-6xl">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/new" element={<NewProject />} />
                            <Route path="/evaluate" element={<Evaluate />} />
                            <Route path="/results" element={<Results />} />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </main>
                </div>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        style: {
                            background: '#1a1a2e',
                            color: '#e2e8f0',
                            border: '1px solid rgba(99,102,241,0.3)',
                            borderRadius: '12px',
                        },
                        success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
                        error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
                    }}
                />
            </DecisionProvider>
        </BrowserRouter>
    );
}
