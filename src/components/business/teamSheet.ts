import type { CSSProperties } from 'react';
import { SHEET_CARD, SHEET_CARD_EDGE } from '@/lib/tokens/surfaces';

/** Brief 188 §7: surfaces raised on a team sheet come from the app's sheet tokens,
 * never a local hex. Geometry lives in the .team-menu-tile / .team-list-field--canon rules. */
export const SHEET_TILE: CSSProperties = { background: SHEET_CARD, border: `1px solid ${SHEET_CARD_EDGE}` };
/** The job title field: SHEET_CARD ground; its border stays the team control border. */
export const SHEET_FIELD_GROUND: CSSProperties = { background: SHEET_CARD };
/* Role option cards take SHEET_CARD from the sheet canon's --team-role-surface and the
 * SHEET_CARD_EDGE from the [data-sheet-canon] .team-role-card rule in index.css. */
