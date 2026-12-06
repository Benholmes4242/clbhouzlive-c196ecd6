# Brief 114 authorised assertion ledger

Case counts are unchanged in every existing file. No test is deleted. Only the clauses below have been changed so far.

## src/test/proAskSection.test.tsx — explicitly approved two header selectors

Cases (neither renamed):
- `enabled with nothing has only the invitation Ask entrypoint`
- `enabled with answers retains the header Ask entrypoint`

Before, in each case:
```tsx
const header = container.querySelector('.pro-profile-heading');
expect(header).not.toBeNull();
```
After, in each case:
```tsx
const header = container.querySelector('[data-ov48-head]');
expect(header).not.toBeNull();
```
Why: Ben explicitly approved exactly these two selector replacements after shard 4 stopped; Ask now uses shared Head86. Every expectation remains unchanged, including the non-null header checks, invitation card checks and absence/presence of the header Ask button. No other source change; case count stays 35 before and after. No test was deleted, renamed or rewritten.

## src/test/brief18EyebrowInk.test.tsx and src/test/fixtures/brief18EyebrowSites.json — explicitly approved shard 3 correction

Before fixture entry:
```json
{"file": "src/features/pro-verification/ProfileTourTab.tsx", "eyebrow": "profile-tour-tab-1"}
```
After: exactly that entry removed; every other entry is unchanged.

Before assertion and comment:
```tsx
// Brief 110: Followers and Nearby moved to Head86 and no longer own eyebrow declarations.
expect(sites).toHaveLength(99);
```
After:
```tsx
// Brief 110: Followers and Nearby moved to Head86 and no longer own eyebrow declarations. Brief 114: the Tour tab year heading moved to Head86.
expect(sites).toHaveLength(98);
```
Why: Ben explicitly authorised this test-only correction after shard 3 stopped; the Tour tab year heading now uses shared Head86 and no longer owns an eyebrow declaration. The test case remains `every Part 1 eyebrow declaration computes to rgb(248, 250, 252)`; case count stays 1 before and after. No other assertion, test name, fixture entry or app rule changed in this correction.

## src/test/profile98.test.tsx

Before:
```tsx
expect(profileTabs({ isTourPro: true }).some((tab) => tab.id === 'overview')).toBe(false);
```
After:
```tsx
expect(profileTabs({ isTourPro: true }).some((tab) => tab.id === 'overview')).toBe(true);
```
Why: Brief 114 explicitly authorises tour-pro Overview defaults and descriptor replacement.

## src/test/profileScrollStage2.test.tsx

Before:
```tsx
['tour-pro member default (activity)', { isTourPro: true }]
```
After:
```tsx
['tour-pro member default (overview)', { isTourPro: true }]
```
Why: Brief 114 explicitly authorises tour-pro Overview defaults and descriptor replacement.

## src/test/profileScrollStage2.test.tsx

Before:
```tsx
expect(defaultProfileTab({ isTourPro: true })).toBe('activity');
```
After:
```tsx
expect(defaultProfileTab({ isTourPro: true })).toBe('overview');
```
Why: Brief 114 explicitly authorises tour-pro Overview defaults and descriptor replacement.

## src/test/proVerification2Hero.test.tsx

Before:
```tsx
} else expect(container.querySelector('.pro-hero-descriptor')).not.toBeNull();
```
After:
```tsx
} else { expect(container.querySelector('.pro-hero-descriptor')).toBeNull(); expect(container.querySelector('.ov48-kicker')?.textContent).toContain('DP World Tour'); }
```
Why: Brief 114 explicitly authorises tour-pro Overview defaults and descriptor replacement.

## src/test/coach108.test.tsx

Before:
```tsx
expect(!!document.querySelector('.pro-hero-descriptor')).toBe(kind === 'tour_pro');
```
After:
```tsx
expect(document.querySelector('.pro-hero-descriptor')).toBeNull();
```
Why: Brief 114 explicitly authorises tour-pro Overview defaults and descriptor replacement.

## src/test/proResultsSwitchPage.test.tsx — hero fixture relocation

Before:
```tsx
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: () => null }));
```
After:
```tsx
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: (p: { proMember?: { pro_kind: string }; actionsRow?: React.ReactNode }) => <div data-testid={p.proMember?.pro_kind === 'tour_pro' ? 'pro-hero' : 'golfer-hero'}>{p.actionsRow}</div> }));
```
Why: the tour-pro hero now lives in ProfileHero; expose the same page-owned action/menu node at its new home rather than hide it. Existing behavioural assertions remain except explicitly noted below.

