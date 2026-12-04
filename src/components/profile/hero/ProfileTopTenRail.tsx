/** Brief 98: the signed-off TenRail is unchanged; only its Overview head, lede and zero state change. */
import { fullViewportWidth } from '@/utils/imageSrc';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { A, FIGS } from '@/features/courses/components/holes/analytical/tokens';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { TopTenShareSheet } from '@/components/profile/hero/topTenShare/TopTenShareSheet';
import { numberWord } from '@/lib/text/numbers';
import { formatListRank, type ListRank } from '@/lib/courses/listRank';
import { Button } from '@/components/ui/button';
import { TenRail } from '@/components/topTen/TenRail';
import '@/styles/clbhouz-ten.css';
import '@/styles/top-ten.css';
import { useTenBlock } from '@/components/topTen/useTenBlocks';
import { usePlayedCourses } from '@/hooks/played/usePlayedCourses';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { topTenLede } from '@/lib/profile/profile98Rules';
import '../overview/profile98.css';

const Word = (n: number) => numberWord(n);
const SLOT_DASH = 'rgba(248,250,252,0.26)';
const SLOT_NEXT = 'rgba(248,250,252,0.55)';
export { ownerScoreLabel } from '@/components/topTen/topTenModel';

const regionOf = (c: { sub_country?: string | null; region?: string | null; country?: string | null }) =>
  c.sub_country || c.region || c.country || null;

