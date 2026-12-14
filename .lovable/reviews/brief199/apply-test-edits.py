"""Brief 199 proposed existing-test corrections. Each item is exact old -> new."""
import sys
EDITS = [
 # 1 be1 mock: update(...).eq() stays awaitable for Settings and gains .select('id') for the editor's read-back.
 ('src/test/be1BusinessEditSettings.test.tsx',
  "update: (payload: unknown) => { update(payload); return { eq: async (key: string, id: string) => { update(key, id); return { error: state.updateError ? new Error('denied') : null }; } }; },",
  "update: (payload: unknown) => { update(payload); return { eq: (key: string, id: string) => { update(key, id); const result = { error: state.updateError ? new Error('denied') : null }; return Object.assign(Promise.resolve(result), { select: async () => ({ data: result.error ? null : [{ id }], error: result.error }) }); } }; },"),
 # 2 be2 mock
 ('src/test/be2BusinessPreview.test.tsx',
  "return { eq: async () => { if (state.wait) await state.wait; return { error: state.fail ? new Error('denied') : null }; } }; } }) } }));",
  "return { eq: () => { const run = (async () => { if (state.wait) await state.wait; return { error: state.fail ? new Error('denied') : null }; })(); return Object.assign(run, { select: async () => { const result = await run; return { data: result.error ? null : [{ id: 'b1' }], error: result.error }; } }); } }; } }) } }));"),
 # 3 be3 mock
 ('src/test/be3BusinessWhereContact.test.tsx',
  "return { eq: async () => ({ error: fixture.fail ? new Error('denied') : null }) }; } }) } }));",
  "return { eq: () => { const result = { error: fixture.fail ? new Error('denied') : null }; return Object.assign(Promise.resolve(result), { select: async () => ({ data: result.error ? null : [{ id: 'b1' }], error: result.error }) }); } }; } }) } }));"),
 # 4 be4 mock
 ('src/test/be4BusinessProfileLinks.test.tsx',
  "return { eq: async () => ({ error: fixture.fail ? new Error('denied') : null }) }; } }) } }));",
  "return { eq: () => { const result = { error: fixture.fail ? new Error('denied') : null }; return Object.assign(Promise.resolve(result), { select: async () => ({ data: result.error ? null : [{ id: 'b1' }], error: result.error }) }); } }; } }) } }));"),
 # 5 be2:71 read-only reason wording (§6)
 ('src/test/be2BusinessPreview.test.tsx',
  "getByText(kind === 'club' ? /from your club/ : /owners and admins/)",
  "getByText(kind === 'club' ? 'From your club' : 'Owners and admins only')"),
 # 5b §12: club Address is editable, so the old club-note assertion is removed; Name remains covered by B1.
 ('src/test/be2BusinessPreview.test.tsx',
  " if (kind === 'club') expect(within(screen.getByText('Address').closest('.ep-row') as HTMLElement).getByText(/from your club/)).toBeInTheDocument();",
  ""),
 # 6 be2:75 no photo opens the picker directly (§5a)
 ('src/test/be2BusinessPreview.test.tsx',
  "fireEvent.click(screen.getAllByRole('button', { name: kind === 'logo' ? 'Add a logo' : 'Add cover' })[0]); fireEvent.click(screen.getByRole('button', { name: 'Choose a photo' })); ",
  "fireEvent.click(screen.getAllByRole('button', { name: kind === 'logo' ? 'Add a logo' : 'Add cover' })[0]); "),
 # 7 §12: club Address and Map pin open; Address saves and neither row carries a club reason. Renamed.
 ('src/test/be3BusinessWhereContact.test.tsx',
  "it('club-linked Address is read-only and has no Map pin row', () => { fixture.business.club_id = 'club'; const v = mount(); expect(screen.queryByRole('button', { name: /^Address / })).toBeNull(); expect(screen.queryByRole('button', { name: /^Map pin / })).toBeNull(); const row = v.container.querySelector('.be3-groups .ep-row'); expect(row?.querySelector('.lucide-chevron-right')).toBeNull(); expect(row?.querySelector('.be3-lock')).not.toBeNull(); });",
  "it('club-linked Address and Map pin open and Address saves', async () => { fixture.business.club_id = 'club'; mount(); expect(screen.getByText('Address').closest('.ep-row')?.querySelector('.be2-reason')).toBeNull(); open('Address'); expect(screen.getByRole('dialog', { name: 'Address' })).toBeInTheDocument(); done(); await waitFor(() => expect(screen.queryByTestId('be3-contact-sheet')).toBeNull()); open('Map pin'); expect(screen.getByRole('dialog', { name: 'Pin drop' })).toBeInTheDocument(); });"),
 # 8 be4 None is a sixth, always-enabled option (§7b)
 ('src/test/be4BusinessProfileLinks.test.tsx',
  "expect(screen.getAllByRole('radio')).toHaveLength(5); screen.getAllByRole('radio').forEach(option => expect(option).toBeDisabled()); });",
  "expect(screen.getAllByRole('radio')).toHaveLength(6); screen.getAllByRole('radio').slice(0, 5).forEach(option => expect(option).toBeDisabled()); expect(screen.getAllByRole('radio')[5]).toBeEnabled(); });"),
 # 9 be4 copy wording and closed days stay closed (§8b); renamed
 ('src/test/be4BusinessProfileLinks.test.tsx',
  "it('copy to all preserves the existing first-open-day operation', async () => {",
  "it('copy to every open day uses the first open day and leaves closed days closed', async () => {"),
 ('src/test/be4BusinessProfileLinks.test.tsx',
  "fireEvent.click(screen.getByRole('button', { name: /Apply Monday/ })); done(); await waitFor(() => expect(fixture.update).toHaveBeenCalledOnce()); const hours = fixture.update.mock.calls[0][0].opening_hours; expect(Object.keys(hours)).toHaveLength(7); Object.values(hours).forEach(entry => expect(entry).toEqual({ open: '09:30', close: '18:00', closed: false })); });",
  "fireEvent.click(screen.getByRole('button', { name: \"Copy Monday's hours to every open day\" })); done(); await waitFor(() => expect(fixture.update).toHaveBeenCalledOnce()); const hours = fixture.update.mock.calls[0][0].opening_hours; expect(Object.keys(hours)).toHaveLength(7); ['Mon','Tue','Wed','Thu','Fri','Sat'].forEach(key => expect(hours[key]).toEqual({ open: '09:30', close: '18:00', closed: false })); expect(hours.Sun).toEqual({ open: '08:00', close: '18:00', closed: true }); });"),
 # 10 be4 completion photo chips open the picker, not a sheet (§5a); two cases renamed
 ('src/test/be4BusinessProfileLinks.test.tsx',
  "for (const [chip, testId] of [['Add a logo','be2-photo-actions'],['Add a cover','be2-photo-actions'],",
  "for (const [chip, testId] of [['Add a logo','be2-logo-picker'],['Add a cover','be2-cover-picker'],"),
 ('src/test/be4BusinessProfileLinks.test.tsx',
  "it(`${chip} opens a sheet`, () => { mount(); const card = screen.getByTestId('be2-completion'); fireEvent.click(within(card).getByRole('button', { name: chip })); expect(screen.getByTestId(testId)).toBeInTheDocument(); });",
  "it(`${chip} opens ${testId.endsWith('-picker') ? 'the photo picker' : 'a sheet'}`, () => { mount(); const card = screen.getByTestId('be2-completion'); if (testId.endsWith('-picker')) { const click = vi.spyOn(screen.getByTestId(testId), 'click'); fireEvent.click(within(card).getByRole('button', { name: chip })); expect(click).toHaveBeenCalledOnce(); expect(screen.queryByTestId('be2-photo-actions')).toBeNull(); return; } fireEvent.click(within(card).getByRole('button', { name: chip })); expect(screen.getByTestId(testId)).toBeInTheDocument(); });"),
]
for path, old, new in EDITS:
    s = open(path).read()
    n = s.count(old)
    if n != 1: sys.exit(f'{path}: expected 1 match, found {n}: {old[:80]}')
    open(path, 'w').write(s.replace(old, new))
print(f'{len(EDITS)} edits applied')
