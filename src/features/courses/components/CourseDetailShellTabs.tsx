import React from 'react';
import { useTranslation } from 'react-i18next';
import '@/styles/tour-overview-hybrid.css';
import '@/components/courses/course-detail/coursePageTop82.css';

type CourseDetailTab = 'course' | 'you' | 'legends' | 'reviews' | 'media';

const TABS: { id: CourseDetailTab; labelKey: string }[] = [
  { id: 'course',  labelKey: 'courseDetail.tabs.course' },
  { id: 'you',     labelKey: 'courseDetail.tabs.you' },
  { id: 'legends', labelKey: 'courseDetail.tabs.legends' },
  { id: 'reviews', labelKey: 'courseDetail.tabs.reviews' },
  { id: 'media',   labelKey: 'courseDetail.tabs.media' },
];

interface CourseDetailShellTabsProps {
  activeTab: CourseDetailTab;
  onTabChange: (tab: CourseDetailTab) => void;
  docked?: boolean;
}

/**
 * CourseDetailShellTabs — Brief 82 §6: the tour pages' segmented switcher
 * (.ov48-switcher), five equal columns; tabs, order and behaviour unchanged.
 * G2A: IslandDock owns the docked copy's gutter, glass and visibility;
 * GolfClubView supplies the same URL/analytics handler to both copies.
 */
export const CourseDetailShellTabs: React.FC<CourseDetailShellTabsProps> = ({
  activeTab,
  onTabChange,
  docked = false,
}) => {
  const { t } = useTranslation('courses');

  return (
    <div
      className="ov48-switcher cp82-switcher"
      data-course-controls={docked ? 'docked' : 'in-place'}
      data-docked={docked ? 'true' : undefined}
      role="tablist"
      aria-label={t('courseDetail.a11y.sections')}
    >
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-pressed={activeTab === tab.id}
          onClick={() => onTabChange(tab.id)}
        >
          {t(tab.labelKey)}
        </button>
      ))}
    </div>
  );
};

export default CourseDetailShellTabs;
