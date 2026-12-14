"""Brief 201 addendum (§7) — the exact proposed corrections to existing tests.
Each is an exact old -> new replacement that must match once. Nothing else is touched."""
import sys
EDITS = {
 'src/test/be1BusinessEditSettings.test.tsx': [
  # 1 (rename): four switches now
  ("it('reads all five notification types from muted_types', async () => {",
   "it('reads all four notification types from muted_types; a stored dm has no switch', async () => {"),
  # 2: the count
  ("    expect(screen.getAllByRole('switch')).toHaveLength(5);\n    for (const name of ['Likes', 'Direct messages']) expect(screen.getByRole('switch', { name })).toHaveAttribute('aria-checked', 'false');",
   "    expect(screen.getAllByRole('switch')).toHaveLength(4);\n    expect(screen.getByRole('switch', { name: 'Likes' })).toHaveAttribute('aria-checked', 'false'); expect(screen.queryByRole('switch', { name: 'Direct messages' })).toBeNull();"),
 ],
 'src/test/brief201.test.tsx': [
  # 3: the second tap used the removed switch; it now uses Mentions, and the stored dm stays
  ("    fireEvent.click(screen.getByRole('switch', { name: 'Direct messages' }));",
   "    fireEvent.click(screen.getByRole('switch', { name: 'Mentions' }));"),
  ("    expect(fx.update).toHaveBeenNthCalledWith(2, { notification_preferences: { muted_types: ['like'], new_post: true, nested: { a: [1] } } });",
   "    expect(fx.update).toHaveBeenNthCalledWith(2, { notification_preferences: { muted_types: ['dm', 'like', 'mention'], new_post: true, nested: { a: [1] } } });"),
  # 4: the shared list of descriptions loses the Direct messages line
  ("'Someone follows this business', 'This business is @-mentioned', 'New conversations and messages'];",
   "'Someone follows this business', 'This business is @-mentioned'];"),
  # 5 (rename) + keys
  ("  it('TOGGLES carries the five Settings descriptions in order', () => {",
   "  it('TOGGLES carries the four Settings descriptions in order', () => {"),
  ("    expect(NOTIFICATION_TOGGLES.map(t => t.key)).toEqual(['like', 'comment', 'follow', 'mention', 'dm']);",
   "    expect(NOTIFICATION_TOGGLES.map(t => t.key)).toEqual(['like', 'comment', 'follow', 'mention']);"),
  # 6 (rename) + count
  ("  it('the card appearance prints the same five', async () => {\n    wrap(<NotificationsSection businessId=\"b1\" />); await waitFor(() => expect(screen.getAllByRole('switch')).toHaveLength(5));",
   "  it('the card appearance prints the same four', async () => {\n    wrap(<NotificationsSection businessId=\"b1\" />); await waitFor(() => expect(screen.getAllByRole('switch')).toHaveLength(4));"),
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
