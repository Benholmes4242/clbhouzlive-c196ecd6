import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { ProfileCoverBand } from '@/components/profile/hero/ProfileCoverBand';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const label = readFileSync(process.cwd() + '/src/features/pro-verification/pro-label.css', 'utf8');
const controls = readFileSync(process.cwd() + '/src/features/pro-verification/pro-status-controls.css', 'utf8');
const tokens = readFileSync(process.cwd() + '/src/index.css', 'utf8');
const profile = readFileSync(process.cwd() + '/src/features/pro-profile/pro-profile.css', 'utf8');
const creator = readFileSync(process.cwd() + '/src/features/creator/profile-creator.css', 'utf8');

function rule(source: string, selector: string) {
  const body = [...source.matchAll(/([^{}]+)\{([^}]+)\}/g)]
    .find((match) => match[1].trim() === selector || match[1].split(',').some((part) => part.trim() === selector))?.[2];
  expect(body, selector).toBeDefined();
  return body ?? '';
}

describe('Members badge source contract', () => {
  it('wraps the personal identity row while keeping its badge group unsplit', () => {
    expect(rule(label, '.pro-identity-row, .profile-creator-identity')).toContain('flex-wrap:wrap');
    expect(rule(label, '.identity-badges')).toContain('flex:none');
  });

  it('keeps the plate and rim rule on the shared badge', () => {
    expect(rule(label, '.pro-label')).toContain('backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)');
  });

  it('uppercases the shared foil letters', () => {
    expect(rule(label, '.pro-label-text')).toContain('text-transform:uppercase');
  });

  it('removes the independent Creator badge rule', () => {
    expect(creator).not.toMatch(/\.profile-creator-label\s*\{/);
  });

  it('shows PRO alone, with no creator badge, on a pro-and-creator profile', () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const band = createElement(ProfileCoverBand, { coverUrl: null, avatar: null, displayName: 'Charlie Okonkwo-Bramwell', subline: null, isPro: true, isCreator: true });
    const { container, unmount } = render(createElement(QueryClientProvider, { client }, createElement(MemoryRouter, null, band)));
    expect(container.querySelector('.profile-creator-label')).toBeNull();
    const group = container.querySelector('.identity-badges');
    expect(group?.children).toHaveLength(1);
    expect(group?.children[0].className).toBe('pro-label');
    expect(group?.previousElementSibling?.tagName).toBe('H1');
    expect(label).not.toContain('.profile-creator-label');
    unmount();
    client.clear();
  });

  it('retires the old plate tokens', () => {
    for (const token of ['--member-badge-plate', '--member-badge-rim', '--member-badge-foil', '--pro-label-plate']) expect(tokens).not.toContain(token);
  });

  it('keeps the normal badge at 16px with an inside-box white rim', () => {
    const css = rule(label, '.pro-label');
    for (const declaration of ['--lg-h:16px', 'height:16px', 'padding:0 5px', 'border-radius:5.4px', 'border:0', 'box-sizing:border-box', 'backdrop-filter:blur(1.5px) saturate(1.3) brightness(1.06)']) expect(css).toContain(declaration);
  });

  it('uses clipped amber foil letters with the signed-off normal type', () => {
    const css = rule(label, '.pro-label-text');
    for (const declaration of ['font-size:7.5px', 'font-weight:700', 'letter-spacing:0.14em', 'margin-right:-0.14em', 'color:rgb(var(--lg-tx))', 'text-transform:uppercase']) expect(css).toContain(declaration);
    expect(css).not.toContain('background-clip');
  });

  it('keeps the small badge at 12px with 6.5px letters', () => {
    const css = rule(label, '.pro-label[data-size="small"]');
    for (const declaration of ['--lg-h:12px', 'height:12px', 'padding:0 4px', 'border-radius:4.1px']) expect(css).toContain(declaration);
    expect(rule(label, '.pro-label[data-size="small"] .pro-label-text')).toContain('font-size:6.5px');
  });

  it('keeps the island badge at 18px with 8.5px letters and no shadow', () => {
    const css = rule(controls, '.pro-island-cell .pro-label[data-size]');
    for (const declaration of ['--lg-h:18px', 'height:18px', 'padding:0 6px', 'border-radius:6.1px']) expect(css).toContain(declaration);
    expect(rule(controls, '.pro-island-cell .pro-label[data-size] .pro-label-text')).toContain('font-size:8.5px');
    expect(css).not.toContain('box-shadow');
  });

  it('keeps badge rules free of pill corners and motion while preserving pending and surname rules', () => {
    expect(rule(controls, '.pro-being-checked')).toContain('border-radius:7px');
    expect(rule(profile, '.pro-hero-surname .pro-label')).toContain('top:0');
    for (const source of [label, controls, profile]) {
      const badges = source.match(/[^{}]*(?:\.pro-label|\.pro-being-checked)[^{}]*\{[^}]*\}/g) ?? [];
      expect(badges.join('\n')).not.toMatch(/animation\s*:|transition\s*:/);
    }
  });

  it('renders the exact outer class, PRO only and small size', () => {
    const { container, rerender } = render(createElement(ProLabel));
    expect(container.firstElementChild?.className).toBe('pro-label');
    expect(container.firstElementChild?.textContent).toBe('PRO');
    expect(container.firstElementChild?.getAttribute('data-kind')).toBe('pro');
    expect(container.firstElementChild?.firstElementChild?.className).toBe('pro-label-text');
    rerender(createElement(ProLabel, { size: 'small' }));
    expect(container.firstElementChild?.getAttribute('data-size')).toBe('small');
  });
});