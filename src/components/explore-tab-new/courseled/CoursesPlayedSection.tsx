import { useCallback, useState, type ReactNode } from 'react';
import { fullViewportWidth, halfViewportWidth } from '@/utils/imageSrc';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, ArrowDown, ArrowUp } from 'lucide-react';

import { CourseImageFallback } from './CourseImageFallback';
import { A, SANS, FIGS, DISCOVER_FACT, PODIUM_ACCENT } from './tokens';
import { type BoardFilters } from './boardFilters';
/* S3.3 — THE SHEET STATES THE SAME APPLIED LINE AS THE PAGE, from the page's own
   formatter. No second wording lives here. */
import { describeFilterParts } from './describeFilters';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { r } from '@/lib/radius';
import { useBoardCourses, type BoardCourseRow } from './hooks/useBoardCourses';
import { useBoardCoursePlayers, type BoardCoursePlayer } from './hooks/useBoardCoursePlayers';
import { CoursesPlayedSeeAllSheet } from './CoursesPlayedSeeAllSheet';
import { CourseHolePanel } from './CourseHolePanel';
import { CourseCardPanel } from '@/features/courses/components/holes/analytical/CourseCardPanel';
import { CourseAnalyticsPanels } from '@/features/courses/components/holes/analytical/CourseAnalyticsPanels';
import { useCourseHoleAnalysis } from '@/hooks/gam/useCourseHoleAnalysis';
import { ListTerminalRow } from './ListTerminalRow';

/**
 * COURSES MOSAIC (BRIEF_COURSES_HOW_THEY_PLAYED — AMENDMENT F).
 *
 * IT ANSWERS HOW EACH COURSE PLAYED — that is what each row CONTAINS, not the
 * order they are in. get_board_courses ORDERS BY ROUNDS DESC (AMENDMENT B), so
 * the most-played course leads. THE ROWS RENDER IN THE RPC'S OWN ORDER AND
 * NOTHING IS SORTED CLIENT-SIDE (S1.3): a single round at +12.0 leading a
 * section is a claim the data cannot support.

 *
 * THE PANEL DOES NOT LIST MEMBERS (S3.1). It duplicated the board directly above
 * it and cost a query per open; the course's own analytics stand there instead.
 *
 * It still reads the page's one filter bar, still takes NO board key, and
 * switching Ranked by must leave it completely unchanged.
 */

const ROW_H = 46;
const RANK_W = 14;
const PLAYS_TO_W = 62;
const CHEVRON_W = 22;
/** S2.3 — a rise is GREEN, a fall is A.DIM. Red on this page means UNDER PAR. */
const TREND_UP = PODIUM_ACCENT.green;
const FEATURED_SCRIM = 'linear-gradient(180deg, rgba(0,0,0,0.14), rgba(0,0,0,0.04) 32%, rgba(0,0,0,0.76))';
const TILE_DEPTH_SCRIM = 'linear-gradient(180deg, rgba(0,0,0,0.10), rgba(0,0,0,0) 58%, rgba(0,0,0,0.18))';
const SMALL_TILE_IMAGE_H = 76;
/* Amendment I: two reserved name lines and one aligned data baseline. */
const SMALL_TILE_STRIP_H = 62;
/* M2.1 — the open tile's ring: 1px at 38% ink, the weight of the avatar-stack rings. */
const TILE_RING = 'rgba(248,250,252,0.38)';
const SMALL_TILE_H = SMALL_TILE_IMAGE_H + SMALL_TILE_STRIP_H;

const CAP = {
  fontSize: 9.5,
  fontWeight: 700,
  letterSpacing: '0.13em',
  textTransform: 'uppercase' as const,
  color: A.DIM,
};

export interface CoursesPlayedSectionProps {
  userId: string | undefined;
  /** The page's CURRENT filter state. The board key is deliberately absent. */
  filters: BoardFilters;
  onCoursePress?: (courseId: string) => void;
  onMemberPress?: (userId: string) => void;
}

