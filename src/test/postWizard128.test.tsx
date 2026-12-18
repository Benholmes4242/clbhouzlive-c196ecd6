import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { StageMediaItem } from '@/features/post-v2/hooks/useStageComposer';
import type { WithCandidate } from '@/features/post-v2/lib/golfPostRules';
import type { ActiveActor } from '@/types/actor';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import type { UploadJobSnapshot } from '@/features/post-v2/lib/postUploadController';
import type { SubmitResult } from '@/features/post-v2/hooks/usePostSubmit';

const h = vi.hoisted(() => ({ suggestions: [] as unknown[], snapshot: null as UploadJobSnapshot | null, mediaRows: [] as unknown[], from: vi.fn(), track: vi.fn(), share: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'self' } }) }));
vi.mock('@/features/composer-flow/hooks/useReviewSuggestions', () => ({ useReviewSuggestions: () => ({ data: h.suggestions, isError: false }) }));
vi.mock('@/features/composer-flow/ReviewCourseSearchSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/hooks/useCoursePhoto', () => ({ useCoursePhoto: (c: { thumbnail?: string } | null) => c?.thumbnail ?? null }));
vi.mock('@/features/post-v2/hooks/useCourseCatalogueCount', () => ({ useCourseSearchPlaceholder: () => 'Search course' }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/components/clubhouse/hooks/useClubhouseShare', () => ({ useClubhouseShare: () => ({ handleShare: h.share }) }));
vi.mock('@/features/post-v2/lib/videoPoster', () => ({ getCachedPoster: () => '/poster.jpg', extractPoster: async () => '/poster.jpg' }));
vi.mock('@/features/post-v2/lib/postUploadController', () => ({ getJobSnapshot: () => h.snapshot, subscribeToJob: () => () => {} }));
vi.mock('@/hooks/useMedianStatusBar', () => ({ setStatusBarStyleColor: vi.fn() }));
vi.mock('@/lib/routeChrome', () => ({ applyRouteChrome: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: h.from } }));

import ComposerFlowSheet from '@/features/composer-flow/ComposerFlowSheet';
import { WizardHero, WizardIslands } from '@/features/post-v2/components/WizardChrome';
import { GolfShotStrip, PlayedWithSection, ShotTagSheet } from '@/features/post-v2/components/golf/GolfPostSections';
import { ComposerAttachRound, ComposerCourseBlock } from '@/features/post-v2/components/golf/ComposerGolf';
import { PostTaggedSection } from '@/features/post-v2/components/golf/PostTaggedSection';
import { ComposerSharing } from '@/features/post-v2/components/golf/ComposerSharing';
import DraftsSheetV2 from '@/features/post-v2/components/DraftsSheetV2';
import PostSuccessV2 from '@/features/post-v2/components/PostSuccessV2';
import { groupDraftPreviews, readDraftPreviews } from '@/features/post-v2/lib/draftPreviewReads';
import { wizardMediaTitle, wizardPageName, wizardShotHint, taggedOrder, sameDayLead, roundMarkCells, roundNineFacts } from '@/features/post-v2/lib/wizardPresentation';
import { outcomeFacts } from '@/features/post-v2/lib/wizardOutcome';
import { toggleWith } from '@/features/post-v2/lib/golfPostRules';

const media = (id: string, type: 'image' | 'video' = 'image'): StageMediaItem => ({ id, type, previewUrl: `/${id}.jpg`, frame: 'original', duration: type === 'video' ? 74 : undefined });
const person = (id: string, sameRound = false): WithCandidate => ({ id, name: `First${id} Last${id}`, avatarUrl: null, sameRound, lastInteraction: '' });
const actors: ActiveActor[] = [{ id: 'self', type: 'personal', name: 'Self', avatarUrl: null }, { id: 'biz', type: 'business', name: 'Shop', avatarUrl: null }];
const course = { id: 'course', name: 'Worplesdon Golf Club', country: 'England', sub_country: 'Surrey', thumbnail: '/course.jpg' };
const round = { whs_score_id: 'score', course_id: 'course', course_name: course.name, play_date: '2026-12-07', gross_score: 82, course_par: 71, holes_played: 18 };
const shape: HoleShape = { coursePar: 71, series: [], beads: [], played: 18, birdies: 1, holes: Array.from({ length: 18 }, (_, i) => ({ holeNo: i + 1, par: 4, strokes: i === 0 ? 3 : 5, sheetStrokes: 4 })) };
const result: SubmitResult = { kind: 'published', postId: 'post', actorName: 'Self', actorId: 'self', caption: 'A round', mediaPreviews: [{ id: 'one', type: 'image', url: '/saved.jpg' }], courseName: course.name, taggedNames: ['Thomas Holmes', 'Billy Holmes'], mentionNames: ['Danny Holmes'], visibility: 'anyone', round: { gross: 82, toPar: 11 }, holeTags: [{ courseId: 'course', courseName: course.name, hole: 12 }] };

const capsStyle = document.createElement('style');
capsStyle.textContent = readFileSync('src/styles/post-wizard128.css', 'utf8');
beforeEach(() => { document.head.append(capsStyle); h.suggestions = []; h.snapshot = null; h.mediaRows = []; h.from.mockReset(); h.from.mockImplementation(() => ({ select: () => ({ in: () => ({ order: async () => ({ data: h.mediaRows, error: null }) }) }) })); });
afterEach(() => { cleanup(); capsStyle.remove(); vi.clearAllMocks(); });

describe('Brief 128 entry and hero', () => {
  it('keeps review ahead of post and owns exactly two anchored inputs', () => {
    render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect([...document.querySelectorAll('[data-tile]')].map(el => el.getAttribute('data-tile'))).toEqual(['review', 'post']);
    const inputs = document.querySelectorAll('input[type=file]'); expect(inputs).toHaveLength(2);
    for (const input of inputs) expect(input.closest('button')).not.toBeNull();
    expect(document.querySelector('input[multiple]')).not.toBeNull(); expect(document.querySelector('input[capture=environment]')).not.toBeNull();
    expect(document.querySelector('.post-or-review-divider,.post-or-review-icon')).toBeNull();
  });
  it('renders two suggestions and keeps their course-source analytics', () => {
    h.suggestions = ['a','b'].map(courseId => ({ courseId, courseName: courseId, reason: 'Recent', reasonKind: 'round', thumbnail: '/course.jpg' }));
    render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect(document.querySelectorAll('.prp-chip')).toHaveLength(2);
    expect(document.querySelectorAll('.prp-chips')).toHaveLength(1);
    fireEvent.click(document.querySelectorAll('.prp-chip')[0]);
    expect(h.track).toHaveBeenCalledWith('composer_course_source', { source: 'suggested', reason: 'round' });
  });
  it('omits the suggestion grid completely without suggestions', () => {
    render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect(document.querySelector('[data-tile="review"]')).not.toBeNull();
    expect(document.querySelector('.prp-chips')).toBeNull();
  });
  it.each([[1,'1 photo'],[2,'2 photos'],[3,'3 photos']])('counts %i photos without a video', (count, expected) => expect(wizardMediaTitle(Array.from({ length: Number(count) }, (_,i) => media(String(i))))).toBe(expected));
  it('counts mixed media without inventing another slide', () => expect(wizardMediaTitle([media('a'),media('b'),media('v','video')])).toBe('2 photos and a video'));
  it('uses trimmed video duration', () => expect(wizardMediaTitle([{ ...media('v','video'), trimStart: 10, trimEnd: 70 }])).toBe('1 video · 1:00'));
  it('counts multiple videos', () => expect(wizardMediaTitle([media('v','video'),media('w','video')])).toBe('2 videos'));
  it('lets edit identity win over video identity', () => expect(wizardPageName(true,true,true)).toBe('Edit post'));
  it('distinguishes short, long and ordinary post identity', () => { expect(wizardPageName(false,true,false)).toBe('New short'); expect(wizardPageName(false,true,true)).toBe('New video'); expect(wizardPageName(false,false,false)).toBe('New post'); });
  it('opens slide one and renders that photo rather than slide two', () => {
    const open=vi.fn(); const {container}=render(<WizardHero name="New post" media={[media('first'),media('second')]} onOpen={open} onFold={()=>{}} library={React.createRef()} camera={React.createRef()} onFiles={()=>{}}/>);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/first.jpg'); fireEvent.click(screen.getByRole('button',{name:'Edit first slide'})); expect(open).toHaveBeenCalledTimes(1);
  });
  it('keeps both anchored inputs in the empty hero', () => {
    const {container}=render(<WizardHero name="New post" media={[]} onOpen={()=>{}} onFold={()=>{}} library={React.createRef()} camera={React.createRef()} onFiles={()=>{}}/>);
    expect(container.querySelectorAll('input[type=file]')).toHaveLength(2); expect(container.querySelector('.pw-hero-open')).toBeNull();
    for(const input of container.querySelectorAll('input[type=file]')) expect(input.closest('button')).not.toBeNull();
  });
  it.each(['back','close'] as const)('preserves the %s leading action and disables Preview', leading => {
    const left=vi.fn(),preview=vi.fn(); const {container}=render(<WizardIslands name="New post" folded={false} leading={leading} onLeading={left} canPreview={false} onPreview={preview}/>);
    fireEvent.click(screen.getByRole('button',{name:leading==='back'?'Back':'Close'}));expect(left).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button',{name:'Preview'})).toBeDisabled();expect(container.querySelector('[data-island-back]')).toHaveAttribute('data-named','false');
  });
  it('exposes the folded name while Preview retains its callback', () => {
    const preview=vi.fn();const {container}=render(<WizardIslands name="Edit post" folded leading="close" onLeading={()=>{}} canPreview onPreview={preview}/>);
    expect(container.querySelector('[data-island-back]')).toHaveAttribute('data-named','true');fireEvent.click(screen.getByRole('button',{name:'Preview'}));expect(preview).toHaveBeenCalledTimes(1);
  });
});

describe('Brief 128 shot, course and round controls', () => {
  it('publishes the actual tagged-hole count, not all media count', () => expect(wizardShotHint({media:[media('a'),media('b')],tags:{a:{hole:12}},courseName:course.name,visibility:'anyone',personal:true,edit:false}).count).toBe('1 shot'));
  it.each(['private','followers'] as const)('offers visibility change for %s hole shots', visibility => expect(wizardShotHint({media:[media('a')],tags:{a:{hole:12}},courseName:course.name,visibility,personal:true,edit:false}).action).toBe(true));
  it.each([{courseName:null,personal:true,edit:false},{courseName:course.name,personal:false,edit:false},{courseName:course.name,personal:true,edit:true}])('never offers publication for unavailable course, business or edit mode: %j', state => {
    const hint=wizardShotHint({media:[media('a')],tags:{a:{hole:12}},visibility:'private',...state});expect(hint.action).toBeUndefined();expect(hint.count).toBeUndefined();
  });
  it('sets Everyone in place through the strip action and retains separate edit/tag callbacks', () => {
    const everyone=vi.fn(),edit=vi.fn(),tag=vi.fn();render(<GolfShotStrip media={[media('a')]} tags={{a:{hole:12}}} courseName={course.name} visibility="private" onVisibility={everyone} onTap={tag} onEdit={edit} onAdd={()=>{}}/>);
    fireEvent.click(screen.getByRole('button',{name:'Make it Everyone'}));expect(everyone).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button',{name:'Edit photo 1'}));expect(edit).toHaveBeenCalledWith(0);expect(tag).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'Photo 1'}));expect(tag).toHaveBeenCalledWith(0);
  });
  it('keeps video duration and only one hint beneath the strip', () => {
    const {container}=render(<GolfShotStrip media={[media('v','video'),media('p')]} tags={{}} courseName={null} onTap={()=>{}} onAdd={()=>{}}/>);
    expect(container.querySelectorAll('.pw-strip-duration')).toHaveLength(1);expect(container.querySelectorAll('[data-testid=hole-line]')).toHaveLength(1);expect(container.querySelector('[data-testid=reorder-hint]')).toBeNull();
  });
  it('tagged course Change retains the chooser and untagged suggestions retain their course ids', () => {
    const change=vi.fn(),pick=vi.fn(); const props={reason:null,suggestions:[{...course,reason:'Recent'}],hole:null,tags:[],holes:[],onChange:change,onPick:pick,onHole:()=>{},onTags:()=>{}};
    const {rerender}=render(<ComposerCourseBlock {...props} course={course}/>);fireEvent.click(screen.getByRole('button',{name:'Change'}));expect(change).toHaveBeenCalledTimes(1);
    rerender(<ComposerCourseBlock {...props} course={null}/>);fireEvent.click(screen.getByRole('button',{name:/Worplesdon/}));expect(pick).toHaveBeenCalledWith({...course,reason:'Recent'});
  });
  it('off round omits marks and toggles without choosing a different round', () => {
    const toggle=vi.fn(),different=vi.fn();const {container}=render(<ComposerAttachRound round={round} on={false} shape={shape} hole={null} onToggle={toggle} onDifferent={different}/>);
    expect(container.querySelector('[data-hole-marks]')).toBeNull();fireEvent.click(screen.getByRole('switch'));expect(toggle).toHaveBeenCalledTimes(1);fireEvent.click(screen.getByRole('button'));expect(different).toHaveBeenCalledTimes(1);
  });
  it('on round renders 18 actual strokes with canonical grades and two nine totals', () => {
    const {container}=render(<ComposerAttachRound round={round} on shape={shape} hole={null} onToggle={()=>{}} onDifferent={()=>{}}/>);
    expect(container.querySelectorAll('[data-hole-mark]')).toHaveLength(18);expect(container.querySelector('[data-hole-mark="1"]')).toHaveAttribute('data-grade','birdie');expect(container.querySelector('[data-hole-mark="1"] .hm-fig')).toHaveTextContent('3');expect(container.querySelectorAll('.pw-round-nines b')).toHaveLength(2);
  });
  it('nine-hole rounds render nine marks and never OUT/IN figures', () => {
    const {container}=render(<ComposerAttachRound round={{...round,holes_played:9}} on shape={shape} hole={null} onToggle={()=>{}} onDifferent={()=>{}}/>);expect(container.querySelectorAll('[data-hole-mark]')).toHaveLength(9);expect(container.querySelector('.pw-round-nines')).toBeNull();
  });
  it('missing shape never invents score marks or nine totals', () => {expect(roundMarkCells(null,18)).toEqual([]);expect(roundNineFacts(null,18)).toBeNull();});
  it('nine totals use actual strokes, never sheetStrokes', () => expect(roundNineFacts(shape,18)).toEqual([{gross:43,toPar:7},{gross:45,toPar:9}]));
  it('missing holes suppress the dependent nine total', () => {const incomplete={...shape,holes:shape.holes.slice(1)};expect(roundNineFacts(incomplete,18)?.[0]).toBeNull();});
  it.each([true,false])('shot sheet score marks require attached round at this course: %s', same => {
    const choose=vi.fn();const {container}=render(<ShotTagSheet open item={media('a')} courses={[course]} courseIndex={0} onCourseIndex={()=>{}} holes={[1,2]} pars={new Map([[1,4],[2,4]])} roundCourseId={same?'course':'other'} roundShape={shape} tag={null} onChoose={choose} onClose={()=>{}} onEditPhoto={()=>{}}/>);
    expect(container.querySelectorAll('[data-hole-mark]')).toHaveLength(same?2:0);fireEvent.click(screen.getByRole('button',{name:'Hole 2'}));expect(choose).toHaveBeenCalledWith({hole:2});
  });
});

describe('Brief 128 Tagged and Sharing', () => {
  it('keeps tag order then adds only untagged suggestions, excluding self', () => expect(taggedOrder([person('b'),person('a')],[person('self'),person('a'),person('c')],'self').map(p=>p.id)).toEqual(['b','a','c']));
  it('omits same-day lead with no matching suggestions', () => expect(sameDayLead([person('a')],0)).toBeNull());
  it.each([1,2,3])('uses only same-round people for the %i-person lead', count => {expect(sameDayLead([...Array.from({length:count},(_,i)=>person(String(i),true)),person('other')],0)).not.toContain('Firstother');});
  it('toggles tagged-first avatars and preserves review section independently', () => {
    function Demo(){const [tagged,setTagged]=useState<WithCandidate[]>([]);return <PostTaggedSection suggestions={[person('a')]} tagged={tagged} selfId="self" onToggle={p=>setTagged(t=>toggleWith(t,p,'self'))} search={async()=>[]}/>;}
    const view=render(<Demo/>);const tile=screen.getByRole('button',{name:'Tag Firsta Lasta'});fireEvent.click(tile);expect(tile).toHaveAttribute('aria-pressed','true');expect(view.container.querySelector('.pw-tagged-tick')).not.toBeNull();fireEvent.click(tile);expect(tile).toHaveAttribute('aria-pressed','false');
    view.unmount();render(<PlayedWithSection suggestions={[]} tagged={[]} onToggle={()=>{}} search={async()=>[]} selfId="self"/>);expect(screen.getByTestId('played-with')).toBeInTheDocument();expect(screen.queryByTestId('post-tagged')).toBeNull();
  });
  it('max eight disables untagged people, keeps the sheet opener and still permits deselection', () => {
    const toggle=vi.fn();render(<PostTaggedSection suggestions={[person('extra')]} tagged={Array.from({length:8},(_,i)=>person(String(i)))} onToggle={toggle} search={async()=>[]} selfId="self"/>);
    expect(screen.queryByRole('textbox')).toBeNull();expect(screen.getByTestId('tagged-open')).not.toBeDisabled();expect(screen.getByRole('button',{name:'Tag Firstextra Lastextra'})).toBeDisabled();fireEvent.click(screen.getByRole('button',{name:'Tag Firstextra Lastextra'}));expect(toggle).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Tag First0 Last0'}));expect(toggle).toHaveBeenCalledWith(person('0'));
  });
  it('caption offers add without rewriting caption and the sheet hands footer focus back on Escape', async () => {
    const toggle=vi.fn(),active=vi.fn();render(<PostTaggedSection suggestions={[]} tagged={[]} mentioned={[person('a')]} onToggle={toggle} search={async()=>[]} selfId="self" onActiveChange={active}/>);
    fireEvent.click(screen.getByRole('button',{name:/is in your caption/}));expect(toggle).toHaveBeenCalledWith(person('a'));expect(active).not.toHaveBeenCalledWith(true);fireEvent.click(screen.getByTestId('tagged-open'));await waitFor(()=>expect(active).toHaveBeenLastCalledWith(true));fireEvent.keyDown(screen.getByRole('textbox'),{key:'Escape'});await waitFor(()=>expect(active).toHaveBeenLastCalledWith(false));
  });
  const sharingProps={personal:true,visibility:'anyone' as const,onVisibility:vi.fn(),actors,actor:actors[0],authorName:'Self',edit:false,onActor:vi.fn(),showSchedule:true,scheduledAt:null,onSchedule:vi.fn(),drafts:2,onDrafts:vi.fn()};
  it.each(['anyone','followers','private'] as const)('sets %s via its radio with no sheet', value => {
    const change=vi.fn();render(<ComposerSharing {...sharingProps} visibility={value} onVisibility={change}/>);const radio=screen.getAllByRole('radio').find(r=>r.getAttribute('aria-checked')==='true');expect(radio).toBeDefined();if(!radio)throw new Error('Selected audience absent');fireEvent.click(radio);expect(change).toHaveBeenCalledWith(value);expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('actor chips select only available actors and disappear with a single actor', () => {
    const select=vi.fn();const {rerender,container}=render(<ComposerSharing {...sharingProps} onActor={select}/>);const business=container.querySelector('.pw-actors button[aria-pressed="false"]');expect(business).not.toBeNull();if(!business)throw new Error('Business actor missing');fireEvent.click(business);expect(select).toHaveBeenCalledWith(actors[1]);rerender(<ComposerSharing {...sharingProps} actors={[actors[0]]}/>);expect(container.querySelector('.pw-actors')).toBeNull();
  });
  it('edit actor is static, business hides visibility, and schedule/drafts retain callbacks', () => {
    const schedule=vi.fn(),drafts=vi.fn();const {rerender,container}=render(<ComposerSharing {...sharingProps} onSchedule={schedule} onDrafts={drafts}/>);fireEvent.click(screen.getByRole('button',{name:/Schedule for later/}));fireEvent.click(screen.getByRole('button',{name:/Drafts/}));expect(schedule).toHaveBeenCalledTimes(1);expect(drafts).toHaveBeenCalledTimes(1);rerender(<ComposerSharing {...sharingProps} personal={false} edit/>);expect(screen.queryByRole('radio')).toBeNull();expect(container.querySelector('.pw-actors')).toBeNull();expect(screen.queryByRole('button',{name:/Drafts/})).toBeNull();
  });
  it('composer no longer opens actor or audience sheets and keeps upload handover', () => {
    const source=readFileSync('src/features/post-v2/StageComposer.tsx','utf8');expect(source).not.toMatch(/<ActorSheet|<VisibilitySheet|setSheet\('actor'\)|setVisibilityOpen/);expect(source).toContain('startPostUpload(');expect(source).toContain('onVisibility={isPersonalActor ? () => setVisibility(\'anyone\')');
  });
});

describe('Brief 128 draft and outcome facts', () => {
  it('one batch covers all draft ids, count and lowest display order', async () => {
    h.mediaRows=[{draft_id:'a',media_type:'image',media_url:'/last.jpg',poster_url:null,stream_id:null,display_order:1},{draft_id:'a',media_type:'image',media_url:'/first.jpg',poster_url:null,stream_id:null,display_order:0},{draft_id:'b',media_type:'video',media_url:'/v.mp4',poster_url:'/v.jpg',stream_id:null,display_order:0}];
    const rows=await readDraftPreviews(['a','b']);expect(h.from).toHaveBeenCalledTimes(1);expect(h.from).toHaveBeenCalledWith('post_draft_media');expect(rows.a.count).toBe(2);expect(rows.a.url).toBe('/first.jpg');expect(rows.b.url).toBe('/v.jpg');
  });
  it('empty draft list does not read media', async () => {expect(await readDraftPreviews([])).toEqual({});expect(h.from).not.toHaveBeenCalled();});
  it('video draft prefers the existing poster over its playable url', () => expect(groupDraftPreviews([{draft_id:'a',media_type:'video',media_url:'/v.mp4',poster_url:'/poster.jpg',stream_id:null,display_order:0}]).a.url).toBe('/poster.jpg'));
  it('draft row strips mention markup and renders the batched count', async () => {
    h.mediaRows=[{draft_id:'a',media_type:'image',media_url:'/draft.jpg',poster_url:null,stream_id:null,display_order:0}];
    const {container}=render(<DraftsSheetV2 open onClose={()=>{}} drafts={[{id:'a',actor_type:'personal',actor_id:'self',content:'@[Danny](u:00000000-0000-0000-0000-000000000001)',course_id:null,course_name:null,course_country:null,course_data:null,updated_at:'2026-12-01T12:00:00Z'}]} onRestore={()=>{}} onDelete={()=>{}}/>);
    await waitFor(()=>expect(container.querySelector('.pw-draft-thumb img')).toHaveAttribute('src','/draft.jpg'));expect(container.querySelector('.pw-draft-text b')?.textContent).not.toContain('(u:');expect(container.querySelector('.pw-draft-count')).toHaveTextContent('1');expect(h.from).toHaveBeenCalledTimes(1);
  });
  it('absent facts never create zero or dash rows', () => expect(outcomeFacts({kind:'published',postId:'post'})).toEqual([]));
  it('posted facts retain actual round figures and only supplied hole tags', () => {const facts=outcomeFacts(result);expect(facts.find(r=>r.label==='Round')?.value).toBe('82 (+11) on the post');expect(facts.find(r=>r.label==='Hole pages')?.value).toBe('1 shot on the 12th');expect(facts.find(r=>r.label==='Notified')).toEqual({label:'Notified',value:'Thomas, Billy',sub:'Tagged · Danny, mentioned'});expect(facts.some(f=>f.label==='Tagged')).toBe(false);});
  it('Only you reports tagged names without notification claims', () => {const facts=outcomeFacts({...result,visibility:'private'});expect(facts.find(f=>f.label==='Tagged')).toEqual({label:'Tagged',value:'Thomas, Billy'});expect(facts.some(f=>f.label==='Notified'||f.sub!=null)).toBe(false);});
  it('Followers reports tagged names without claiming recipient eligibility', () => {const facts=outcomeFacts({...result,visibility:'followers'});expect(facts.find(f=>f.label==='Tagged')).toEqual({label:'Tagged',value:'Thomas, Billy'});expect(facts.some(f=>f.label==='Notified'||f.sub!=null)).toBe(false);});
  it.each(['anyone','followers','private'] as const)('scheduled notification facts follow the same %s visibility rule', visibility => {
    const facts=outcomeFacts({...result,kind:'scheduled',visibility},true);
    // Brief 220: a scheduled post is not live, so nobody is Notified yet; Everyone says they are told when it is.
    expect(facts.find(f=>f.label==='Notified'||f.label==='Tagged')).toEqual(visibility==='anyone'?{label:'Tagged',value:'Thomas, Billy',sub:'Told when it’s live'}:{label:'Tagged',value:'Thomas, Billy'});
    expect(facts.some(f=>f.label==='Notified')).toBe(false);
  });
  it.each(['followers','private'] as const)('restricted mention-only %s facts never claim notifications or invent tagged names', visibility => {const facts=outcomeFacts({...result,taggedNames:[],visibility});expect(facts.some(f=>f.label==='Tagged'||f.label==='Notified'||f.sub!=null)).toBe(false);});
  it('scheduled facts omit hole publication and attached-round results', () => expect(outcomeFacts(result,true).map(f=>f.label)).toEqual(['Course','Tagged','Who can see it']));
  it('edit facts omit posting notifications and creation-only course/round rows', () => expect(outcomeFacts({...result,isEdit:true}).map(f=>f.label)).toEqual(['Tagged','Hole pages','Who can see it']));
  it('edit save keeps remote media and View post callback', () => {
    const view=vi.fn();const {baseElement}=render(<PostSuccessV2 result={{...result,isEdit:true}} onDone={()=>{}} onViewPost={view}/>);expect(baseElement.querySelector('[data-testid=outcome-tile] img')).toHaveAttribute('src','/saved.jpg');const button=screen.getByRole('button',{name:'View post'});expect(getComputedStyle(button).textTransform).toBe('none');fireEvent.click(button);expect(view).toHaveBeenCalledTimes(1);
  });
  it('scheduled outcome keeps both scheduled/done callbacks', () => {
    const scheduled=vi.fn(),done=vi.fn();render(<PostSuccessV2 result={{...result,kind:'scheduled',scheduledAt:'2026-12-09T17:00:00Z'}} onDone={done} onOpenScheduled={scheduled}/>);const view=screen.getByRole('button',{name:'See scheduled'}),finish=screen.getByRole('button',{name:'Done'});expect(getComputedStyle(view).textTransform).toBe('none');expect(getComputedStyle(finish).textTransform).toBe('none');fireEvent.click(view);expect(scheduled).toHaveBeenCalledTimes(1);fireEvent.click(finish);expect(done).toHaveBeenCalledTimes(1);
  });
  it('uploading progress reads the controller and Keep using retains the handover', () => {
    h.snapshot={phase:'running',stage:'uploading',overallProgress:86,bytesUploaded:11000000,bytesTotal:15000000,completedFiles:0,currentItemId:'one'} as UploadJobSnapshot;
    const done=vi.fn();render(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={done}/>);expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','86');const button=screen.getByRole('button',{name:'Keep using the app'});expect(getComputedStyle(button).textTransform).toBe('none');fireEvent.click(button);expect(done).toHaveBeenCalledTimes(1);
  });
  it('failed outcome neither closes on backdrop nor renders a tap-close hint', () => {
    h.snapshot={phase:'failed',completedFiles:0} as UploadJobSnapshot;const done=vi.fn();const {baseElement}=render(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={done}/>);expect(baseElement.querySelector('.pw-outcome-hint')).toBeNull();fireEvent.click(screen.getByRole('dialog'));expect(done).not.toHaveBeenCalled();const button=screen.getByRole('button',{name:'Done'});expect(getComputedStyle(button).textTransform).toBe('none');fireEvent.click(button);expect(done).toHaveBeenCalledTimes(1);
  });
});