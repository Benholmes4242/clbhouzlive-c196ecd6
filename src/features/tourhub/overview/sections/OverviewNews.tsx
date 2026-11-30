import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { newsTitle } from './overviewHeadTitles';
import type { TourStory } from '../../news/useTourStories';
import { FeatureStory, HeroStory, WorkhorseRow } from '../../news/StoryShapes';
import { FONT, HAIRLINE_INK_10 } from '../../_shared/tokens';
import { OverviewSectionHead } from './OverviewSectionHead';
import { isNewStory, markNewsOpened, useNewsVisit } from '../../news/newsVisit';
import type { NewsPresentation } from './overviewNewsRules';
import { HybridHead } from '../../components/overview-v3/OverviewHybridSections';
import { NewsPairCard } from '../../news/NewsPairCard';
import { NewsListRow } from '../../news/NewsListRow';
import { OverviewLeadCard } from './OverviewLeadCard';
import '../../news/news64.css';
import './overview65.css';

export interface OverviewNewsSelection {
  hero: TourStory | null;
  features: TourStory[];
  rows: TourStory[];
}

export function selectOverviewNews(stories: TourStory[], excludeIds: readonly string[] = []): OverviewNewsSelection {
  const used = new Set(excludeIds);
  const visible = stories.filter((story) => !used.has(story.id)).slice(0, 6);
  const [hero, ...afterHero] = visible;
  const features = afterHero.length >= 2 ? afterHero.slice(0, 2) : [];
  return { hero: hero ?? null, features, rows: afterHero.slice(features.length, 5) };
}

export function OverviewNews({ stories, excludeIds, presentations }: { stories: TourStory[]; excludeIds?: readonly string[]; presentations?: Map<string, NewsPresentation> }) {
  const navigate = useNavigate();
  const { t } = useTranslation('tourhub');
  const { hero, features, rows } = selectOverviewNews(stories, excludeIds);
  const { ref, visit } = useNewsVisit(!!hero);
  const shown = hero ? [hero, ...features, ...rows] : [];
  const count = shown.filter(story => isNewStory(story, visit)).length;
  const presentation = (story: TourStory): NewsPresentation => ({ ...(presentations?.get(story.id) ?? { liveRound: null, players: [] }), isNew: isNewStory(story, visit) });
  if (!hero) return null;
  const open = (story: TourStory) => { markNewsOpened(story.id); navigate(`/tour/news/${story.slug}`); };

  return (
    <section ref={ref} className="overview-news" data-overview-band="news" data-overview-news-lead={hero.id}>
      <OverviewSectionHead eyebrow={t('overview.news.title')} title={newsTitle(t, count)} action={t('overview.news.all')} onAction={() => navigate('/tourhub?tab=news')} />
      <article style={{ fontFamily: FONT }}>
        <HeroStory story={hero} onOpen={() => open(hero)} gutter={24} showEngagement={false} overviewNews={presentation(hero)} />
        <div style={{ padding: '0 24px' }}>
          {features.length === 2 ? (
            <section aria-label="Featured stories" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 14, marginTop: 24 }}>
              {features.map((story) => <FeatureStory key={story.id} story={story} onOpen={() => open(story)} showEngagement={false} overviewNews={presentation(story)} />)}
            </section>
          ) : null}
          {rows.length > 0 ? (
            <section aria-label="More stories" style={{ marginTop: 10 }}>
              {rows.map((story, index) => (
                <div key={story.id} style={{ borderTop: index === 0 ? 'none' : `1px solid ${HAIRLINE_INK_10}` }}>
                  <WorkhorseRow story={story} onOpen={() => open(story)} showEngagement={false} overviewNews={presentation(story)} />
                </div>
              ))}
            </section>
          ) : null}
        </div>
      </article>
    </section>
  );
}

export interface OverviewNewsItems { lead: TourStory | null; pair: TourStory[]; rows: TourStory[] }

/** Brief 65: one News section. Band story, slot story, then the unchanged
 * selectOverviewNews selection, deduplicated in that order. Lead = first;
 * pair = next two only when three or more stories exist; rows = the rest, up
 * to five. Selection rules themselves stay in StoryBand/selectOverviewNews. */
export function buildOverviewNewsItems(band: TourStory | null, slot: TourStory | null, selection: OverviewNewsSelection): OverviewNewsItems {
  const seen = new Set<string>();
  const all = [band, slot, selection.hero, ...selection.features, ...selection.rows].filter((story): story is TourStory => {
    if (!story || seen.has(story.id)) return false;
    seen.add(story.id); return true;
  });
  const [lead, ...rest] = all;
  const pair = all.length >= 3 ? rest.slice(0, 2) : [];
  return { lead: lead ?? null, pair, rows: rest.slice(pair.length, pair.length + 5) };
}

export function OverviewNewsSection({ items, presentations, onLeadSettled }: { items: OverviewNewsItems; presentations?: Map<string, NewsPresentation>; onLeadSettled?: (id: string) => void }) {
  const navigate = useNavigate();
  const { t } = useTranslation('tourhub');
  const { lead, pair, rows } = items;
  const { ref, visit } = useNewsVisit(!!lead);
  if (!lead) return null;
  const shown = [lead, ...pair, ...rows];
  const count = shown.filter(story => isNewStory(story, visit)).length;
  const open = (story: TourStory) => { markNewsOpened(story.id); navigate(`/tour/news/${story.slug}`); };
  const rowProps = (story: TourStory) => {
    const p = presentations?.get(story.id);
    return { story, onOpen: () => open(story), isNew: isNewStory(story, visit), likes: 0, liveRound: p?.liveRound ?? null, followedName: p?.followedPlayer?.surname };
  };
  return (
    <section ref={ref} className="ov65 nw64" data-overview-band="news" data-overview-news-lead={lead.id}>
      <HybridHead eyebrow={t('overview.news.title')} title={newsTitle(t, count)} action={t('overview.news.all')} onAction={() => navigate('/tourhub?tab=news')} />
      <OverviewLeadCard story={lead} isNew={isNewStory(lead, visit)} onOpen={() => open(lead)} onSettled={onLeadSettled} />
      {pair.length === 2 ? <div className="nw64-pair" data-overview-news-pair>{pair.map(story => <NewsPairCard key={story.id} {...rowProps(story)} />)}</div> : null}
      {rows.length > 0 ? <div className="ov48-card nw64-list" data-overview-news-rows>{rows.map(story => <NewsListRow key={story.id} {...rowProps(story)} />)}</div> : null}
    </section>
  );
}
