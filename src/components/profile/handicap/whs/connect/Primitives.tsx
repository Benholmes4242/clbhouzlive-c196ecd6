import React, { useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import {
  CANVAS, PANEL, BORDER, INK, MUTE, DIM, AMBER, TRACK, FONT,
  KICKER, LABEL, NUM,
  DISPLAY, DISPLAY_SM, LEAD, KICKER_LG,
} from './designTokens';

/** Panel: white surface, 1px border, radius 16, padding 16. */
export const Panel: React.FC<{
  kicker?: string;
  kickerColor?: string;
  aside?: React.ReactNode;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ kicker, kickerColor, aside, style, children }) => (
  <div
    style={{
      background: PANEL,
      border: `1px solid ${BORDER}`,
      borderRadius: 16,
      padding: 16,
      ...style,
    }}
  >
    {(kicker || aside) && (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 12,
          marginBottom: 14,
        }}
      >
        {kicker ? (
          <div style={{ ...KICKER, ...(kickerColor ? { color: kickerColor } : null) }}>{kicker}</div>
        ) : (
          <span />
        )}
        {aside ? <div style={{ ...LABEL, textAlign: 'right' }}>{aside}</div> : null}
      </div>
    )}
    {children}
  </div>
);

/** The only vertical spacer between stacked panels. */
export const PanelGap: React.FC = () => <div style={{ height: 14 }} />;

export const Rule: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ height: 1, background: BORDER, ...style }} />
);

/** Figure: the value on top, the label beneath. Sits in a flex row of equals. */
export const Figure: React.FC<{
  label: string;
  value: React.ReactNode;
  size?: number;
}> = ({ label, value, size = 22 }) => (
  <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
    <div
      style={{
        fontSize: size,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        lineHeight: 1,
        color: INK,
        ...NUM,
      }}
    >
      {value}
    </div>
    <div style={{ ...LABEL, marginTop: 7 }}>{label}</div>
  </div>
);

/** Right-aligned reference row - identifiers, not figures. */
export const RefRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 12,
      padding: '5px 0',
    }}
  >
    <div style={LABEL}>{label}</div>
    <div style={{ fontSize: 13, color: MUTE, ...NUM }}>{value}</div>
  </div>
);

/** Row separation inside a panel. Never a divider on the first row. */
export const rowStyle = (first: boolean, n = 12): React.CSSProperties => ({
  padding: first ? `0 0 ${n}px` : `${n}px 0`,
  borderTop: first ? undefined : `1px solid ${BORDER}`,
});

/** Primary button. ONE per screen, in a footer bar. When className is given
 *  (OB1.5 setup embed) it REPLACES the inline visual style, so the host's
 *  pill class paints the button; the disabled state comes with that class. */
export const PrimaryButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}> = ({ children, onClick, disabled, type = 'button', className }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={className}
    style={className ? undefined : {
      width: '100%',
      padding: '15px 18px',
      borderRadius: 12,
      border: 'none',
      background: disabled ? TRACK : INK,
      color: disabled ? DIM : CANVAS,
      fontFamily: FONT,
      fontSize: 14.5,
      fontWeight: 700,
      cursor: disabled ? 'default' : 'pointer',
    }}
  >
    {children}
  </button>
);

/**
 * Secondary button: the outlined sibling of PrimaryButton. Used for controls
 * that live inside a panel (Sync now, Sign in again) rather than ONE footer
 * CTA - PrimaryButton's rule still applies and is untouched by this.
 */
export const SecondaryButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}> = ({ children, onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    style={{
      width: '100%',
      padding: '13px 16px',
      borderRadius: 12,
      background: 'transparent',
      border: disabled ? `1px solid ${BORDER}` : '1px solid rgba(255,255,255,0.22)',
      color: disabled ? 'rgba(248,250,252,0.38)' : INK,
      fontFamily: FONT,
      fontSize: 13.5,
      fontWeight: 700,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      cursor: disabled ? 'default' : 'pointer',
    }}
  >
    {children}
  </button>
);

/** Quiet Action: LABEL type, no chrome, followed by a rendered chevron. */
export const Action: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  color?: string;
  chevron?: boolean;
}> = ({ children, onClick, color = INK, chevron = true }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      background: 'none',
      border: 'none',
      padding: 0,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 3,
      cursor: 'pointer',
      fontFamily: FONT,
      ...LABEL,
      color,
    }}
  >
    {children}
    {chevron ? <ChevronRight size={12} strokeWidth={2.6} /> : null}
  </button>
);

/**
 * BackRow: the ONLY top chrome on this surface. Transparent and borderless, so
 * the wash runs straight through it - no screen paints a top bar.
 *
 * The chevron and the label are ONE 44px-tall button, never a chevron with a
 * dead label beside it. Where a stage has no back the button renders at 0.3
 * opacity and is disabled, so the header never changes height between stages.
 */
