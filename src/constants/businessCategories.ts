import { 
  Flag, 
  GraduationCap, 
  ShoppingBag, 
  Briefcase, 
  Building2,
  Clapperboard,
  Bed,
  Plane,
  UtensilsCrossed,
  Beer,
  Target,
  LucideIcon
} from 'lucide-react';

/**
 * Business category definition with icon
 */
export interface BusinessCategoryOption {
  value: string;
  label: string;
  icon: LucideIcon;
  subtitle?: string;
}

/**
 * Single source of truth for business categories.
 * Used by BusinessProfileEditor (create + edit modes).
 * 
 * IMPORTANT: When adding new categories, add them here so they
 * appear consistently in create and edit flows.
 * 
 * NOTE: Insights is gated by membership.canViewInsights; no category gates
 * Insights or Analytics access.
 */
export const BUSINESS_CATEGORIES_WITH_ICONS = [
  { value: 'Golf Club', label: 'Golf Club', icon: Flag },
  { value: 'Golf Academy', label: 'Golf Academy', icon: GraduationCap },
  { value: 'Driving Range', label: 'Driving Range', icon: Target },
  { value: 'Coach / Instructor', label: 'Coach / Instructor', icon: GraduationCap },
  { value: 'University / College', label: 'University / College', icon: GraduationCap, subtitle: 'Institution, team, or athletics program' },
  { value: 'Creator', label: 'Content brand', icon: Clapperboard, subtitle: 'A team or brand that makes golf content' },
  { value: 'Retailer / Pro Shop', label: 'Retailer / Pro Shop', icon: ShoppingBag },
  { value: 'Club Fitter', label: 'Club Fitter', icon: Briefcase },
  { value: 'Resort', label: 'Resort', icon: Building2 },
  { value: 'Hotel / Accommodation', label: 'Hotel / Accommodation', icon: Bed, subtitle: 'Hotels, B&Bs, and stays near the course' },
  { value: 'Golf Travel', label: 'Golf Travel', icon: Plane, subtitle: 'Golf trips, tours and packages' },
  { value: 'Restaurant / Cafe', label: 'Restaurant / Cafe', icon: UtensilsCrossed },
  { value: 'Bar / Pub', label: 'Bar / Pub', icon: Beer },
  { value: 'Brand / Manufacturer', label: 'Brand / Manufacturer', icon: Briefcase },
  { value: 'Other', label: 'Other', icon: Building2 },
] as const satisfies readonly BusinessCategoryOption[];

/** Literal union of every category value. A rename here breaks every map keyed on it. */
export type BusinessCategoryValue = typeof BUSINESS_CATEGORIES_WITH_ICONS[number]['value'];

/**
 * Simple string array of business category values.
 * Useful for validation or simple dropdowns.
 */
export const BUSINESS_CATEGORIES: BusinessCategoryValue[] = BUSINESS_CATEGORIES_WITH_ICONS.map(c => c.value);

/**
 * Get the icon component for a given category value.
 * Falls back to Building2 if not found.
 */
export function getBusinessCategoryIcon(categoryValue: string): LucideIcon {
  const category = BUSINESS_CATEGORIES_WITH_ICONS.find(c => c.value === categoryValue);
  return (category?.icon as LucideIcon | undefined) ?? Building2;
}
