/** Brief 120: explicit switch presentation and coach-copy contracts requested by Ben. */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { readFileSync } from 'node:fs';
import { Switch } from '@/components/ui/switch';
import { SettingsToggleRow } from '@/components/settings/ui/SettingsToggleRow';
import { CoachOptions } from '@/features/coach/CoachSheets';
import { CoachPeriodPicker } from '@/features/coach/CoachPeriodPicker';
import { coachingTitle } from '@/features/coach/coaching108Rules';
import type { CoachResults } from '@/features/coach/contracts';
import common from '@/locales/en/common.json';

const i18n = createInstance();
beforeAll(async () => {
  await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, defaultNS: 'common', interpolation: { escapeValue: false } });
});
afterEach(cleanup);
const mount = (ui: React.ReactNode) => render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>);
const variants = ['default', 'slate'] as const;
const css = readFileSync('src/index.css', 'utf8');
const result: CoachResults = { coached: 2, n: 1, avg_change: -.6 };

function sharedLook(root: HTMLElement, checked: boolean) {
  expect(root.getAttribute('data-state')).toBe(checked ? 'checked' : 'unchecked');
  expect(root.classList.contains('!h-[26px]')).toBe(true);
  expect(root.classList.contains('!w-11')).toBe(true);
  expect(root.classList.contains('!border-0')).toBe(true);
  expect(root.classList.contains('!shadow-none')).toBe(true);
  expect(root.classList.contains(`data-[state=${checked ? 'checked' : 'unchecked'}]:bg-[var(--switch-track-${checked ? 'on' : 'off'})]`)).toBe(true);
}