export function CoursesPlayedSection({
  userId,
  filters,
  onCoursePress,
  onMemberPress,
}: CoursesPlayedSectionProps) {
  const { t } = useTranslation('courses');
  const [expanded, setExpanded] = useState(true);
  /* S2.5 — one row open at a time. */
  const [openId, setOpenId] = useState<string | null>(null);
  const [seeAll, setSeeAll] = useState(false);

  const appliedParts = describeFilterParts(filters, t as never);
  const courses = useBoardCourses(userId, filters, { limit: 5 });
  const rows = courses.data?.rows ?? [];
  const total = courses.data?.total ?? 0;

  const toggle = useCallback((id: string) => {
    setOpenId((cur) => (cur === id ? null : id));
  }, []);

  const toggleSection = useCallback(() => {
    setExpanded((current) => {
      if (current) setOpenId(null);
      return !current;
    });
  }, []);

  /* The member has already said which course they care about. */
  if (filters.courses === 'one') return null;

  if (courses.isPending) {
    return (
      <section aria-hidden style={{ fontFamily: SANS }}>
        <div style={{ height: 19, width: 254, background: A.PANEL, borderRadius: 3 }} />
        <div style={{ height: 10, width: 142, marginTop: 6, background: A.PANEL, borderRadius: 3 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginTop: 12 }}>
          <div style={{ gridColumn: '1 / -1', height: 132, background: A.PANEL, borderRadius: 10 }} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ height: SMALL_TILE_H, background: A.PANEL, borderRadius: 10 }} />
          ))}
        </div>
      </section>
    );
  }

  if (rows.length === 0) return null;

  const featured = rows[0];
  const pairs: BoardCourseRow[][] = [];
  for (let index = 1; index < rows.length; index += 2) pairs.push(rows.slice(index, index + 2));

  return (
    <section style={{ fontFamily: SANS, ...FIGS }}>
      <ListTerminalRow
        label={t('discover.coursesPlayed.title', 'How the courses played')}
        onPress={toggleSection}
        expanded={expanded}
      />
      {expanded ? (
        <div
          style={{
            marginTop: 8,
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 8,
          }}
        >
          <FeaturedCourseCard
            row={featured}
            userId={userId}
            filters={filters}
            onCoursePress={onCoursePress}
          />

          {pairs.map((pair) => (
            <CourseMosaicPair
              key={pair.map((row) => row.course_id).join(':')}
              rows={pair}
              openId={openId}
              onToggle={toggle}
              userId={userId}
              filters={filters}
              onCoursePress={onCoursePress}
            />
          ))}
          {total > 5 && (
            <div style={{ gridColumn: '1 / -1' }}>
              <ListTerminalRow
                label={t('discover.coursesPlayed.seeAll', 'See all {{count}} courses', { count: total })}
                onPress={() => setSeeAll(true)}
                borderless
              />
            </div>
          )}
        </div>
      ) : null}

      <CoursesPlayedSeeAllSheet
        open={seeAll}
        onClose={() => setSeeAll(false)}
        userId={userId}
        filters={filters}
        appliedParts={appliedParts}
        board="played"
        onBoardChange={() => {}}
        onCoursePress={onCoursePress}
        onMemberPress={onMemberPress}
      />
    </section>
  );
}

function CourseMosaicPair({
  rows,
  openId,
  onToggle,
  userId,
  filters,
  onCoursePress,
}: {
  rows: BoardCourseRow[];
  openId: string | null;
  onToggle: (id: string) => void;
  userId: string | undefined;
  filters: BoardFilters;
  onCoursePress?: (courseId: string) => void;
}) {
  const openRow = rows.find((row) => row.course_id === openId);
  return (
    <>
      {rows.map((row) => (
        <CourseMosaicTile
          key={row.course_id}
          row={row}
          featured={false}
          open={openId === row.course_id}
          onToggle={() => onToggle(row.course_id)}
          fullWidth={rows.length === 1}
        />
      ))}
      {openRow && (
        <CourseMosaicPanel row={openRow} userId={userId} filters={filters} onCoursePress={onCoursePress} />
      )}
    </>
  );
}

