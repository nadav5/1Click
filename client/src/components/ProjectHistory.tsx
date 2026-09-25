import React, { useEffect, useState } from 'react';
import { History, Check, Clock } from 'lucide-react';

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

  if (loading || projects.length === 0) return null;

  return (
    <div className="bg-[#ffffff] border border-[#d6d6d6] rounded-[24px] p-6 sm:p-8 space-y-4">
      <div className="flex items-center justify-between border-b border-[#f5f5f7] pb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#707070]" />
          <h3 className="text-[17px] font-semibold text-[#1d1d1f]">חנויות שנוצרו לאחרונה ({projects.length})</h3>
        </div>
        <button
          onClick={fetchHistory}
          className="text-[13px] text-[#0066cc] hover:underline transition"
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
              className={`p-4 rounded-[16px] border cursor-pointer transition text-right space-y-2 ${
                isSelected
                  ? 'bg-[#f5f5f7] border-[#0071e3]'
                  : 'bg-[#ffffff] border-[#d6d6d6] hover:bg-[#f5f5f7]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[#1d1d1f]">
                  {p.copyData?.brandName || `פרויקט ${p._id.slice(-6)}`}
                </span>
                <span
                  className={`text-[11px] font-normal px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    isDone
                      ? 'bg-[#e3f9e5] text-[#1b7a2b]'
                      : 'bg-[#fff5e5] text-[#b36b00]'
                  }`}
                >
                  {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : <Clock className="w-3 h-3 animate-spin" />}
                  <span>{isDone ? 'הושלם' : p.status}</span>
                </span>
              </div>

              <p className="text-[12px] text-[#707070] truncate dir-ltr">{p.productUrl}</p>

              <div className="flex items-center justify-between text-[11px] text-[#858585] pt-1 border-t border-[#f5f5f7]">
                <span>{new Date(p.createdAt).toLocaleDateString('he-IL')}</span>
                <span className="capitalize">{p.designStyle} • {p.targetLanguage.toUpperCase()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
