/** No-handicap variant has no read hooks; hide preference uses Settings' exact update and invalidations. */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { GlanceShell, type GlanceShellProps } from './GlanceShell';

// Brief 95 §3d: static import from the small parts module, never the connect screen,
// so the screen and its tourhub tree stay out of launch.
import { primaryCtaStyle, DeclineButton } from '@/components/profile/handicap/whs/connect/connectGlanceParts';

export function ConnectGlance({ onClose, anchorRef, userId }: Pick<GlanceShellProps, 'onClose' | 'anchorRef'> & { userId: string }) {
  const navigate = useNavigate();
  const { t } = useTranslation('handicap');
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState(false);
  const decline = async () => {
    if (updating) return;
    setUpdating(true);
    try {
      const { error } = await supabase.from('user_profiles').update({ hide_handicap_chip: true }).eq('id', userId);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ['user-profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      onClose();
      toast.success('Hidden. You can turn it back on in Settings.');
    } catch {
      toast.error('Could not update. Please try again.');
      setUpdating(false);
    }
  };
  return <GlanceShell onClose={onClose} anchorRef={anchorRef} label="Connect your handicap">
    <div className="connect-glance-kicker">Official handicap index</div>
    <div className="connect-glance-headline">Connect your handicap</div>
    <div className="connect-glance-body">Your index, your form and every round you play, synced from England Golf and the other unions.</div>
    <svg aria-hidden width="100%" height="60" viewBox="0 0 268 62" preserveAspectRatio="none" className="connect-glance-chart">
      {[14, 31, 48].map(y => <line key={y} x1="0" x2="268" y1={y} y2={y} className="connect-glance-grid" />)}
      <path d="M0 20 L30 24 L60 18 L90 28 L120 26 L150 34 L180 31 L210 40 L240 37 L268 44" fill="none" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" className="connect-glance-path" />
    </svg>
    <div className="connect-glance-labels"><span>Your last rounds</span><span>Now</span></div>
    <div className="connect-glance-stats">
      {['Year low', 'Last round', 'vs par'].map(label => <div key={label}>
        <div aria-hidden className="connect-glance-slot" />
        <div className="connect-glance-stat-label">{label}</div>
      </div>)}
    </div>
    <button type="button" aria-label="Connect your handicap" onClick={() => { onClose(); navigate('/manage/handicap'); }} style={{ ...primaryCtaStyle, height: 52, marginTop: 18 }}>{t('whsConnect.intro.connectCta')}</button>
    <DeclineButton disabled={updating} onClick={() => void decline()} style={{ marginTop: 12, height: 'auto', textAlign: 'center', lineHeight: 1.5, textTransform: 'none', letterSpacing: 0, fontSize: 13.5, fontWeight: 600, color: 'var(--glance-soft)', padding: '6px 0', whiteSpace: 'nowrap' }} />
  </GlanceShell>;
}