function FeaturedCourseCard({
  row,
  userId,
  filters,
  onCoursePress,
}: {
  row: BoardCourseRow;
  userId: string | undefined;
  filters: BoardFilters;
  onCoursePress?: (courseId: string) => void;
}) {
  return (
    <div
      style={{
        gridColumn: '1 / -1',
        minWidth: 0,
        /* The grid contributes 8px beneath the card; this completes the P3 20px
           break before the first tile row without changing tile-to-tile gaps. */
        marginBottom: 12,
      }}
    >
      <CourseAnalyticsCard
        row={row}
        userId={userId}
        filters={filters}
        onCoursePress={onCoursePress}
        media={
          <CourseMosaicTile
            row={row}
            featured
            open={false}
            onToggle={() => {}}
            embedded
          />
        }
      />
    </div>
  );
}

function CourseMosaicTile({
  row,
  featured,
  open,
  onToggle,
  fullWidth = false,
  embedded = false,
}: {
  row: BoardCourseRow;
  featured: boolean;
  open: boolean;
  onToggle: () => void;
  fullWidth?: boolean;
  embedded?: boolean;
}) {
  const { t } = useTranslation('courses');
  const height = featured ? 132 : SMALL_TILE_H;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      style={{
        gridColumn: featured || fullWidth ? '1 / -1' : undefined,
        height,
        width: '100%',
        display: 'block',
        position: 'relative',
        minWidth: 0,
        padding: 0,
        border: 'none',
        borderRadius: embedded ? 0 : 10,
        overflow: 'hidden',
        background: A.PANEL,
        fontFamily: SANS,
        textAlign: 'left',
        cursor: 'pointer',
        boxShadow: 'none',
      }}
    >
      {featured ? (
        <CourseImageFallback flatWhenEmpty
          courseId={row.course_id}
          courseName={row.name}
          imageUrl={row.thumbnail_image}
          initialsSize={28}
          cssWidth={fullViewportWidth()}
          style={{ display: 'block', width: '100%', height: 132, borderRadius: 0 }}
        >
          <span aria-hidden style={{ position: 'absolute', inset: 0, background: FEATURED_SCRIM }} />
          <span
            style={{
              position: 'absolute',
              inset: 'auto 11px 9px',
              zIndex: 1,
              minWidth: 0,
              color: DISCOVER_FACT,
            }}
          >
            <span
              style={{
                display: 'block',
                fontSize: 15,
                fontWeight: 700,
                lineHeight: 1.2,
                textShadow: '0 1px 2px rgba(0,0,0,0.72)',
              }}
            >
              {row.name ?? '\u2014'}
            </span>
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0, marginTop: 3 }}>
              <span
                style={{
                  ...CAP,
                  color: DISCOVER_FACT,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  minWidth: 0,
                  flex: 1,
                  textShadow: '0 1px 2px rgba(0,0,0,0.72)',
                }}
              >
                {row.area ? (
                  <>
                    <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.area}</span>
                    <span aria-hidden>·</span>
                  </>
                ) : null}
                <span style={{ flexShrink: 0 }}>
                  {row.rounds === 1
                    ? t('discover.coursesPlayed.oneRound', '1 round')
                    : t('discover.coursesPlayed.nRounds', '{{count}} rounds', { count: row.rounds })}
                </span>
                <Badges row={row} />
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4, flexShrink: 0 }}>
                <PlaysTo value={row.plays_to} width="auto" fontSize={15} weight={800} color={DISCOVER_FACT} />
                <span
                  style={{
                    ...CAP,
                    color: 'rgba(248,250,252,0.62)',
                    lineHeight: 1,
                    textShadow: '0 1px 2px rgba(0,0,0,0.72)',
                  }}
                >
                  AVG
                </span>
              </span>
            </span>
          </span>
        </CourseImageFallback>
      ) : (
        <>
          <CourseImageFallback
            courseId={row.course_id}
            courseName={row.name}
            imageUrl={row.thumbnail_image}
            initialsSize={20}
            cssWidth={halfViewportWidth()}
            style={{ display: 'block', width: '100%', height: SMALL_TILE_IMAGE_H, borderRadius: 0 }}
          >
            <span aria-hidden style={{ position: 'absolute', inset: 0, background: TILE_DEPTH_SCRIM }} />
          </CourseImageFallback>
          <span
            style={{
              display: 'flex',
              height: SMALL_TILE_STRIP_H,
              flexDirection: 'column',
              boxSizing: 'border-box',
               padding: '8px 10px',
              background: A.PANEL,
              color: A.INK,
            }}
          >
            <span
              style={{
                display: '-webkit-box',
                height: 29,
                minHeight: 29,
                maxHeight: 29,
                flexShrink: 0,
                overflow: 'hidden',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 2,
                fontSize: 11.5,
                fontWeight: 700,
                lineHeight: 1.25,
                textOverflow: 'ellipsis',
              }}
            >
              {row.name ?? '\u2014'}
            </span>
             <span
               data-course-tile-data-line
               style={{
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'space-between',
                 gap: 6,
                 marginTop: 3,
                 minHeight: 14,
                 flexShrink: 0,
                 whiteSpace: 'nowrap',
               }}
             >
               <span style={{ ...CAP, lineHeight: 1, flexShrink: 0 }}>
                {t('discover.coursesPlayed.nRounds', '{{count}} rounds', { count: row.rounds })}
              </span>
                 <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                  <PlaysTo value={row.plays_to} width="auto" fontSize={13.5} weight={800} />
                   <span className="course-mosaic-tile__avg" style={{ ...CAP, marginLeft: 4, lineHeight: 1, color: A.DIM }}>
                     AVG
                   </span>
                   <ChevronDown
                     data-course-tile-chevron
                     size={11}
                     color={A.MUTE}
                     aria-hidden
                     style={{
                       flexShrink: 0,
                       marginLeft: 6,
                       transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                       transition: 'transform 160ms ease',
                     }}
                   />
                </span>
            </span>
          </span>
        </>
      )}
      {!embedded && open ? <span aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: 10, boxShadow: `inset 0 0 0 1px ${TILE_RING}`, zIndex: 2, pointerEvents: 'none' }} /> : null}
    </button>
  );
}

