import React, { useEffect, useState } from 'react';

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
    <div className="bg-[#fefefe] border border-[#000000] p-6 sm:p-10 space-y-6" style={{ borderRadius: '3px' }}>
      
      {/* Section Header with Count */}
      <div className="border-b border-[#000000] pb-4 flex items-baseline justify-between">
        <div>
          <span className="text-[11px] uppercase tracking-[0.02em] font-medium text-[#666666] block mb-0.5">
            PROJECT CATALOG
          </span>
          <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
            GENERATED EDITIONS [{projects.length}]
          </h3>
        </div>
        <button
          onClick={fetchHistory}
          className="text-[11px] uppercase font-bold tracking-[0.015em] text-[#000000] hover:text-[#666666] transition-none"
        >
          REFRESH ↺
        </button>
      </div>

      {/* 4-Column Range Grid with 3px gaps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[3px] bg-[#000000] border border-[#000000]" style={{ borderRadius: '3px' }}>
        {projects.map((p) => {
          const isSelected = p._id === currentProjectId;
          const isDone = p.status === 'COMPLETED';

          return (
            <div
              key={p._id}
              onClick={() => onSelectProject(p._id)}
              className={`p-5 cursor-pointer transition-none flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#e3e2e2]'
                  : 'bg-[#fefefe] hover:bg-[#eceeee]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono border-b border-[#c3c3c3] pb-2 mb-3">
                  <span className="font-bold text-[#000000]">
                    {p.copyData?.brandName?.toUpperCase() || `PROJECT ${p._id.slice(-6).toUpperCase()}`}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#000000]">
                    [{isDone ? 'READY' : p.status}]
                  </span>
                </div>

                <p className="text-[11px] text-[#666666] truncate font-mono mb-2 dir-ltr">
                  {p.productUrl}
                </p>
              </div>

              <div className="flex items-center justify-between text-[10px] uppercase font-medium text-[#aeaaaa] pt-3 border-t border-[#c3c3c3]">
                <span>{new Date(p.createdAt).toLocaleDateString('en-GB')}</span>
                <span>{p.targetLanguage.toUpperCase()} / {p.designStyle.toUpperCase()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
