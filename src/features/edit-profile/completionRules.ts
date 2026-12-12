/** Brief 167 §3: the card counts exactly five things in action order: photo,
 * cover, bio, home club and handicap. A pending club counts as done; handicap
 * is done with any display handicap or a live link; pros have no handicap item.
 * Coach and Top 10 no longer count. */
export type CompletionAction = 'avatar' | 'cover' | 'bio' | 'homeClub' | 'handicap';
export interface CompletionInputs { avatar?: string | null; cover?: string | null; bio: string; homeClub: boolean; pendingClub: boolean; handicap: number | null; linked?: boolean; pro?: boolean }
export function completionItems(p: CompletionInputs): { key: CompletionAction; label: string; done: boolean }[] {
 return [
 { key: 'avatar', label: 'Add a photo', done: !!p.avatar },
 { key: 'cover', label: 'Add a cover photo', done: !!p.cover },
 { key: 'bio', label: 'Add a bio', done: !!p.bio.trim() },
 { key: 'homeClub', label: 'Add your home club', done: p.homeClub || p.pendingClub },
 ...(!p.pro ? [{ key: 'handicap' as const, label: 'Connect your handicap', done: p.handicap != null || !!p.linked }] : []),
 ];
}
export function arrivalAction(src: string | null): 'homeClub' | 'username' | 'cover' | null {
 return src === 'nudge_club' ? 'homeClub' : src === 'nudge_username' ? 'username' : src === 'cover' ? 'cover' : null;
}
/** Brief 167 §1: what the "Couldn't save your {thing}." bar names. */
const THINGS: Record<string, string> = { name: 'name', bio: 'bio', location: 'location', gender: 'gender', creator: 'profile type', handicap: 'handicap', homeClub: 'home club', additionalClubs: 'other clubs', websites: 'websites', socials: 'socials', homeClubVisibility: 'privacy choice', additionalClubsVisibility: 'privacy choice', topTenVisibility: 'privacy choice' };
export function savedThing(opts: { photoField?: string; profileFields?: string } | undefined): string {
 if (opts?.photoField) return opts.photoField === 'header' ? 'cover photo' : 'photo';
 return THINGS[opts?.profileFields ?? ''] ?? 'changes';
}