function CourseMosaicPanel({
  row,
  userId,
  filters,
  onCoursePress,
}: {
  row: BoardCourseRow;
  userId: string | undefined;
  filters: BoardFilters;
  onCoursePress?: (courseId: string) => void;
}) {
  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <CourseAnalyticsCard row={row} userId={userId} filters={filters} onCoursePress={onCoursePress} />
    </div>
  );
}

/**
 * Amendment Q — the featured card and an opened tile share this one analytics
 * card. The featured caller supplies its photograph as flush media; every
 * hairline below it remains inset by the shared content padding.
 */
export function CourseAnalyticsCard({
  row,
  userId,
  filters,
  onCoursePress,
  media,
  courseName,
  ctaBorderless,
}: {
  row: BoardCourseRow;
  userId: string | undefined;
  filters: BoardFilters;
  onCoursePress?: (courseId: string) => void;
  media?: ReactNode;
  courseName?: string | null;
  ctaBorderless?: boolean;
}) {
  const { t } = useTranslation('courses');
  const analysis = useCourseHoleAnalysis(row.course_id);
  const hasAnalytics = Boolean(
    analysis.data?.available &&
    (analysis.data.holes?.length ?? 0) > 0 &&
    (analysis.data.total_rounds ?? 0) >= 5,
  );
  return (
    <div
      data-course-analytics-card
      style={{
        background: A.PANEL,
        borderRadius: r.md,
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '12px 12px 10px' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700, lineHeight: 1.25, color: A.INK }}>
          {courseName ?? row.name ?? '\u2014'}
        </h3>
        <LowRoundLine row={row} userId={userId} filters={filters} />
      </div>
      {media}
      <div style={{ padding: '12px 12px 10px' }}>
        <CourseCardPanel courseId={row.course_id} courseName={courseName ?? row.name ?? undefined} embedded />
        {analysis.isPending ? (
          <div aria-hidden style={{ minHeight: 330 }} />
        ) : hasAnalytics ? (
          <div style={{ marginTop: 12 }}>
            <CourseAnalyticsPanels
              courseId={row.course_id}
              userId={userId}
              previewCount={6}
              minRounds={5}
              embedded
              courseWideLabel
            />
          </div>
        ) : (
          <div style={{ padding: '14px 0 4px' }}>
            <div style={{ ...CAP, marginBottom: 5, color: A.MUTE }}>
              {t('discover.coursesPlayed.courseWide', 'Course-wide')}
            </div>
            <div style={{ ...CAP, lineHeight: 1.5 }}>
              {t(
                'discover.coursesPlayed.notEnoughDetail',
                '{{count}} rounds here carry hole detail — not enough for a course picture yet',
                { count: analysis.data?.total_rounds ?? 0 },
              )}
            </div>
          </div>
        )}
        <ListTerminalRow
          label={t('discover.coursesPlayed.seeFullAnalytics', 'See full course analytics')}
          onPress={() => onCoursePress?.(row.course_id)}
          borderless={ctaBorderless}
        />
      </div>
    </div>
  );
}

