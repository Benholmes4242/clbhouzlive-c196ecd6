import React from 'react';
import { useTranslation } from 'react-i18next';
import '@/styles/tour-overview-hybrid.css';
import '@/components/courses/course-detail/coursePageTop82.css';

export type CourseTabId = 'course' | 'you' | 'legends' | 'reviews' | 'media';

interface CourseTabsProps {
  activeTab: CourseTabId;
  onChange: (tab: CourseTabId) => void;
  reviewCount?: number;
  mediaCount?: number;
}

const TABS: { id: CourseTabId; labelKey: string }[] = [
  { id: 'course',  labelKey: 'courseDetail.tabs.course' },
  { id: 'you',     labelKey: 'courseDetail.tabs.you' },
  { id: 'legends', labelKey: 'courseDetail.tabs.legends' },
  { id: 'reviews', labelKey: 'courseDetail.tabs.reviews' },
  { id: 'media',   labelKey: 'courseDetail.tabs.media' },
];

/**
 * CourseTabs — Modal tab bar for the course detail sheet.
 * Brief 82 §6: the tour pages' segmented switcher (.ov48-switcher).
 */
export function CourseTabs({ activeTab, onChange, reviewCount, mediaCount }: CourseTabsProps) {
  const { t } = useTranslation('courses');

  const getLabel = (tab: { id: CourseTabId; labelKey: string }) => {
    const base = t(tab.labelKey);
    if (tab.id === 'reviews' && reviewCount) return `${base} (${reviewCount})`;
    if (tab.id === 'media' && mediaCount) return `${base} (${mediaCount})`;
    return base;
  };

  return (
    <div
      className="ov48-switcher cp82-switcher"
      data-course-controls={'modal'}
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
          onClick={() => onChange(tab.id)}
        >
          {getLabel(tab)}
        </button>
      ))}
    </div>
  );
}