describe('Brief 120 shared Switch', () => {
  for (const variant of variants) {
    it.each([false, true])(`${variant} paints checked=%s with shared tokens`, checked => {
      render(<Switch variant={variant} checked={checked} aria-label="Test switch" />);
      const root = screen.getByRole('switch');
      sharedLook(root, checked);
      expect(css).toContain('--switch-track-off: rgba(255,255,255,.36)');
      expect(css).toContain('--switch-track-on: #F8FAFC');
      expect(root.classList.contains('!rounded-full')).toBe(true);
    });
    it(`${variant} disables at opacity .4`, () => {
      render(<Switch variant={variant} disabled aria-label="Test switch" />);
      expect(screen.getByRole('switch')).toBeDisabled();
      expect(screen.getByRole('switch').classList.contains('disabled:opacity-40')).toBe(true);
    });
    it(`${variant} has no amber, slate, primary or input paint`, () => {
      render(<Switch variant={variant} aria-label="Test switch" />);
      const root = screen.getByRole('switch');
      const thumb = root.querySelector('span');
      expect(thumb).not.toBeNull();
      const backgroundClasses = [root, thumb].flatMap(node => Array.from(node?.classList ?? []).filter(className => /(?:^|:)!?bg-/.test(className)));
      expect(backgroundClasses.join(' ')).not.toMatch(/amber|slate|bg-primary|bg-input/);
    });
    it.each([false, true])(`${variant} thumb geometry and paint checked=%s`, checked => {
      render(<Switch variant={variant} checked={checked} aria-label="Test switch" />);
      const thumb = screen.getByRole('switch').querySelector('span');
      expect(thumb).not.toBeNull();
      expect(thumb?.classList.contains('!h-5')).toBe(true);
      expect(thumb?.classList.contains('!w-5')).toBe(true);
      expect(thumb?.classList.contains('!left-[3px]')).toBe(true);
      expect(thumb?.classList.contains('!top-[3px]')).toBe(true);
      expect(thumb?.classList.contains('!rounded-full')).toBe(true);
      expect(thumb?.classList.contains('!shadow-none')).toBe(true);
      expect(thumb?.classList.contains('transition-transform')).toBe(true);
      expect(thumb?.classList.contains(checked ? 'data-[state=checked]:!translate-x-[18px]' : 'data-[state=unchecked]:!translate-x-0')).toBe(true);
      expect(thumb?.classList.contains(`data-[state=${checked ? 'checked' : 'unchecked'}]:bg-[var(--switch-thumb-${checked ? 'on' : 'off'})]`)).toBe(true);
      expect(css).toContain('--switch-thumb-off: #F8FAFC');
      expect(css).toContain('--switch-thumb-on: #0A0A0C');
    });
  }
  it('default and slate render identically', () => {
    const v = render(<Switch variant="default" checked aria-label="Test switch" />);
    const first = screen.getByRole('switch').className;
    v.rerender(<Switch variant="slate" checked aria-label="Test switch" />);
    expect(screen.getByRole('switch').className).toBe(first);
  });
  it.each([false, true])('SettingsToggleRow uses shared paint checked=%s and retains its hit area', checked => {
    const change = vi.fn();
    render(<SettingsToggleRow title="Test setting" checked={checked} onCheckedChange={change} />);
    const root = screen.getByRole('switch');
    sharedLook(root, checked);
    expect(root.classList.contains('before:-inset-y-2.5')).toBe(true);
    expect(root.className).not.toMatch(/bg-\[#|bg-\[rgba|data-\[state=unchecked\]:border/);
    fireEvent.click(root);
    expect(change).toHaveBeenCalledWith(!checked);
  });
  it.each([false, true])('CoachOptions uses shared paint checked=%s', checked => {
    const change = vi.fn();
    mount(<CoachOptions name="Jay Kelly" kind="pro" show={checked} onShow={change} />);
    sharedLook(screen.getByRole('switch'), checked);
    fireEvent.click(screen.getByRole('switch'));
    expect(change).toHaveBeenCalledWith(!checked);
  });
  it.each([false, true])('the date picker uses shared paint still=%s and preserves Until visibility', still => {
    const v = mount(<CoachPeriodPicker start="2026-01-01" end="2026-12-01" still={still} onStart={() => {}} onEnd={() => {}} onStill={() => {}} stillLabel="Thomas still coaches me" now={new Date(2026, 11, 7)} />);
    sharedLook(screen.getByRole('switch'), still);
    expect(v.container.querySelector('[data-coach-picker=end]') !== null).toBe(!still);
  });
});

describe('Brief 120 English coach copy', () => {
  it.each([
    ['steps.1.body', 'We ask {{coach}} to confirm you coach with them. Your progress counts from the month you choose once they do.'],
    ['steps.2.body', 'Their page and yours show how far your handicap has moved since then.'],
    ['pendingToast', '{{name}} will be asked to confirm.'],
    ['namedToast', '{{name}} is now your coach.'],
    ['connectBody', 'Naming a coach measures your official handicap. Connect your England Golf handicap and you can name {{name}} straight after.'],
  ])('the approved coach.%s string', (key, value) => {
    expect(i18n.getResource('en', 'common', `coach.${key}`)).toBe(value);
  });
  it.each(['pro', 'business', undefined] as const)('CoachOptions selects the subline for %s', kind => {
    const spy = vi.spyOn(i18n, 't');
    mount(<CoachOptions name="Jay Kelly" kind={kind} show onShow={() => {}} />);
    expect(spy).toHaveBeenCalledWith(kind === 'pro' ? 'coach.showSubPro' : 'coach.showSub', expect.objectContaining({ name: 'Jay Kelly' }));
    spy.mockRestore();
    expect(common.coach.showSubPro).toBe('"Coached by {{name}}" under your name');
    expect(common.coach.showSub).toBe('"Coached at {{name}}" under your name');
  });
});

describe('Brief 120 measured versus current coaching counts', () => {
  for (const own of [false, true]) {
    it.each([
      [1, -.6, 'is down 0.6'],
      [2, .6, 'are up 0.6 on average'],
      [1, 0, 'is level'],
      [2, .04, 'are level on average'],
    ] as const)(`partially measured own=${own}, n=%s, change=%s`, (n, avg_change, ending) => {
      expect(coachingTitle({ ...result, coached: 3, n, avg_change }, 'Thomas', own)).toBe(`${n} of ${own ? 'your' : "Thomas's"} 3 golfers ${ending}`);
    });
    it.each([1, 2, 3])(`n >= coached preserves the original own=${own} wording for n=%s`, n => {
      expect(coachingTitle({ ...result, coached: n === 1 ? 1 : 2, n }, 'Thomas', own)).toBe(`${own ? 'Your' : "Thomas's"} ${n === 1 ? 'golfer is' : 'golfers are'} down 0.6${n === 1 ? '' : ' on average'}`);
    });
    it(`a missing coached total preserves the original own=${own} measured headline`, () => {
      const payload = JSON.parse('{"n":1,"avg_change":-0.6}') as CoachResults;
      expect(coachingTitle(payload, 'Thomas', own)).toBe(`${own ? 'Your' : "Thomas's"} golfer is down 0.6`);
    });
    it(`unmeasured and hidden own=${own} titles are unchanged`, () => {
      expect(coachingTitle({ ...result, n: 0, avg_change: null }, 'Thomas', own)).toBe(`2 golfers have ${own ? 'you' : 'Thomas'} as their coach`);
      expect(coachingTitle({ ...result, hidden: true }, 'Thomas', own)).toBe(own ? 'No golfers yet' : 'Coached by Thomas?');
    });
  }
  it('business owners use the same partially measured own voice', () => {
    expect(coachingTitle({ ...result }, 'JK Golf', true)).toBe('1 of your 2 golfers is down 0.6');
  });
});