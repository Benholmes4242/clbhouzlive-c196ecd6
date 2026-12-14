"""Brief 204 — proposed corrections to existing tests. Each entry is one exact
replacement; the script fails if any 'old' text is not found exactly once."""
import sys
EDITS = []
def edit(path, old, new, why): EDITS.append((path, old, new, why))

INV = "useBusinessInvites: () => ({ data: [] }), "
edit('src/test/be1BusinessEditSettings.test.tsx',
 "vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: () => ({ data: state.team, isLoading: state.teamLoading, isError: state.teamError }) }));",
 "vi.mock('@/hooks/useBusinessTeam', () => ({ " + INV + "useBusinessTeam: () => ({ data: state.team, isLoading: state.teamLoading, isError: state.teamError }) }));",
 "§3 reads useBusinessInvites; the stub must export it (no invites).")
edit('src/test/brief183.test.tsx',
 "vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));",
 "vi.mock('@/hooks/useBusinessTeam', () => ({ " + INV + "useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));",
 "§3 reads useBusinessInvites; the stub must export it (no invites).")
edit('src/test/brief201.test.tsx',
 "vi.mock('@/hooks/useBusinessTeam', () => ({ useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));",
 "vi.mock('@/hooks/useBusinessTeam', () => ({ " + INV + "useBusinessTeam: () => ({ data: [1], isLoading: false, isError: false }) }));",
 "§3 reads useBusinessInvites; the stub must export it (no invites).")

edit('src/test/be1BusinessEditSettings.test.tsx',
 "const dialog = screen.getByRole('alertdialog', { name: 'Delete business profile?' });",
 "const dialog = screen.getByRole('alertdialog', { name: 'Delete Sample business?' });",
 "§4: the confirm's title names the business.")
edit('src/test/brief201.test.tsx',
 "    expect(screen.queryByText('These apply to every manager of this business, in the inbox and on push.')).toBeNull();",
 "    expect(screen.queryByText('These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.')).toBeNull();",
 "§2: the owner/admin foot line gained a sentence. This assertion still passes unedited, but only because the old sentence no longer exists; corrected so it can fail.")
edit('src/test/brief201.test.tsx',
 "    expect(screen.getByText('These apply to every manager of this business, in the inbox and on push.')).toBeInTheDocument();",
 "    expect(screen.getByText('These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.')).toBeInTheDocument();",
 "§2: the owner/admin foot line gained a sentence.")
edit('src/test/brief201.test.tsx',
 "  it('describes what goes with the business; title and buttons unchanged', () => {",
 "  it('describes what goes with the business; the title names it and the buttons are unchanged', () => {",
 "Rename: §4 changes the title.")
edit('src/test/brief201.test.tsx',
 "    const dialog = screen.getByRole('alertdialog', { name: 'Delete business profile?' });\n    expect(within(dialog).getByText(\"This removes Sample business",
 "    const dialog = screen.getByRole('alertdialog', { name: 'Delete Sample business?' });\n    expect(within(dialog).getByText(\"This removes Sample business",
 "§4: the confirm's title names the business.")
edit('src/test/brief202.test.tsx',
 """    expect(src('src/components/business/editor/BusinessEditSettings.tsx')).toContain('<span className="ep-row-value be1-delete">Delete business</span>');""",
 """    expect(src('src/components/business/editor/BusinessEditSettings.tsx')).toContain('<b className="be1-delete">Delete business</b>');""",
 "§4: the row is now a two-line row; the label keeps its be1-delete class and wording in a <b>.")
edit('src/test/brief202.test.tsx',
 "  it('the dialog keeps its title, description and confirm button', () => {",
 "  it('the dialog names the business in its title and keeps its description and confirm button', () => {",
 "Rename: §4 changes the title.")
edit('src/test/brief202.test.tsx',
 "    expect(text).toContain('<AlertDialogTitle style={TITLE}>Delete business profile?</AlertDialogTitle>');",
 "    expect(text).toContain('<AlertDialogTitle style={TITLE_STYLE}>Delete {businessName}?</AlertDialogTitle>');",
 "§4: the confirm's title names the business.")

edit('src/test/be1BusinessEditSettings.test.tsx',
 "    expect(within(dialog).getByText(/Sample business/)).toBeInTheDocument(); expect(within(dialog).getByRole('button', { name: 'Delete business' })).toBeInTheDocument();",
 "    expect(within(dialog).getByText(/This removes Sample business/)).toBeInTheDocument(); expect(within(dialog).getByRole('button', { name: 'Delete business' })).toBeInTheDocument();",
 "§4: the name is now in the title as well as the description, so the pattern matched two elements; narrowed to the description.")

if __name__ == '__main__':
    for path, old, new, _ in EDITS:
        s = open(path).read()
        if s.count(old) != 1: sys.exit(f'NOT EXACTLY ONCE in {path}: {old[:80]!r} ({s.count(old)})')
        open(path, 'w').write(s.replace(old, new))
    print(f'{len(EDITS)} replacements applied')
