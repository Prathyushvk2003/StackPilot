/**
 * ExportButton.jsx — Downloads the full decision summary as a JSON file.
 */
import { useState } from 'react';
import { exportDecision } from '../api/apiClient';
import { useDecision } from '../context/DecisionContext';
import toast from 'react-hot-toast';

export default function ExportButton() {
    const { project } = useDecision();
    const [downloading, setDownloading] = useState(false);

    const handleExport = async () => {
        if (!project?._id) return;
        setDownloading(true);
        try {
            const res = await exportDecision(project._id);
            const blob = new Blob([JSON.stringify(JSON.parse(await res.data.text()), null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `stackpilot-${project.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Decision summary exported!');
        } catch (e) {
            toast.error('Export failed. Please try again.');
        } finally {
            setDownloading(false);
        }
    };

    return (
        <button onClick={handleExport} disabled={downloading || !project} className="btn-secondary">
            {downloading ? '⏳ Exporting…' : '💾 Export Summary (JSON)'}
        </button>
    );
}
