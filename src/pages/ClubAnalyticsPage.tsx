/**
 * BRIEF_CLUB_ANALYTICS_MULTI_COURSE — the Club Analytics surface.
 *
 * WHAT THIS IS: a page inside Manage business profiles, for VERIFIED GOLF CLUBS
 * ONLY, showing what actually happens on their golf course. Nothing here is a
 * member's round: it is the club's course, measured, in aggregate.
 *
 * ONE BLOCK PER COURSE (§2). The old page picked ONE course and everything else
 * was unreachable — Sundridge Park owns two and only East could ever be seen.
 * `club_courses` from the RPC now drives a collapsible block per course. The
 * default-open block fetches on mount; the rest fetch when first expanded, so a
 * club with four courses does not fire four RPCs to show one.
 *
 * THE EMPTY STATE DOES NOT ASSERT WHAT IT CANNOT KNOW (§1). The RPC returns no
 * rows both when the caller is not entitled and when there is no data, so the
 * page never claims a course has no rounds.
 *
 * BEN RUNS ALL SQL. The RPC is live and is not created or patched here.
 */
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { A, BIZ_BODY } from '@/features/courses/components/holes/analytical/tokens';
import { Kicker } from '@/components/business/insights/insightsUi';
import { useClubCourseLink } from '@/features/business/clubAnalytics/useClubCourseLink';
import { useClubCourseAnalytics } from '@/features/business/clubAnalytics/useClubCourseAnalytics';
import {
  HowItPlaysSection, IndexDisagreesSection, SampleSection, HoleBySection,
  RecordBookSection, TeesSection, TeeSheetSection, WhoPlaysSection,
} from '@/features/business/clubAnalytics/sections';

import type { ClubCourseRef } from '@/features/business/clubAnalytics/types';
import { useQuery } from '@tanstack/react-query';
import { fetchGolfClub } from '@/features/business/claimClub';
import { RequestAnotherCourseSheet } from '@/components/business/RequestAnotherCourseSheet';
import { courseLead } from '@/features/business/clubAnalytics/courseLead';
import { CourseHero, StandOutSection } from '@/features/business/clubAnalytics/courseHero';
import '@/features/business/clubAnalytics/courseLead.css';

const TITLE = 'Your course';
/** §4 — plural when the club owns more than one course. */
const titleFor = (n: number) => (n > 1 ? 'Your courses' : 'Your course');

/** One shape for every "we cannot show this, and here is exactly why" state:
 *  a card in the page's own styles (kicker, title, body). It never renders
 *  empty charts. */
function Notice({ kicker, headline, body }: { kicker: string; headline: string; body: string }) {
  return (
    <section className="ins-card" data-yc-notice>
      <Kicker left={kicker} />
      <h3 className="ins-title">{headline}</h3>
      <p className="ins-line2">{body}</p>
    </section>
  );
}

/** Brief 198 §14 — the loading shapes: hero blocks, four KPI cells, then two cards. */
const sk = (width: string, height: number, marginTop: number) => (
  <i className="ins-sk" data-sk style={{ width, height, marginTop }} />
);
const CourseLoading: React.FC = () => (
  <div data-yc-loading aria-busy="true">
    <div className="ins-hero" data-sk-hero>
      {sk('85%', 24, 0)}{sk('60%', 24, 8)}{sk('70%', 12, 12)}
      <div className="yc-kpis" data-sk-kpis>
        {[0, 1, 2, 3].map(i => <div key={i}>{sk('60%', 20, 0)}{sk('80%', 10, 6)}</div>)}
      </div>
    </div>
    <section className="ins-card" data-sk-card="rows">{sk('40%', 10, 0)}{sk('100%', 30, 14)}{sk('100%', 30, 14)}{sk('100%', 30, 14)}</section>
    <section className="ins-card" data-sk-card="chart">{sk('40%', 10, 0)}{sk('100%', 120, 14)}</section>
  </div>
);

/**
 * §2 — A SECTION THROWING COSTS THAT SECTION, NOT THE PAGE. Reuses the app's
 * existing ErrorBoundary (the one AppShell mounts) with a card-shaped fallback,
 * so a single null formatter can no longer send a club to "Something went
 * wrong". No new boundary pattern was introduced.
 */
const SectionGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ErrorBoundary
    fallback={
      <section className="ins-card">
        <Kicker left="Not shown" />
        <p className="ins-line2">This part of the page could not be drawn. The rest of your figures are unaffected.</p>
      </section>
    }
  >
    {children}
  </ErrorBoundary>
);

