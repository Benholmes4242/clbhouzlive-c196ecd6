"""Brief 200 — the exact proposed corrections to existing tests. Each is an
exact old -> new replacement that must match once. Nothing else is touched."""
import sys
EDITS = {
 'src/test/be2BusinessPreview.test.tsx': [
  # 1 (rename): §1 the chip and its accessible name read "Change cover"
  ("it('uses Edit cover when a saved cover exists', () => { state.business.cover_image_url = '/cover.jpg'; mount(); expect(screen.getByRole('button', { name: 'Edit cover' })).toBeInTheDocument(); });",
   "it('uses Change cover when a saved cover exists', () => { state.business.cover_image_url = '/cover.jpg'; mount(); expect(screen.getByRole('button', { name: 'Change cover' })).toBeInTheDocument(); });"),
  # 2: same wording inside the remove loop
  ("fireEvent.click(screen.getByRole('button', { name: kind === 'logo' ? 'Edit logo' : 'Edit cover' })); fireEvent.click(screen.getByRole('button', { name: `Remove ${kind}` }));",
   "fireEvent.click(screen.getByRole('button', { name: kind === 'logo' ? 'Edit logo' : 'Change cover' })); fireEvent.click(screen.getByRole('button', { name: `Remove ${kind}` }));"),
  # 3 (rename): §2 the card stays when complete
  ("it('does not render the things-left card when all eight checks are done', () => {",
   "it('keeps the card, marked complete, when all eight checks are done', () => {"),
  # 4: its final assertion
  ("    expect(screen.queryByTestId('be2-completion')).toBeNull();\n  });",
   "    expect(screen.getByTestId('be2-completion')).toHaveAttribute('data-complete', 'true');\n  });"),
 ],
 'src/test/be3BusinessWhereContact.test.tsx': [
  # 5: §4 the page now also has a Move pin, so the sheet's one is named by its sheet
  ("mount(); open('Address'); fireEvent.click(screen.getByRole('button', { name: 'Move pin' })); fireEvent.click(screen.getByRole('button', { name: 'Confirm pin' })); done();",
   "mount(); open('Address'); fireEvent.click(within(screen.getByTestId('be3-contact-sheet')).getByRole('button', { name: 'Move pin' })); fireEvent.click(screen.getByRole('button', { name: 'Confirm pin' })); done();"),
  # 6 (rename): §4 the Map pin row is gone; Move pin on the map opens the pin drop
  ("it('club-linked Address and Map pin open and Address saves', async () => {",
   "it('club-linked Address and Move pin open and Address saves', async () => {"),
  ("await waitFor(() => expect(screen.queryByTestId('be3-contact-sheet')).toBeNull()); open('Map pin'); expect(screen.getByRole('dialog', { name: 'Pin drop' })).toBeInTheDocument(); });",
   "await waitFor(() => expect(screen.queryByTestId('be3-contact-sheet')).toBeNull()); fireEvent.click(screen.getByRole('button', { name: 'Move pin' })); expect(screen.getByRole('dialog', { name: 'Pin drop' })).toBeInTheDocument(); });"),
  # 7 (rename): no "Placed on" row any more
  ("it('Map pin uses street before town and accepts zero coordinates', () => {",
   "it('pin place uses street before town; a pinned page has Move pin and no Map pin row', () => {"),
  ("mount(); expect(screen.getByRole('button', { name: 'Map pin Placed on Cannon St' })).toBeInTheDocument(); });",
   "mount(); expect(screen.queryByText('Map pin')).toBeNull(); expect(screen.getByRole('button', { name: 'Move pin' })).toBeInTheDocument(); });"),
  # 8 (rename): no pin shows the panel's Place your pin
  ("it('Map pin is Not placed without coordinates and opens the existing pin drop', () => { fixture.business.lat = null; fixture.business.lng = null; mount(); fireEvent.click(screen.getByRole('button', { name: 'Map pin Not placed' }));",
   "it('without coordinates Place your pin opens the existing pin drop', () => { fixture.business.lat = null; fixture.business.lng = null; mount(); fireEvent.click(screen.getByRole('button', { name: 'Place your pin' }));"),
  # 9: direct confirmation starts from Move pin
  ("it('direct pin confirmation saves the address immediately', async () => { mount(); open('Map pin');",
   "it('direct pin confirmation saves the address immediately', async () => { mount(); fireEvent.click(screen.getByRole('button', { name: 'Move pin' }));"),
 ],
 'src/test/brief199.test.tsx': [
  # 10: §1 "Change cover"
  ("fireEvent.click(screen.getByRole('button', { name: kind === 'logo' ? 'Edit logo' : 'Edit cover' }));\n      const sheet = screen.getByTestId('be2-photo-actions');",
   "fireEvent.click(screen.getByRole('button', { name: kind === 'logo' ? 'Edit logo' : 'Change cover' }));\n      const sheet = screen.getByTestId('be2-photo-actions');"),
  # 11 (rename): §4 Move pin replaces the Map pin row
  ("it('opens Address and Map pin, saves the address fields, and keeps Name read-only', async () => {",
   "it('opens Address and Move pin, saves the address fields, and keeps Name read-only', async () => {"),
  ("    open('Map pin'); expect(await screen.findByTestId('pin-drop-modal')).toBeInTheDocument();",
   "    fireEvent.click(screen.getByRole('button', { name: 'Move pin' })); expect(await screen.findByTestId('pin-drop-modal')).toBeInTheDocument();"),
 ],
}
n = 0
for path, pairs in EDITS.items():
    text = open(path).read()
    for old, new in pairs:
        if text.count(old) != 1: sys.exit(f'{path}: expected exactly one match, found {text.count(old)}: {old[:70]}')
        text = text.replace(old, new); n += 1
    open(path, 'w').write(text)
print(f'{n} replacements in {len(EDITS)} files')
