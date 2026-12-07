import React from 'react';
import '@/styles/tour-overview-hybrid.css';
import '@/components/courses/course-detail/coursePageTop82.css';

type CoursesTab = 'explore' | 'top100';
const TABS = [
  { id: 'explore' as const, label: 'Courses' },
  { id: 'top100' as const, label: 'Top 100' },
];

interface CoursesShellTabsProps {
  activeTab: CoursesTab;
  onTabChange: (tab: CoursesTab) => void;
  docked?: boolean;
}

/** Brief 118 — the canonical cp82 segmented switcher on both Courses tabs. */
export const CoursesShellTabs: React.FC<CoursesShellTabsProps> = ({ activeTab, onTabChange, docked = false }) => (
  <div data-courses-controls={docked ? 'docked' : 'in-place'} style={{ paddingBottom: !docked && activeTab === 'top100' ? 8 : 0 }}>
    <div className="ov48-switcher cp82-switcher" data-docked={docked ? 'true' : undefined} role="tablist" aria-label="Courses Sections" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
      {TABS.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button key={tab.id} type="button" role="tab" aria-pressed={active} aria-selected={active} onClick={() => onTabChange(tab.id)}>
            {tab.label}
          </button>
        );
      })}
    </div>
  </div>
);

export default CoursesShellTabs;