## src/test/proProfileOwnerMenu.test.tsx — hero fixture relocation

Before:
```tsx
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: () => null }));
```
After:
```tsx
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: (p: { proMember?: { pro_kind: string }; actionsRow?: React.ReactNode }) => <div data-testid={p.proMember?.pro_kind === 'tour_pro' ? 'pro-hero' : 'golfer-hero'}>{p.actionsRow}</div> }));
```
Why: the tour-pro hero now lives in ProfileHero; expose the same page-owned action/menu node at its new home rather than hide it. Existing behavioural assertions remain except explicitly noted below.

## src/test/proOwnerClubs.test.tsx — hero fixture relocation

Before:
```tsx
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: () => null }));
```
After:
```tsx
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: (p: { proMember?: { pro_kind: string }; actionsRow?: React.ReactNode }) => <div data-testid={p.proMember?.pro_kind === 'tour_pro' ? 'pro-hero' : 'golfer-hero'}>{p.actionsRow}</div> }));
```
Why: the tour-pro hero now lives in ProfileHero; expose the same page-owned action/menu node at its new home rather than hide it. Existing behavioural assertions remain except explicitly noted below.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
expect(items).toHaveLength(kind === 'none' ? 2 : 3);
```
After:
```tsx
expect(items).toHaveLength(kind === 'none' ? 4 : 5);
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
expect(items[0]).toHaveTextContent('Copy link');
```
After:
```tsx
expect(items[0]).toHaveTextContent('Share profile');
    expect(items[1]).toHaveTextContent('Copy link');
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
expect(items[1]).toHaveTextContent('Settings');
```
After:
```tsx
expect(items[2]).toHaveTextContent('Edit profile');
    expect(items[3]).toHaveTextContent('Settings');
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
expect(screen.queryByRole('menuitem', {name: 'Share profile'})).toBeNull();
```
After:
```tsx
expect(screen.getByRole('menuitem', {name: 'Share profile'})).toBeInTheDocument();
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
expect(screen.queryByRole('menuitem', {name: 'Edit profile'})).toBeNull();
```
After:
```tsx
expect(screen.getByRole('menuitem', {name: 'Edit profile'})).toBeInTheDocument();
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
expect(items[2]).toHaveTextContent('Switch to business');
```
After:
```tsx
expect(items[4]).toHaveTextContent('Switch to business');
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
fireEvent.click(items[2]);
```
After:
```tsx
fireEvent.click(items[4]);
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
fireEvent.click(items[1]);
```
After:
```tsx
fireEvent.click(items[3]);
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.

## src/test/proProfileOwnerMenu.test.tsx — shared golfer menu

Before:
```tsx
expect(await screen.findAllByRole('menuitem')).toHaveLength(3);
```
After:
```tsx
expect(await screen.findAllByRole('menuitem')).toHaveLength(4);
```
Why: Brief 114 mandates the same golfer menu items, while Settings, business switching, Report and Block destinations are retained.


The existing hidden-Tour final `?tab=activity` assertion remains unchanged: this fixture has no successful section content, so the settled-empty visitor Overview drop applies.

## src/test/proVerification2.test.tsx — unlinked pro with results shows year-grouped rows that open the result sheet

Before:
```tsx
expect(screen.getByText('2026')).toBeTruthy();
```
After:
```tsx
expect(screen.getByRole('heading', { name: '2026 results' }).closest('[data-ov48-head]')).not.toBeNull();
```
Why: §6 changes the flat year eyebrow to Head86 with the tour/year kicker and year-results title; this is within §8’s authorised heading assertions. Both year groups and the unchanged detail opening remain covered.

## src/test/proVerification2.test.tsx — unlinked pro with results shows year-grouped rows that open the result sheet

Before:
```tsx
expect(screen.getByText('2025')).toBeTruthy();
```
After:
```tsx
expect(screen.getByRole('heading', { name: '2025 results' }).closest('[data-ov48-head]')).not.toBeNull();
```
Why: §6 changes the flat year eyebrow to Head86 with the tour/year kicker and year-results title; this is within §8’s authorised heading assertions. Both year groups and the unchanged detail opening remain covered.