/* ───────────────────────── ONE COURSE BLOCK ───────────────────────── */

/**
 * BRIEF_CLUB_COURSES_TO_PILLS_AND_REVIEW_COUNTS — the block has no head. The
 * course name and round count live in the chip; members, rounds and range live
 * in The sample. It fetches only the course it is given, so one selection is
 * one RPC and a re-selected course is served from the react-query cache.
 */
// CB91 / Brief 198: the hero shares this selected-course read; no independent
// queries and no fallback to seed figures.
const CourseBlock: React.FC<{ course: ClubCourseRef; courseCount: number; businessName: string }> = ({ course, courseCount, businessName }) => {
  const navigate = useNavigate();
  const { data: result, isLoading } = useClubCourseAnalytics(course.course_id);

  if (isLoading) return <CourseLoading />;

  // An error is NOT "no rounds". The reason is logged, not shown.
  if (result?.state === 'unavailable') {
    return (
      <Notice
        kicker="Not loaded"
        headline="We could not load this measurement"
        body="Something went wrong reading the figures for this course. Nothing is missing from your side — try again shortly, and if it persists we will pick it up from our logs."
      />
    );
  }
  if (result?.state === 'empty') {
    return (
      <Notice
        kicker="Not available"
        headline="Measurement is not available for this course yet"
        body="We are not able to show figures for this course at the moment. There is nothing for you to configure — when it becomes available it appears here."
      />
    );
  }
  if (result?.state !== 'ok') return null;

  const data = result.data;
  const context = { courseCount, businessName };
  // §3.5 — a course with no rounds keeps the lead it had before the redesign.
  const zero = courseLead(data, context);
  return (
    <section data-course-block>
      {data.rounds > 0 ? (
        <CourseHero data={data} courseCount={courseCount} businessName={businessName} />
      ) : (
        <div className="club-course-lead" style={{ padding: '18px 20px 4px' }}>
          {zero.early && <div className="club-course-lead-early">Early data</div>}
          <p className="club-course-lead-line">{zero.line}</p>
        </div>
      )}
      {/* Brief 198 §1 — page order inside the course block. */}
      <SectionGuard><StandOutSection data={data} /></SectionGuard>
      <SectionGuard><HowItPlaysSection data={data} /></SectionGuard>
      <SectionGuard><HoleBySection data={data} /></SectionGuard>
      <SectionGuard><IndexDisagreesSection data={data} /></SectionGuard>
      <SectionGuard><TeeSheetSection data={data} /></SectionGuard>
      <SectionGuard><WhoPlaysSection data={data} /></SectionGuard>
      <SectionGuard><TeesSection data={data} /></SectionGuard>
      {/* Values only. Names live on the course's Champions tab. */}
      <SectionGuard>
        <RecordBookSection data={data} onSeeChampions={() => navigate(`/courses/${course.course_id}?tab=legends`)} />
      </SectionGuard>
      <SectionGuard><SampleSection data={data} /></SectionGuard>
    </section>
  );
};


/* ─────────────── BRIEF_CLUB_REQUEST_ANOTHER_COURSE §2 ─────────────── */

/** BRIEF_YOUR_COURSES_REQUEST_PANEL — the "Missing a course?" panel: states
 *  the benefit, opens the request sheet, and offers a route to support. */
const RequestAnotherCourse: React.FC<{
  businessId: string;
  businessName: string;
  clubId: string;
  fallbackClubName: string | null;
  existingCourses: { course_id: string; course_name: string }[];
  body: string;
}> = ({ businessId, businessName, clubId, fallbackClubName, existingCourses, body }) => {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const { data: club } = useQuery({
    queryKey: ['golf-club', clubId],
    queryFn: () => fetchGolfClub(clubId),
    staleTime: 5 * 60_000,
  });
  const clubName = club?.name ?? fallbackClubName ?? businessName;
  const linkStyle: React.CSSProperties = {
    border: 'none',
    background: 'transparent',
    padding: 0,
    fontSize: 12.5,
    fontWeight: 600,
    cursor: 'pointer',
  };
  return (
    <div
      style={{
        background: A.PANEL,
        border: `1px solid ${A.HAIRLINE}`,
        borderRadius: 14,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div
        style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '0.19em',
          textTransform: 'uppercase',
          color: A.DIM,
        }}
      >
        Missing a course?
      </div>
      <p style={{ ...BIZ_BODY, fontSize: 12.5, lineHeight: 1.5, margin: 0, color: A.BODY }}>{body}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 4 }}>
        <button type="button" onClick={() => setOpen(true)} style={{ ...linkStyle, color: A.INK }}>
          + Request another course
        </button>
        <button
          type="button"
          onClick={() =>
            navigate(
              `/manage/contact?category=other&subject=${encodeURIComponent('Course question — ' + businessName)}`,
            )
          }
          style={{ ...linkStyle, color: A.MUTE }}
        >
          Something else? Contact support ›
        </button>
      </div>
      <RequestAnotherCourseSheet
        open={open}
        onClose={() => setOpen(false)}
        businessId={businessId}
        businessName={businessName}
        clubId={clubId}
        clubName={clubName}
        existingCourses={existingCourses}
      />
    </div>
  );
};

