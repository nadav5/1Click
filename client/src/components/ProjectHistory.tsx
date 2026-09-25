import React, { useEffect, useState } from 'react';
import { History, ExternalLink, ChevronLeft, CheckCircle2, Clock } from 'lucide-react';

interface Project {
  _id: string;
  productUrl: string;
  status: string;
  progressStep: string;
  targetLanguage: string;
  designStyle: string;
  copyData?: { brandName?: string };
  createdAt: string;
}

interface ProjectHistoryProps {
  onSelectProject: (projectId: string) => void;
  currentProjectId?: string | null;
}

export const ProjectHistory: React.FC<ProjectHistoryProps> = ({ onSelectProject, currentProjectId }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setProjects(data.data);
      }
    } catch (err) {
      console.error('Failed to load project history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 8000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return null;
  if (projects.length === 0) return null;

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-400" />
          <h3 className="text-base font-bold text-white">היסטוריית חנויות שנוצרו ({projects.length})</h3>
        </div>
        <button
          onClick={fetchHistory}
          className="text-xs text-slate-400 hover:text-white transition"
        >
          רענן
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {projects.map((p) => {
          const isSelected = p._id === currentProjectId;
          const isDone = p.status === 'COMPLETED';

          return (
            <div
              key={p._id}
              onClick={() => onSelectProject(p._id)}
              className={`p-4 rounded-2xl border cursor-pointer transition text-right space-y-2 ${
                isSelected
                  ? 'bg-indigo-600/15 border-indigo-500 shadow-md shadow-indigo-500/10'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400 font-mono">
                  {p.copyData?.brandName || `פרויקט ${p._id.slice(-6)}`}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                    isDone
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5 animate-spin" />}
                  <span>{p.status}</span>
                </span>
              </div>

              <p className="text-xs text-slate-400 truncate dir-ltr">{p.productUrl}</p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                <span>{new Date(p.createdAt).toLocaleDateString('he-IL')}</span>
                <span className="capitalize">{p.designStyle} | {p.targetLanguage.toUpperCase()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