/** S1.5 — COURSE left, FIELD PLAYS TO right, at the column-header scale. */
export function CourseHeaderRow() {
  const { t } = useTranslation('courses');
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `${RANK_W}px minmax(0, 1fr) ${PLAYS_TO_W}px ${CHEVRON_W}px`,
        alignItems: 'center',
        columnGap: 10,
        padding: '10px 0 6px',
        borderBottom: `1px solid ${A.BORDER}`,
      }}
    >
      <span aria-hidden />
      <span style={CAP}>{t('discover.coursesPlayed.course', 'Course')}</span>
      <span style={{ ...CAP, textAlign: 'right' }}>
        {t('discover.coursesPlayed.fieldPlaysTo', 'Field plays to')}
      </span>
      <span aria-hidden />
    </div>
  );
}

export function CourseRow({
  row,
  rank,
  first,
  open,
  onToggle,
  userId,
  filters,
  scaleMin,
  scaleMax,
  onCoursePress,
}: {
  row: BoardCourseRow;
  rank: number;
  first: boolean;
  open: boolean;
  onToggle: () => void;
  userId: string | undefined;
  /** The page's filter state — for the lazy face-pile read only (S3.2). */
  filters: BoardFilters;
  scaleMin: number;
  scaleMax: number;
  onCoursePress?: (courseId: string) => void;
}) {
  const { t } = useTranslation('courses');
  const Chevron = open ? ChevronUp : ChevronDown;

  /* S2.4 — difficulty as a shape, so the column is read once. */
  const span = Math.max(0.1, scaleMax - scaleMin);
  const fill =
    row.plays_to == null ? 0 : Math.max(4, Math.min(100, ((row.plays_to - scaleMin) / span) * 100));

  return (
    <div style={{ borderTop: first ? 'none' : `1px solid ${A.BORDER}` }}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: `${RANK_W}px minmax(0, 1fr) ${PLAYS_TO_W}px ${CHEVRON_W}px`,
          alignItems: 'center',
          columnGap: 10,
          minHeight: ROW_H,
          background: 'transparent',
          border: 'none',
          padding: '6px 0 0',
          fontFamily: SANS,
          textAlign: 'left',
          cursor: 'pointer',
        }}
      >
        <span className="tabular-nums" style={{ fontSize: 12.5, fontWeight: 700, color: A.MUTE }}>
          {rank}
        </span>

        <span style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
          <CourseImageFallback
            courseId={row.course_id}
            courseName={row.name}
            imageUrl={row.thumbnail_image}
            initialsSize={9}
            cssWidth={34}
            style={{ width: 34, height: 26, flexShrink: 0, borderRadius: 5 }}
          />

          <span style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                display: 'block',
                fontSize: 13.5,
                fontWeight: 700,
                color: DISCOVER_FACT,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {row.name ?? '\u2014'}
            </span>
            {/* S2.2 (AMENDMENT B2) — area · N rounds [trend]. No member count. */}
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                marginTop: 2,
                ...CAP,
                color: A.MUTE,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              {row.area ? (
                <>
                  <span
                    style={{
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.area}
                  </span>
                  <span aria-hidden>{'\u00b7'}</span>
                </>
              ) : null}
              <span style={{ flexShrink: 0 }}>
                {row.rounds === 1
                  ? t('discover.coursesPlayed.oneRound', '1 round')
                  : t('discover.coursesPlayed.nRounds', '{{count}} rounds', { count: row.rounds })}
              </span>
              <Badges row={row} />
            </span>

          </span>
        </span>

        <PlaysTo value={row.plays_to} />

        <span style={{ width: CHEVRON_W, display: 'flex', justifyContent: 'flex-end' }}>
          <Chevron size={16} color={A.DIM} aria-hidden />
        </span>
      </button>

      {/* S2.4 — the 3px scale bar, indented past the rank. */}
      <div
        aria-hidden
        style={{
          marginLeft: RANK_W + 10,
          marginTop: 6,
          marginBottom: 8,
          height: 3,
          borderRadius: 2,
          background: A.TRACK,
          overflow: 'hidden',
        }}
      >
        {row.plays_to != null && (
          <i
            style={{
              display: 'block',
              height: '100%',
              width: `${fill}%`,
              borderRadius: 2,
              background: A.MUTE,
            }}
          />
        )}
      </div>

      {open && (
        <div style={{ paddingBottom: 10 }}>
          <LowRoundLine row={row} userId={userId} filters={filters} />
          <CourseHolePanel courseId={row.course_id} userId={userId} onCoursePress={onCoursePress} />
        </div>
      )}
    </div>
  );
}

