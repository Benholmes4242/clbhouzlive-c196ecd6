/** Optional shared-hero slots; this module never owns golfer geometry. */
import type { TourPro114State } from './useTourPro114';
import { seasonTiles114,worldGlass114 } from './tourPro114Rules';
import './pro-profile.css';
import './tour-pro114.css';
export function TourProGlass114({state,owner,onOpen}:{state:TourPro114State;owner:boolean;onOpen:()=>void}){
 if(!state.gate.visible)return null;
 if(state.resultsPending)return <div className="ov48-glass pf98-glass tp114-glass-bone" aria-hidden="true" data-tp114-glass-bone />;
 if(!state.rankData)return null;
 const g=worldGlass114(state.rankData,state.ownEvents,owner);
 return <button type="button" onClick={onOpen} className="ov48-glass pf98-glass tp114-glass" data-tp114-rank-glass><div className="ov48-glass-left"><div className="ov48-glass-copy"><div className="ov48-glass-label">World ranking</div>{g.line&&<div className="ov48-glass-name">{g.rest?<><span className={`pro-profile-${g.tone}`}>{g.line}</span> {g.rest}</>:g.line}</div>}{g.sub&&<div className="ov48-glass-sub">{g.sub}</div>}</div></div><div className="ov48-glass-figure">{g.figure}<span className="ov48-glass-unit">WORLD RANK</span></div></button>;
}
export function TourProTiles114({state,onOpen}:{state:TourPro114State;onOpen:()=>void}){
 if(!state.gate.visible)return null;
 if(state.resultsPending)return <div className="ov48-tiles pf98-tiles" data-tp114-tiles-bone aria-hidden="true">{[1,2,3].map(n=><div key={n} className="ov48-tile pf98-tile tp114-bone" />)}</div>;
 if(!state.resultsReady||!state.rows.some(e=>e.finish!=null))return null;
 return <div className="ov48-tiles pf98-tiles" data-tp114-season-tiles>{seasonTiles114(state.rows,state.year).map(t=><button type="button" key={t.id} className="ov48-tile pf98-tile tp114-hero-tile" onClick={onOpen}><span className="coach108-tile-arrow" aria-hidden>›</span><b>{t.value}</b><span className="ov48-tile-label">{t.label}</span><small className="pf98-tile-caption">{t.caption}</small></button>)}</div>;
}
