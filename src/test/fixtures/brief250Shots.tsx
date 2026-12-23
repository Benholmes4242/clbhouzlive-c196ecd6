/** Browser-only screenshot fixture for Brief 250; not imported by the app or
 * registered as a route. The runner (src/test/brief250Shots.browser.py) serves
 * its entry document locally. Every badge is the app's own component, drawn on
 * the black canvas and over the mock's photo ground; nothing here reads data. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { StatusPlate } from '@/features/honours/StatusPlate';
import { TopCoachPlate, TopCoachSquare } from '@/features/top-coach/TopCoachPlate';
import '@/features/pro-verification/status-mark.css';
import '@/features/pro-verification/pro-status-controls.css';
import '@/components/shared/glassTag.css';
import '@/index.css';

const PHOTO = 'radial-gradient(60% 80% at 12% 18%,#9fd3ff 0,rgba(159,211,255,0) 60%),radial-gradient(50% 60% at 85% 10%,#ffe2a6 0,rgba(255,226,166,0) 60%),radial-gradient(70% 70% at 30% 100%,#1f7a3c 0,rgba(31,122,60,0) 70%),radial-gradient(60% 50% at 80% 90%,#3fa35a 0,rgba(63,163,90,0) 70%),linear-gradient(180deg,#5aa7e6 0%,#7cc0ea 34%,#4f9a56 52%,#2d6e38 100%)';
const STRIPES = 'repeating-linear-gradient(115deg,rgba(255,255,255,0) 0 26px,rgba(255,255,255,.18) 26px 30px),repeating-linear-gradient(25deg,rgba(0,0,0,0) 0 44px,rgba(0,0,0,.16) 44px 47px)';
const tiers = ['top1', 'top5', 'top10'] as const;
const Row: React.FC<{ id: string; label: string; children: React.ReactNode }> = ({ id, label, children }) => (
  <div data-row={id} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 62, padding: '0 18px', position: 'relative', zIndex: 1 }}>
    <span style={{ width: 150, fontSize: 13, fontWeight: 600, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.7)' }}>{label}</span>{children}
  </div>
);
const Rows = () => (
  <>
    <Row id="12" label="12px">
      <ProLabel size="small" />
      {tiers.map((t) => <span key={t} className="st-mark" data-size="small"><StatusPlate tier={t} size="small" /></span>)}
    </Row>
    <Row id="16" label="16px"><ProLabel size="large" />{tiers.map((t) => <StatusPlate key={t} tier={t} size="small" />)}<TopCoachPlate size="small" /></Row>
    <Row id="18" label="18px island and tags"><span className="pro-island-cell"><ProLabel size="large" /></span><span className="glass-tag">REVIEW</span><span className="glass-tag">TOP 100</span></Row>
    <Row id="20" label="20px">{tiers.map((t) => <StatusPlate key={t} tier={t} size="large" />)}<TopCoachPlate size="large" /></Row>
    <Row id="dim" label="20px, not held">{tiers.map((t) => <StatusPlate key={t} tier={t} size="large" dim />)}</Row>
    <Row id="34" label="34px">{tiers.map((t) => <StatusPlate key={t} tier={t} size="big" />)}</Row>
    <Row id="sq" label="40px squared"><TopCoachSquare /></Row>
  </>
);

createRoot(document.getElementById('root')!).render(
  <div data-shot style={{ width: 960, padding: 20, background: '#000', color: '#F8FAFC' }}>
    <div data-scene="canvas" style={{ borderRadius: 20, border: '1px solid rgba(255,255,255,.08)', background: '#000', padding: '8px 0' }}><Rows /></div>
    <div data-scene="photo" style={{ borderRadius: 20, overflow: 'hidden', position: 'relative', background: PHOTO, marginTop: 14, padding: '8px 0' }}>
      <div style={{ position: 'absolute', inset: 0, background: STRIPES }} /><Rows />
    </div>
    <div data-scene="zoom" style={{ marginTop: 14, padding: '40px 18px 70px', border: '1px solid rgba(255,255,255,.08)', borderRadius: 20 }}>
      <div style={{ zoom: 3, display: 'flex', alignItems: 'center', gap: 10 }}>
        <ProLabel size="large" />{tiers.map((t) => <StatusPlate key={t} tier={t} size="small" />)}<TopCoachPlate size="small" /><span className="glass-tag">REVIEW</span>
      </div>
    </div>
  </div>,
);