/** CB98 — the loaded page's one-row "Missing a course?" entry; opens the same sheet. */
const MissingCourseRow: React.FC<{
  businessId: string; businessName: string; clubId: string; fallbackClubName: string | null;
  existingCourses: { course_id: string; course_name: string }[];
}> = ({ businessId, businessName, clubId, fallbackClubName, existingCourses }) => {
  const [open, setOpen] = React.useState(false);
  const { data: club } = useQuery({ queryKey: ['golf-club', clubId], queryFn: () => fetchGolfClub(clubId), staleTime: 5 * 60_000 });
  const clubName = club?.name ?? fallbackClubName ?? businessName;
  return (
    <>
      <section className="ins-card yc-miss">
        <button type="button" data-testid="missing-course-row" onClick={() => setOpen(true)}>
          <span>Missing a course?</span>
          <b>Request it <span aria-hidden>›</span></b>
        </button>
      </section>
      <RequestAnotherCourseSheet open={open} onClose={() => setOpen(false)} businessId={businessId} businessName={businessName}
        clubId={clubId} clubName={clubName} existingCourses={existingCourses} />
    </>
  );
};

/* ───────────────────────── THE PAGE ───────────────────────── */

export default function ClubAnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  useHideBottomNav();

  const { data: business, isLoading: businessLoading } = useBusinessProfile(id);
  const { data: link, isLoading: linkLoading } = useClubCourseLink({
    businessId: business?.id,
    category: business?.category,
    isVerified: business?.is_verified,
    clubId: business?.club_id,
  });

  const seedId = link?.state === 'seed' ? link.courseId : undefined;
  const { data: seed, isLoading: seedLoading } = useClubCourseAnalytics(seedId);

  const [selectedId, setSelectedId] = React.useState<string | null>(null);


  if (businessLoading || linkLoading) {
    return (
      <ManagePageShell title={TITLE}>
        <CourseLoading />
      </ManagePageShell>
    );
  }

  if (!business) {
    return (
      <ManagePageShell title={TITLE}>
        <Notice
          kicker="Not found"
          headline="We could not open this business"
          body="The profile may have been removed, or you may no longer have access to it."
        />
      </ManagePageShell>
    );
  }

  /* ── THE GATE. Unchanged states, unchanged copy. ── */

  if (link?.state === 'not_a_club') {
    return (
      <ManagePageShell title={TITLE}>
        <Notice
          kicker="Golf clubs only"
          headline="This surface measures a golf course"
          body="Course analytics are for profiles listed as a Golf Club, because everything here is drawn from rounds played on a course."
        />
      </ManagePageShell>
    );
  }

  if (link?.state === 'unverified') {
    return (
      <ManagePageShell title={TITLE}>
        <Notice
          kicker="Verification required"
          headline="Verify your club to see how your course plays"
          body="What members score on your holes is your club's own data, so we release it only to a verified club. Verification lives in your business settings."
        />
      </ManagePageShell>
    );
  }

  if (link?.state === 'unclaimed') {
    return (
      <ManagePageShell title={TITLE}>
        <Notice
          kicker="No course linked"
          headline="Your claim is not yet attached to a course"
          body="Course analytics follow the course your club claim resolves to. Once that link is in place, this page fills itself in — there is nothing for you to set up."
        />
        {business.club_id && (
          <div style={{ padding: '16px 16px 0' }}>
            <RequestAnotherCourse
              businessId={business.id}
              businessName={business.name}
              clubId={business.club_id}
              fallbackClubName={business.club_name ?? null}
              existingCourses={[]}
              body="Your club is not linked to a course yet. If a course of yours is missing from clbhouz, tell us and we will add it."
            />
          </div>
        )}
      </ManagePageShell>
    );
  }

  if (seedLoading) {
    return (
      <ManagePageShell title={TITLE}>
        <CourseLoading />
      </ManagePageShell>
    );
  }

  // §1 — no rows means "not available", NEVER "this course has no rounds".
  if (!seed || seed.state !== 'ok') {
    return (
      <ManagePageShell title={TITLE}>
        <Notice
          kicker={link?.state === 'seed' ? link.courseName : 'Your course'}
          headline={
            seed?.state === 'unavailable'
              ? 'We could not load this measurement'
              : 'Measurement is not available for your course yet'
          }
          body={
            seed?.state === 'unavailable'
              ? 'Something went wrong reading the figures for your course. Nothing is missing from your side — try again shortly, and if it persists we will pick it up from our logs.'
              : 'We are not able to show figures for this club at the moment. There is nothing for you to configure — when it becomes available it appears here.'
          }
        />
      </ManagePageShell>
    );
  }

  // club_courses supersedes any client-side course picking. Fall back to the
  // course the RPC answered about, so a club always sees at least its own block.
  const courses: ClubCourseRef[] = seed.data.club_courses.length
    ? seed.data.club_courses
    : [{ course_id: seed.data.course_id, course_name: seed.data.course_name, rounds: seed.data.rounds }];

  // Default selection is club_courses[0] (rounds DESC, then name), NOT the seed.
  // The seed's response stays cached under its own id, so choosing it costs nothing.
  const selected = courses.find((c) => c.course_id === selectedId) ?? courses[0];


  // Brief 198 §2 — the course chips are the Insights period chip (Brief 194),
  // reused, left-aligned in the header's own row; RailChips is not changed.
  const chips = courses.length > 1 ? (
    <div className="yc-chips" role="tablist" aria-label="Course" data-course-chips>
      {courses.map(c => (
        <button key={c.course_id} type="button" role="tab" className="ins-pchip" aria-selected={c.course_id === selected.course_id}
          data-course={c.course_id} onClick={() => setSelectedId(c.course_id)}>
          {courseNameWithinClub(c.course_name)}{c.rounds != null && <em>{c.rounds.toLocaleString('en-GB')}</em>}
        </button>
      ))}
    </div>
  ) : undefined;

  return (
    <ManagePageShell title={titleFor(courses.length)} subtitle={business.name} belowTitle={chips}>
      <div data-yc-page style={{ paddingBottom: 24 }}>
        {selected && <CourseBlock key={selected.course_id} course={selected} courseCount={courses.length} businessName={business.name} />}

        {business.club_id && (
          <MissingCourseRow
            businessId={business.id}
            businessName={business.name}
            clubId={business.club_id}
            fallbackClubName={business.club_name ?? null}
            existingCourses={courses.map((c) => ({ course_id: c.course_id, course_name: c.course_name }))}
          />
        )}
        <div data-testid="page-foot" style={{ padding: '18px 20px 4px' }}>
          <p style={{ fontSize: 11.5, lineHeight: 1.45, margin: 0, color: 'rgba(248,250,252,0.42)' }}>
            Every figure here is a total across rounds on your courses. No member, round or score is shown, and none is
            available to your club.
          </p>
          <button type="button" onClick={() => navigate(`/business/${business.id}/insights`)}
            style={{ marginTop: 12, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 'none', background: 'transparent', padding: 0, fontSize: 13, fontWeight: 700, color: '#F8FAFC', cursor: 'pointer', fontFamily: 'inherit' }}>
            <span>See profile insights</span><span aria-hidden style={{ color: 'rgba(248,250,252,0.62)' }}>›</span>
          </button>
          <button type="button" onClick={() => navigate(`/manage/contact?category=other&subject=${encodeURIComponent('Course question — ' + business.name)}`)}
            style={{ marginTop: 10, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 'none', background: 'transparent', padding: 0, fontSize: 13, fontWeight: 600, color: 'rgba(248,250,252,0.62)', cursor: 'pointer', fontFamily: 'inherit' }}>
            <span>Something else? Contact support</span><span aria-hidden>›</span>
          </button>
        </div>
      </div>
    </ManagePageShell>
  );
}