export const BackRow: React.FC<{
  title: string;
  onBack?: () => void;
  /** Immersive host: content must clear the notch while the wash runs behind it. */
  immersive?: boolean;
}> = ({ title, onBack, immersive }) => {
  const [pressed, setPressed] = useState(false);
  const disabled = !onBack;
  /* Brief 77A: immersive host floats the tour island button over the band; chevron only,
     the title survives as the aria-label. Press feedback is opacity only. */
  if (immersive) {
    return (
      <div
        data-connect-island-chrome
        style={{ position: 'absolute', top: 'calc(max(env(safe-area-inset-top, 0px), 12px) + 6px)', left: 16, zIndex: 3 }}
      >
        <button
          type="button"
          onClick={onBack}
          disabled={disabled}
          aria-label={disabled ? undefined : `Back to ${title}`}
          aria-disabled={disabled}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          onPointerCancel={() => setPressed(false)}
          style={{
            width: 44,
            height: 44,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            borderRadius: 16,
            background: 'rgba(20,22,26,.62)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid rgba(255,255,255,.1)',
            opacity: disabled ? 0.3 : pressed ? 0.6 : 1,
            transition: 'opacity 120ms ease',
            cursor: disabled ? 'default' : 'pointer',
          }}
        >
          <ChevronLeft size={22} strokeWidth={2.4} color={INK} />
        </button>
      </div>
    );
  }
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 12,
        paddingRight: 12,
        paddingBottom: 4,
        paddingTop: immersive
          ? 'calc(max(env(safe-area-inset-top, 0px), 12px) + 6px)'
          : 6,
        background: 'transparent',
        flexShrink: 0,
      }}
    >
      <button
        type="button"
        onClick={onBack}
        disabled={disabled}
        aria-label={disabled ? undefined : `Back to ${title}`}
        aria-disabled={disabled}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        style={{
          minHeight: 44,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '0 10px 0 6px',
          border: 'none',
          borderRadius: 12,
          background: pressed && !disabled ? 'rgba(255,255,255,0.08)' : 'transparent',
          transition: 'background 120ms ease',
          opacity: disabled ? 0.3 : 1,
          cursor: disabled ? 'default' : 'pointer',
          fontFamily: FONT,
        }}
      >
        <ChevronLeft size={17} strokeWidth={2.4} color={INK} />
        <span style={{ ...KICKER, fontSize: 11, color: INK }}>{title}</span>
      </button>
    </div>
  );
};

/**
 * Bottom action area. Transparent: the wash and canvas continue behind it.
 * 16/22/8 padding PLUS max(env(safe-area-inset-bottom), 20px), so text clears
 * the home indicator on a notched device and still gets 20px on a notchless one.
 */
export const FooterBar: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      padding: '16px 24px 8px',
      paddingBottom: 'calc(8px + max(env(safe-area-inset-bottom, 0px), 20px))',
      background: 'transparent',
      flexShrink: 0,
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * THE FULL-BLEED STAGE. One per screen.
 *
 * There is no card, no panel and no inset frame around the content of a stage:
 * the headline and the figure ARE the screen, painted straight onto SURFACE.
 * 24px sides, and the top pad continues where BackRow (44px control plus the
 * safe-area inset, owned by the host) stops - together they put the kicker
 * about 54px below the physical top edge on a notched device.
 */
export const Stage = React.forwardRef<HTMLDivElement, { children: React.ReactNode; fill?: boolean; style?: React.CSSProperties }>(({ children, fill = false, style }, ref) => (
  <div
    ref={ref}
    style={{
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      WebkitOverflowScrolling: 'touch',
      padding: '10px 24px 0',
      ...(fill ? { display: 'flex', flexDirection: 'column' } : null),
      ...style,
    }}
  >
    {children}
  </div>
));
Stage.displayName = 'Stage';

/**
 * The stage headline block: kicker, DISPLAY headline, one lead sentence.
 * `small` drops to DISPLAY_SM where the copy runs longer than three lines.
 */
export const StageHead: React.FC<{
  kicker?: string;
  headline: React.ReactNode;
  lead?: React.ReactNode;
  small?: boolean;
}> = ({ kicker, headline, lead, small }) => (
  <div>
    {kicker ? (
      <div style={{ ...KICKER_LG, marginBottom: 14 }}>
        {kicker}
      </div>
    ) : null}
    <h1 style={small ? DISPLAY_SM : DISPLAY}>{headline}</h1>
    {lead ? <p style={{ ...LEAD, margin: '14px 0 0' }}>{lead}</p> : null}
  </div>
);

/** Hairline between undecorated rows on the stage. Never above the first row. */
export const StageRule: React.FC = () => (
  <div style={{ height: 1, background: BORDER }} />
);


/** Shared collapsible list - dark surface. */
export const Collapsible: React.FC<{
  children: React.ReactNode;
  threshold?: number;
  collapsedCount?: number;
  showAllLabel: string;
  showFewerLabel: string;
  /** Brief 77B: opt-in wrapper for the visible rows (e.g. one card) and toggle row style; absent changes nothing. */
  wrap?: (rows: React.ReactNode) => React.ReactNode;
  actionRowStyle?: React.CSSProperties;
}> = ({ children, threshold = 4, collapsedCount = 4, showAllLabel, showFewerLabel, wrap, actionRowStyle }) => {
  const [open, setOpen] = useState(false);
  const rows = React.Children.toArray(children);
  if (rows.length <= threshold) return <>{wrap ? wrap(rows) : rows}</>;
  const visible = open ? rows : rows.slice(0, collapsedCount);
  return (
    <>
      {wrap ? wrap(visible) : visible}
      <div style={actionRowStyle ?? { padding: '12px 0 0', borderTop: `1px solid ${BORDER}`, marginTop: 12 }}>
        <Action onClick={() => setOpen((p) => !p)}>{open ? showFewerLabel : showAllLabel}</Action>
      </div>
    </>
  );
};
