/** Brief 167: the 40px club tile shared by the Edit profile club sheets and
 * the Edit profile appearance of the club search. One batched read per list
 * gives each club its place, a course thumbnail and its course names; a failed
 * or missing read leaves initials and the place the caller already has. */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ClubTileInfo { place: string; image: string | null; courses: string[] }

export function clubInitials(name: string) {
  return name.trim().split(/\s+/).filter(w => /^[A-Za-z0-9]/.test(w)).slice(0, 2).map(w => w[0]!.toUpperCase()).join('');
}

/** "East and West courses" when every course names its variant in brackets; otherwise nothing. */
export function courseNamesLine(names: string[]) {
  if (names.length < 2) return '';
  const variants = names.map(n => /\(([^)]+)\)\s*$/.exec(n)?.[1]?.replace(/\s+course$/i, '').trim() ?? '');
  if (variants.some(v => !v)) return '';
  const joined = variants.length === 2 ? variants.join(' and ') : `${variants.slice(0, -1).join(', ')} and ${variants[variants.length - 1]}`;
  return `${joined} courses`;
}

export function clubPlaceLine(region?: string | null, subCountry?: string | null, courses: string[] = []) {
  return [[region, subCountry].filter(Boolean).join(', '), courseNamesLine(courses)].filter(Boolean).join(' · ');
}

export function useClubTiles(ids: string[]) {
  const key = [...new Set(ids.filter(Boolean))].sort();
  return useQuery({ queryKey: ['ep7-club-tiles', key], enabled: key.length > 0, staleTime: 5 * 60_000, queryFn: async () => {
    const [clubs, courses] = await Promise.all([
      supabase.from('golf_clubs').select('id, region, sub_country').in('id', key),
      supabase.from('golf_courses').select('club_id, name, thumbnail_image').in('club_id', key).order('name'),
    ]);
    const out: Record<string, ClubTileInfo> = {};
    for (const id of key) out[id] = { place: '', image: null, courses: [] };
    for (const c of (courses.data ?? []) as { club_id: string | null; name: string | null; thumbnail_image: string | null }[]) {
      const row = c.club_id ? out[c.club_id] : undefined; if (!row) continue;
      if (c.name) row.courses.push(c.name);
      if (!row.image && c.thumbnail_image) row.image = c.thumbnail_image;
    }
    for (const c of (clubs.data ?? []) as { id: string; region: string | null; sub_country: string | null }[]) {
      const row = out[c.id]; if (row) row.place = clubPlaceLine(c.region, c.sub_country, row.courses);
    }
    return out;
  } });
}

export function ClubTile({ name, image }: { name: string; image?: string | null }) {
  return <span className="ep7-cr" aria-hidden="true">{image ? <img src={image} alt="" /> : clubInitials(name)}</span>;
}
