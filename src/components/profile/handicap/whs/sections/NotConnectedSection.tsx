/** Brief 106: existing connect destination and analytics; no new flow. */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, BarChart3, Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { COPY106 } from '../handicapTab106Rules';
import '../profileHandicap106.css';
export const NotConnectedSection: React.FC = () => {
  const navigate=useNavigate();
  React.useEffect(() => {analyticsEvents.track('handicap_not_connected_viewed',{surface:'handicap_page'});},[]);
  const icons=[TrendingUp,BarChart3,Clock3];
  return <section className="ph106-connect"><div className="ph106-kicker">Handicap</div><h2>{COPY106.connectTitle}</h2><p>{COPY106.connectBody}</p>
    <ul className="ph106-connect-list">{COPY106.connectRows.map(([title,body],i) => {const Icon=icons[i]; return <li key={title}><span className="ph106-icon"><Icon size={15}/></span><span><b>{title}</b>{body}</span></li>;})}</ul>
    <Button type="button" variant="ghost" className="ph106-white-button" onClick={() => {analyticsEvents.track('handicap_not_connected_cta',{action:'connect'});navigate('/manage/handicap');}}>Connect your handicap <span aria-hidden>›</span></Button>
  </section>;
};
export default NotConnectedSection;