/**
 * S5 — THE AVATAR STACK. Five faces maximum, then a remainder.
 *
 * S5.2 — THE LOW-ROUND MEMBER LEADS: the sentence beside the faces names them, so
 * the first face must be theirs. The rest follow by rounds descending. This is the
 * ONE client-side re-sort in the section and it exists only to keep the face and
 * the sentence in agreement — it never reorders the courses themselves.
 *
 * S5.4 — userId goes to EVERY avatar: the fallback hue means a PERSON, and hashing
 * a display name instead would give the same member two colours on two surfaces.
 */
const STACK_CAP = 5;

function AvatarStack({
  players,
  lowBy,
}: {
  players: BoardCoursePlayer[];
  lowBy: string | null;
}) {
  if (players.length === 0) return null;

  const ordered = [...players].sort((a, b) => {
    if (lowBy) {
      const aLow = a.display_name === lowBy ? 1 : 0;
      const bLow = b.display_name === lowBy ? 1 : 0;
      if (aLow !== bLow) return bLow - aLow;
    }
    return b.rounds - a.rounds;
  });
  const faces = ordered.slice(0, STACK_CAP);
  const rest = ordered.length - faces.length;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
      {faces.map((p, i) => (
        <span key={p.user_id} style={{ marginLeft: i === 0 ? 0 : -7, display: 'inline-flex' }}>
          <SquircleAvatar
            size={22}
            src={p.profile_photo_url}
            alt={p.display_name ?? ''}
            userId={p.user_id}
            /* The canonical hairline ring, identical to the board's avatars.
               NO amber: an avatar is never amber, including the viewer's own. */
            hairlineRing
          />
        </span>
      ))}
      {rest > 0 && (
        <span style={{ ...CAP, color: A.MUTE, marginLeft: 7 }}>{`+${rest}`}</span>
      )}
    </span>
  );
}

/**
 * S4 — THE LOW ROUND LINE. The figure sits NEXT TO THE NAME (S4.2), never pushed
 * to the row's right edge: the name and the figure are one statement. When
 * low_gross is null the line renders NOTHING — no dash, no reserved height.
 *
 * S4.3 — NO EAGLE COUNT HERE. eagle_rounds counts rounds by ANYONE at the course,
 * so inside a sentence about one member it reads as that member's eagle, which
 * live data proved false. It stays in the row type, unread.
 */