export const RegionRankLine: React.FC<{
  course: { sub_country?: string | null; region?: string | null; country?: string | null };
  rank: ListRank | undefined;
  style?: React.CSSProperties;
}> = ({ course, rank, style }) => {
  const region = regionOf(course);
  const ranks = formatListRank(rank ?? null);
  if (!region && !ranks) return null;
  return <span style={{ display: 'flex', alignItems: 'baseline', minWidth: 0, whiteSpace: 'nowrap', ...style }}>
    {region && <span style={{ flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{region}</span>}
    {ranks && <span style={{ flexShrink: 0, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{region ? ` · ${ranks}` : ranks}</span>}
  </span>;
};

export interface TopTenShareIdentity {
  displayName: string;
  avatarUrl?: string | null;
  handicapIndex?: number | null;
  rounds?: number | null;
  rated?: number | null;
}

interface Props {
  userId: string;
  isOwnProfile: boolean;
  onManage?: () => void;
  onAddCourse?: () => void;
  initialCourseId?: string | null;
  initialCommentId?: string | null;
  initialParentCommentId?: string | null;
  topTenVisibility?: string | null;
  shareIdentity?: TopTenShareIdentity;
  ownerName?: string | null;
}

export const ProfileTopTenRail: React.FC<Props> = ({
  userId, isOwnProfile, onManage, onAddCourse, initialCourseId = null,
  initialCommentId = null, initialParentCommentId: _initialParentCommentId = null,
  topTenVisibility: _topTenVisibility = null, shareIdentity, ownerName,
}) => {
  const { t } = useTranslation('profile');
  const { user } = useSupabaseSession();
  const query = useTenBlock(userId);
  const played = usePlayedCourses();
  const [shareOpen, setShareOpen] = React.useState(false);
  const block = query.data;
  const hidden = query.isLoading || query.isError || !block || (!isOwnProfile && block.count < 3);
  const topTen = React.useMemo(() => block ? [...block.courses].sort((a, b) => a.position - b.position) : [], [block]);
  const n = block?.count ?? 0;
  const showRail = !hidden && n >= 3;
  if (hidden || !block) return null;

  const firstName = block.owner.first_name || ownerName || 'Their';
  const title = isOwnProfile && n === 0 ? 'Build your top ten' : isOwnProfile ? 'Your top ten courses' : `${firstName}'s top ten courses`;
  const playedCount = topTen.filter((course) => played.byId.has(course.course_id)).length;
  const lede = topTenLede({
    courses: topTen, isSelf: isOwnProfile, pronoun: block.owner.pronoun,
    viewerPlayedCount: playedCount, viewerPlayedSettled: played.isSuccess,
  });
  const header = <>
    <Head86 kicker="Top 10" title={title} meta={isOwnProfile && onManage && n > 0
      ? <button type="button" className="pf98-head-meta" onClick={onManage}>{t('topTen.manage', 'Manage')}</button> : undefined} />
    {lede.length > 0 && <p className="pf98-lead">{lede.join(' ')}</p>}
  </>;

  if (isOwnProfile && n === 0) return <Section86 testId="top-ten">
    {header}
    <div className="pf98-card">
      <b className="pf98-card-title">The ten courses you&apos;d play again tomorrow</b>
      <p className="pf98-card-copy">Pick them yourself, or rate courses and your best-rated fill it for you. Your friends see it here and in the Clubhouse.</p>
      <button type="button" className="pf98-card-button" onClick={() => onAddCourse?.()}>Start your ten</button>
    </div>
  </Section86>;

  const renderInvitation = () => {
    const next = n + 1;
    return <>
      <div style={{ marginTop: 16, fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em', color: A.INK, lineHeight: 1.2, whiteSpace: 'pre-line' }}>
        {t('topTen.progress.lede', { count: n, word: Word(n), left: Word(10 - n), defaultValue: '{{word}} down. {{left}} to go.' })}
      </div>
      <div style={{ marginTop: 7, fontSize: 12.5, fontWeight: 600, color: A.BODY, lineHeight: 1.5 }}>
        {t('topTen.progress.body', { name: topTen[0]?.name ?? '', defaultValue: '{{name}} is your number one. Add another and they sort themselves by what you score them.' })}
      </div>
      <div style={{ marginTop: 16, display: 'flex', gap: 5 }}>
        {Array.from({ length: 10 }, (_, i) => {
          const course = topTen[i];
          if (course) return <CourseImageFallback key={i} courseId={course.course_id} courseName={course.name} imageUrl={course.thumbnail_image} cssWidth={Math.ceil(fullViewportWidth() / 10)} style={{ flex: 1, height: 38, borderRadius: 7 }} />;
          const isNext = i === n;
          return <div key={i} style={{ flex: 1, height: 38, borderRadius: 7, border: `1px dashed ${isNext ? SLOT_NEXT : SLOT_DASH}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: isNext ? A.INK : A.DIM, ...FIGS }}>{i + 1}</div>;
        })}
      </div>
      <button type="button" onClick={() => onAddCourse?.()} style={{ marginTop: 16, width: '100%', borderRadius: 14, padding: '13px 0', background: A.INK, color: A.CANVAS, border: 'none', fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
        {t('topTen.progress.cta', { next, defaultValue: 'Add your number {{next}}' })}
      </button>
    </>;
  };

  const shareCourses = topTen.map((course) => ({ id: course.course_id, course_id: course.course_id, name: course.name, position: course.position, country: course.country, region: course.region, sub_country: course.sub_country, thumbnail_image: course.thumbnail_image, is_pinned: course.is_pinned, rating: course.member_score }));
  if (!showRail) return <Section86 testId="top-ten">{header}<div className="ten-profile-invite">{renderInvitation()}</div></Section86>;
  return <Section86 testId="top-ten">
    <div className="clb-ten ten-profile-rail" data-profile-ten-rail>
      {header}
      <TenRail block={block} signedIn={!!user} openBandOnCourseId={initialCourseId} initialCommentId={initialCommentId}
        hintText={`Swipe for 2 to ${topTen.length}`} pills={!isOwnProfile}
        hintAction={isOwnProfile ? <Button variant="ghost" className="clb-ten-share" onClick={() => setShareOpen(true)}>Share your ten ›</Button> : undefined} />
      {shareOpen && <TopTenShareSheet open={shareOpen} onClose={() => setShareOpen(false)} courses={shareCourses} identity={{ ...(shareIdentity ?? { displayName: block.owner.display_name }), firstName: block.owner.first_name }} />}
    </div>
  </Section86>;
};
export default ProfileTopTenRail;
