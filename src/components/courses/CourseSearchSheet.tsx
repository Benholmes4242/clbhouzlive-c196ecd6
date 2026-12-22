import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CourseNameStatus } from '@/features/course-status/CourseStatusMark';
import { useTranslation } from 'react-i18next';
import { RequestCourseCTA } from '@/components/courses/RequestCourseCTA';
import { createPortal } from 'react-dom';
import { X, MapPin, Search, Check } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { useCourseSearch, getSuggestions } from '@/hooks/useCourseSearch';
import { getFlagCode } from '@/utils/countryFlags';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { FIGS, TITLE, SECTION_TITLE } from '@/lib/tokens/type';
import { courseSubScoreTone } from '@/features/courses/components/holes/analytical/tokens';
import { SHEET_CANVAS, SHEET_EDGE, surfaceWithAlpha } from '@/lib/tokens/surfaces';

interface Course {
  id: string;
  name: string;
  country: string;
  sub_country?: string;
  region: string;
  thumbnail_image?: string;
  rating?: number;
  played?: boolean;
}

interface CourseSearchSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCourse: (course: Course) => void;
  userId?: string;
  existingCourseIds?: string[];
  slotIndex?: number;
}

export function CourseSearchSheet({
  isOpen,
  onClose,
  onSelectCourse,
  userId,
  existingCourseIds = [],
  slotIndex
}: CourseSearchSheetProps) {
  const { t } = useTranslation('courses');
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Course[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const { data: searchResults, loading, error, refetch } = useCourseSearch(query, {
    debounceMs: 250,
    limit: 20,
    userId
  });

  const isSearchMode = query.trim().length > 0;

  // Sort suggestions: un-added first, then already-added
  const sortedSuggestions = React.useMemo(() => {
    if (!suggestions.length) return [];
    const notAdded = suggestions.filter(s => !existingCourseIds.includes(s.id));
    const added = suggestions.filter(s => existingCourseIds.includes(s.id));
    return [...notAdded, ...added];
  }, [suggestions, existingCourseIds]);

  const items = isSearchMode ? searchResults : sortedSuggestions;

  // Load suggestions when sheet opens
  useEffect(() => {
    if (isOpen && userId) {
      getSuggestions(userId).then(setSuggestions).catch(() => setSuggestions([]));
    }
  }, [isOpen, userId]);

  // Body scroll lock & focus management
  useEffect(() => {
    if (isOpen) {
      returnFocusRef.current = document.activeElement as HTMLElement;
      const originalOverflow = document.body.style.overflow;
      const originalPaddingRight = document.body.style.paddingRight;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      
      setTimeout(() => inputRef.current?.focus(), 100);
      
      return () => {
        document.body.style.overflow = originalOverflow;
        document.body.style.paddingRight = originalPaddingRight;
      };
    } else {
      setQuery("");
      setSuggestions([]);
      setFocusedIndex(-1);
      setSelectingId(null);
      returnFocusRef.current?.focus();
    }
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex(prev => 
          prev < items.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex(prev => 
          prev > 0 ? prev - 1 : items.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < items.length) {
          handleSelectCourse(items[focusedIndex]);
        }
        break;
    }
  }, [items, focusedIndex, onClose]);

  // Handle course selection with brief flash delay
  const handleSelectCourse = useCallback((course: Course) => {
    if (existingCourseIds.includes(course.id)) return;
    
    setSelectingId(course.id);
    setTimeout(() => {
      onSelectCourse(course);
      onClose();
    }, 200);
  }, [existingCourseIds, onSelectCourse, onClose]);

  // Scroll focused item into view
  useEffect(() => {
    if (focusedIndex >= 0 && resultsRef.current) {
      const children = resultsRef.current.children;
      const resultElements = Array.from(children).filter(el => el.getAttribute('role') === 'button');
      const item = resultElements[focusedIndex] as HTMLElement;
      item?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [focusedIndex]);

  // Reset focused index when items change
  useEffect(() => {
    setFocusedIndex(-1);
  }, [items]);

  if (!isOpen) return null;

  const portalRoot = document.getElementById('portal-root') || document.body;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[10010] touch-none bg-black/40"
            onClick={onClose}
            onTouchMove={(e) => e.preventDefault()}
          />

          {/* Sheet */}
          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label={slotIndex !== undefined ? `Add course to position ${slotIndex + 1}` : "Search for a golf course"}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className={cn(
              "fixed z-[10011] overflow-hidden flex flex-col",
              isMobile 
                ? 'inset-x-0 bottom-0 rounded-t-[20px]' 
                : 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl rounded-2xl',
              "shadow-[0_-4px_32px_rgba(0,0,0,0.55)]"
            )}
            style={{
              maxHeight: 'min(85dvh, calc(100dvh - max(env(safe-area-inset-top, 47px), 47px) - 20px))',
              paddingBottom: isMobile ? 'env(safe-area-inset-bottom)' : 0,
              backgroundColor: SHEET_CANVAS,
              borderTop: `1px solid ${SHEET_EDGE}`,
            }}
          >
            {/* Handle bar */}
            {isMobile && (
              <div className="flex justify-center pt-2.5 pb-1">
                <div className="w-9 h-1 rounded-full bg-white/[0.18]" />
              </div>
            )}

            {/* Header */}
            <div className="px-5 pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 style={{ ...SECTION_TITLE, color: 'rgba(255,255,255,0.96)' }}>
                  {t('searchSheet.title')}
                </h3>
                <button
                  onClick={onClose}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-colors active:opacity-60"
                  style={{ backgroundColor: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.62)' }}
                  aria-label={t('searchSheet.closeA11y')}
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
              
              {/* Search input */}
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200"
                  style={{ color: isFocused ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.38)' }}
                />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={t('searchSheet.placeholder')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  className="w-full h-11 pl-10 pr-10 rounded-sq-sm text-sm transition-all duration-200 focus:outline-none"
                  style={{
                    backgroundColor: isFocused ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.06)',
                    color: 'rgba(255,255,255,0.96)',
                    caretColor: '#F8FAFC',
                    border: isFocused ? '1px solid rgba(255,255,255,0.28)' : '1px solid rgba(255,255,255,0.10)',
                    transition: 'background 140ms ease, border-color 140ms ease',
                  }}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-colors"
                    style={{ color: 'rgba(255,255,255,0.38)' }}
                    aria-label={t('searchSheet.clearSearchA11y')}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="relative flex-1 overflow-hidden">
              <div 
                ref={resultsRef}
                className="h-full overflow-y-auto overscroll-contain px-3 py-2"
              >
                {loading ? (
                  <SkeletonList rows={6} />
                ) : error ? (
                  <div className="p-8 text-center">
                    <p className="text-sm mb-3" style={{ color: 'rgba(255,255,255,0.62)' }}>{t('searchSheet.trouble')}</p>
                    <button
                      onClick={() => refetch()}
                      className="text-sm font-medium hover:underline"
                      style={{ color: '#F7931E' }}
                    >
                      {t('searchSheet.retry', { defaultValue: 'Retry' })}
                    </button>
                  </div>
                ) : items?.length ? (
                  <div>
                    {/* Suggestions label */}
                    {!isSearchMode && (
                      <p
                        className="uppercase tracking-[1.5px] mb-2 mt-1 px-1"
                        style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.38)' }}
                      >
                        {t('searchSheet.yourCourses')}
                      </p>
                    )}
                    {items.map((course, index) => (
                      <ResultRow
                        key={course.id}
                        course={course}
                        index={index}
                        onClick={() => handleSelectCourse(course)}
                        isFocused={index === focusedIndex}
                        onMouseEnter={() => setFocusedIndex(index)}
                        isAlreadyAdded={existingCourseIds.includes(course.id)}
                        isSelecting={selectingId === course.id}
                        isLast={index === items.length - 1}
                        animate={!loading}
                      />
                    ))}
                    <div className="h-6" />
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <div
                      data-course-search-empty-icon
                      className="mx-auto mb-4 flex items-center justify-center"
                      style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(255,255,255,.08)' }}
                    >
                      <MapPin className="w-5 h-5" style={{ color: 'rgba(248,250,252,.62)' }} />
                    </div>
                    <p style={{ fontSize: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.96)' }}>
                      {query ? "No courses found" : "Search for a course"}
                    </p>
                    <p style={{ fontSize: '13px', fontWeight: 400, color: 'rgba(255,255,255,0.38)', marginTop: '4px' }}>
                      {query ? "Try a different search term" : "Start typing to find courses"}
                    </p>
                    {query ? (
                      <div className="mt-4 flex justify-center">
                        <RequestCourseCTA variant="button" prefillName={query} />
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Bottom scroll fade */}
              {items && items.length > 4 && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-6 pointer-events-none"
                  style={{ background: `linear-gradient(to top, ${SHEET_CANVAS}, ${surfaceWithAlpha(SHEET_CANVAS, 0)})` }}
                />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    portalRoot
  );
}

interface ResultRowProps {
  course: Course;
  index: number;
  onClick: () => void;
  isFocused: boolean;
  onMouseEnter: () => void;
  isAlreadyAdded?: boolean;
  isSelecting?: boolean;
  isLast?: boolean;
  animate?: boolean;
}

function ResultRow({ course, index, onClick, isFocused, onMouseEnter, isAlreadyAdded, isSelecting, isLast, animate }: ResultRowProps) {
  const { t } = useTranslation('courses');
  const [imgError, setImgError] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, delay: Math.min(index * 0.05, 0.3) }}
      whileTap={!isAlreadyAdded ? { opacity: 0.7 } : {}}
      className={cn(
        "p-3 rounded-xl cursor-pointer transition-all duration-150",
        isAlreadyAdded && "opacity-50 cursor-not-allowed",
      )}
      style={{
        backgroundColor: isSelecting
          ? 'rgba(247,147,30,0.14)'
          : isFocused
            ? 'rgba(247,147,30,0.08)'
            : 'transparent',
      }}
      onClick={isAlreadyAdded ? undefined : onClick}
      onKeyDown={isAlreadyAdded ? undefined : handleKeyDown}
      onMouseEnter={onMouseEnter}
    >
      <div className="flex items-center gap-3">
        {course.thumbnail_image && !imgError ? (
          <img 
            src={course.thumbnail_image} 
            alt="" 
            className="w-12 h-12 object-cover flex-shrink-0"
            style={{
              borderRadius: '10px',
              
            }}
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="w-12 h-12 flex items-center justify-center flex-shrink-0"
            style={{
              borderRadius: '10px',
              backgroundColor: 'rgba(247,147,30,0.12)',
            }}
          >
            <MapPin className="w-5 h-5" style={{ color: '#F7931E' }} />
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <CourseNameStatus as="div" courseId={course.id} name={course.name}>
            <div className="truncate" style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.96)' }}>
              {course.name}
            </div>
          </CourseNameStatus>
          <div className="flex items-center gap-1.5 mt-0.5" style={{ fontSize: '13px', color: 'rgba(255,255,255,0.62)' }}>
            {(() => {
              const flagCode = getFlagCode(course.country);
              return flagCode ? (
                <img 
                  src={`https://flagicons.lipis.dev/flags/4x3/${flagCode.toLowerCase()}.svg`}
                  alt={`${course.country} flag`}
                  className="w-4 h-3 rounded-sm object-cover"
                />
              ) : null;
            })()}
            <span className="truncate">{course.sub_country || course.region}</span>
            {course.rating != null && (
              <span>
                {t('searchSheet.ratingBullet', { defaultValue: '• ' })}
                <span style={{ color: courseSubScoreTone(course.rating), fontWeight: 600, ...FIGS }}>{course.rating.toFixed(1)}</span>
                <span style={{ color: 'rgba(255,255,255,0.38)', fontWeight: 400, fontSize: '11px', marginLeft: '2px' }}>{t('searchSheet.outOfTen')}</span>
              </span>
            )}
          </div>
        </div>

        {isAlreadyAdded && (
          <div
            className="flex items-center gap-1 px-2 py-0.5"
            style={{
              backgroundColor: 'rgba(247,147,30,0.14)',
              color: '#F7931E',
              fontSize: '11px',
              fontWeight: 600,
              borderRadius: '980px',
            }}
          >
            <Check className="w-3 h-3" style={{ color: '#F7931E' }} />
            {t('searchSheet.added')}
          </div>
        )}
      </div>

      {/* Inset divider */}
      {!isLast && (
        <div className="ml-[60px] mt-3" style={{ borderBottom: '0.5px solid rgba(255,255,255,0.10)' }} />
      )}
    </motion.div>
  );
}

function SkeletonList({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-1">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <Skeleton className="w-12 h-12 flex-shrink-0 rounded-[10px]" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 rounded-lg w-3/4" />
            <Skeleton className="h-3 rounded-lg w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