function LowRoundLine({
  row,
  userId,
  filters,
}: {
  row: BoardCourseRow;
  userId: string | undefined;
  filters: BoardFilters;
}) {
  const { t } = useTranslation('courses');
  /* S3.2 — the same lazy read, now feeding faces rather than a list. */
  const players = useBoardCoursePlayers(userId, row.course_id, filters);
  if (row.low_gross == null) return null;

  const toPar = row.low_to_par;
  const toParText =
    toPar == null
      ? null
      : toPar === 0
        ? 'E'
        : toPar < 0
          ? `\u2212${Math.abs(toPar)}`
          : `+${toPar}`;
  const toParTone = toPar == null ? A.DIM : toPar < 0 ? A.RED : toPar === 0 ? A.MUTE : A.INK;
  const lowLabel = {
    '14': t('discover.coursesPlayed.low14DayBy', '14-DAY LOW BY {{name}}', { name: row.low_by ?? '\u2014' }),
    '30': t('discover.coursesPlayed.low30DayBy', '30-DAY LOW BY {{name}}', { name: row.low_by ?? '\u2014' }),
    '90': t('discover.coursesPlayed.low90DayBy', '90-DAY LOW BY {{name}}', { name: row.low_by ?? '\u2014' }),
    year: t('discover.coursesPlayed.lowThisYearBy', "THIS YEAR'S LOW BY {{name}}", { name: row.low_by ?? '\u2014' }),
    all: t('discover.coursesPlayed.lowAllTimeBy', 'ALL-TIME LOW BY {{name}}', { name: row.low_by ?? '\u2014' }),
  }[filters.window];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '2px 0 10px',
      }}
    >
      {/* S3.3 — the lazy shell holds ONE LINE's height, never the old list's. */}
      {players.isPending ? (
        <span aria-hidden style={{ display: 'inline-block', width: 22, height: 22 }} />
      ) : (
        <AvatarStack players={players.data ?? []} lowBy={row.low_by} />
      )}
      <span style={{ ...CAP, color: A.MUTE, marginLeft: 'auto' }}>
        {lowLabel}
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 5 }}>
        <span className="tabular-nums" style={{ fontSize: 17, fontWeight: 700, color: A.INK, lineHeight: 1 }}>
          {row.low_gross}
        </span>
        {toParText && (
          <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 700, color: toParTone }}>
            {toParText}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * NEW WINS, AND A ROW NEVER CARRIES BOTH.
 *
 * S2.3 — a RISE is green; a FALL is A.DIM. NEVER RED: red means under par on this
 * page, and a red "down 12" beneath a red minus-2 would make one colour mean two
 * opposite things on one screen.
 */
function Badges({ row }: { row: BoardCourseRow }) {
  const { t } = useTranslation('courses');

  if (row.is_new) {
    return (
      <span
        style={{
          ...CAP,
          fontSize: 9,
          color: A.INK,
          border: `1px solid ${A.BORDER}`,
          borderRadius: 4,
          padding: '1px 5px',
        }}
      >
        {t('discover.coursesPlayed.new', 'New')}
      </span>
    );
  }

  if (row.prev_rounds == null) return null;
  const change = row.rounds - row.prev_rounds;
  if (change === 0) return null;
  const up = change > 0;
  const Arrow = up ? ArrowUp : ArrowDown;

  return (
    <span
      style={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: up ? TREND_UP : A.DIM }}
    >
      <Arrow size={10} aria-hidden />
      <span className="tabular-nums">{Math.abs(change)}</span>
    </span>
  );
}

/**
 * PLAYS TO takes the to-par colour law: over par is A.INK with a plus, under par
 * is red with a TRUE MINUS. S2.6 — a null figure (no usable par, and it now sorts
 * LAST) renders NOTHING, not a zero and not a dash.
 */
export function PlaysTo({
  value,
  width = PLAYS_TO_W,
  fontSize = 15,
  weight = 700,
  color,
}: {
  value: number | null;
  width?: number | 'auto';
  fontSize?: number;
  weight?: number;
  color?: string;
}) {
  /* S2.3 — A NULL FIGURE READS AS UNKNOWN, NOT AS BLANK. A course with no usable
     par has no plays-to, and an empty column beside a full row reads as a failed
     load. An em dash in A.DIM at the figure's own size says the question was
     asked and has no answer. The SCALE BAR stays absent (S2.4): a bar needs a
     value, a dash does not. */
  const text =
    value == null
      ? '\u2014'
      : value > 0
        ? `+${value.toFixed(1)}`
        : value < 0
          ? `\u2212${Math.abs(value).toFixed(1)}`
          : '0.0';
  const tone = value == null ? A.DIM : color ?? (value < 0 ? A.RED : A.INK);

  return (
    <span style={{ width, flexShrink: 0, textAlign: 'right' }}>
      <span className="tabular-nums" style={{ fontSize, fontWeight: weight, color: tone, lineHeight: 1, textShadow: color ? '0 1px 2px rgba(0,0,0,0.72)' : undefined }}>
        {text}
      </span>
    </span>
  );
}

export default CoursesPlayedSection;
