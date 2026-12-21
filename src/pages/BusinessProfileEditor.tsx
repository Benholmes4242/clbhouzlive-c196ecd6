/** BusinessProfileEditor — edit-only /business/:id/edit surface.
 * Immediate field saves, preview and Settings retain their existing behavior;
 * canonical business creation is owned by the separate BusinessCreate flow.
 * Brief 199: every field write goes through updateBusiness, which reads the id
 * back so a write that matched no row fails instead of reporting saved. */
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { BusinessEditLoading, BusinessEditNotice } from '@/components/business/editor/BusinessEditStates';
import { useBusinessInsightsFunnel } from '@/hooks/useBusinessInsightsFunnel';
import { toast } from '@/lib/toast';

import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { useBusinessImageUpload } from '@/hooks/useBusinessImageUpload';
import { SESSION_ENDED_MSG, logSaveFailure } from '@/features/business-create/creationErrors';

import { PageRoot } from '@/components/layout/PageRoot';


import { BIZ } from '@/components/business/businessTokens';
import { AddressValue } from '@/components/business/AddressAutocomplete';
import { PhoneValue } from '@/components/business/PhoneInputWithDialCode';
import { BusinessEditWhereContact, type ContactSave, type ContactSheet } from '@/components/business/editor/BusinessEditWhereContact';
import { addressPayload, savedPhone } from '@/components/business/editor/businessContactRules';

import { BusinessEditFrame } from '@/components/business/editor/BusinessEditFrame';
import { Button } from '@/components/ui/button';
import { BusinessEditPreview, type BusinessIdentityField, type BusinessPhotoKind } from '@/components/business/editor/BusinessEditPreview';
import { BusinessEditProfileLinks, type ProfileLinkSave, type ProfileLinkSheet } from '@/components/business/editor/BusinessEditProfileLinks';
import type { BusinessCompletionKey } from '@/components/business/editor/businessCompletion';
import { BusinessEditSettings, BusinessEditSettingsLoading } from '@/components/business/editor/BusinessEditSettings';
import { canEditBusinessProfile, protectBusinessPayload } from '@/components/business/editor/editorPermissions';
import type { Json } from '@/integrations/supabase/types';
import {
  DEFAULT_OPENING_HOURS,
  OpeningHours,
  SocialFields,
  ImageState,
  emptyImage,
  PrimaryActionKey,
} from '@/components/business/editor/editorTypes';

import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';


/* ─────────────────────── component ─────────────────────── */

export default function BusinessProfileEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'settings' ? 'settings' : 'profile';
  const onTab = (value: 'profile' | 'settings') => {
    const next = new URLSearchParams(searchParams);
    if (value === 'profile') next.delete('tab'); else next.set('tab', value);
    setSearchParams(next, { replace: true });
  };
  const queryClient = useQueryClient();
  const { user, loading: authLoading } = useSupabaseSession();

  useHideBottomNav();

  /* ── edit data load ────────────────────────────── */
  const { data: business, isLoading: businessLoading, error: businessError, refetch: refetchBusiness } =
    useBusinessProfile(id);
  const { data: membership, isLoading: membershipLoading } = useBusinessMembership(
    id
  );
  // Brief 200 §2: the strength line reads the existing 30-day Insights funnel; a
  // loading, empty or refused read (an editor without access) falls back to the plain line.
  const funnelQuery = useBusinessInsightsFunnel(membership?.canViewInsights ? business?.id : undefined, 30);
  const funnel = funnelQuery.isSuccess && funnelQuery.data ? { opened: funnelQuery.data.opened.value, tapped: funnelQuery.data.tapped.value } : null;
  // CB78: editors may edit the profile. The live guard_business_protected_fields
  // trigger refuses name/slug/category/club/notification_preferences for anyone
  // but owners and admins, so editors see those read-only and never send them.
  const isEditor = membership?.role === 'editor';
  const canEditProfile = canEditBusinessProfile(membership?.role);
  const canEdit = canEditProfile;

  /* ── identity ─────────────────────────────────────── */
  const [category, setCategory] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [foundedYear, setFoundedYear] = useState('');

  /* ── contact / location ───────────────────────────── */
  const [address, setAddress] = useState<AddressValue | null>(null);
  const [countrySelection, setCountrySelection] = useState<string | null>(null);
  const [phone, setPhone] = useState<PhoneValue | null>(null);
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [bookingUrl, setBookingUrl] = useState('');
  const [openingHours, setOpeningHours] = useState<OpeningHours>({ ...DEFAULT_OPENING_HOURS });
  const [contactRequest, setContactRequest] = useState<{ kind: ContactSheet; serial: number } | null>(null);

  /* ── branding ─────────────────────────────────────── */
  const [logo, setLogo] = useState<ImageState>(emptyImage);
  const [cover, setCover] = useState<ImageState>(emptyImage);

  /* ── social ───────────────────────────────────────── */
  const [social, setSocial] = useState<SocialFields>({
    instagram: '',
    tiktok: '',
    twitter: '',
    facebook: '',
    youtube: '',
  });

  /* ── new: facilities, primary action, opening-hours toggle ── */
  const [amenities, setAmenities] = useState<string[]>([]);
  const [primaryAction, setPrimaryAction] = useState<PrimaryActionKey | null>(null);
  const [showOpeningHours, setShowOpeningHours] = useState(false);
  const [hoursStored, setHoursStored] = useState(false);

  const [partialStatus, setPartialStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const partialRetry = useRef<(() => Promise<boolean>) | null>(null);
  const partialBusy = useRef(false);
  const [profileRequest, setProfileRequest] = useState<{ kind: ProfileLinkSheet; serial: number } | null>(null);

  /* ── auth gate ────────────────────────────────────── */
  const sessionSeenRef = useRef(false);
  useEffect(() => {
    // eslint-disable-next-line settled/no-not-loading-empty-check -- authLoading is the session flag, not a React Query.
    if (!authLoading && !user) {
      // Session ended while the editor was open: say so before the redirect
      // takes the member away, so the lost form is never a silent mystery.
      if (sessionSeenRef.current) {
        logSaveFailure('session ended (redirect)', new Error('no signed-in user'), { category, mode: 'edit' });
        toast.error(SESSION_ENDED_MSG);
      }
      navigate('/auth');
    } else if (user) {
      sessionSeenRef.current = true;
    }
  }, [authLoading, user, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── permission gate (edit) ───────────────────────── */
  useEffect(() => {
    // eslint-disable-next-line settled/no-not-loading-empty-check -- the branch requires membership to be present before reading its role.
    if (!membershipLoading && membership && !canEditBusinessProfile(membership.role)) {
      toast.error("You don't have permission to edit this business");
      navigate(`/business/${id}`);
    }
  }, [membershipLoading, membership, id, navigate]);

  /* ── populate from existing business ──────────────── */
  const populated = useRef(false);
  useEffect(() => {
    if (!business || populated.current) return;

    setCategory(business.category || '');
    setBusinessName(business.name || '');
    setDescription(business.description || '');
    setFoundedYear(business.founded_year ? String(business.founded_year) : '');
    setWebsite(business.website || '');
    setEmail(business.email || '');
    setBookingUrl(business.booking_url || '');

    if (business.address_label || business.location) {
      setAddress({
        label: business.address_label || business.location || '',
        addressLine1: business.address_line1 || undefined,
        addressLine2: business.address_line2 || undefined,
        city: business.city || undefined,
        region: business.region || undefined,
        postcode: business.postcode || undefined,
        country: business.country || undefined,
        countryCode: business.country || undefined,
        lat: business.lat ?? undefined,
        lng: business.lng ?? undefined,
        mapboxPlaceId: business.mapbox_place_id || undefined,
        precision: business.location_precision || 'city',
      });
    }

    if (business.country) {
      const map: Record<string, string> = {
        'United Kingdom': 'England',
        UK: 'England',
        GB: 'England',
        Ireland: 'Ireland',
        IE: 'Ireland',
        'United States': 'United States',
        US: 'United States',
        USA: 'United States',
        Canada: 'Canada',
        CA: 'Canada',
        Australia: 'Australia',
        AU: 'Australia',
      };
      setCountrySelection(map[business.country] || business.country);
    }

    if (business.phone) {
      setPhone(savedPhone(business.phone, business.country || null));
    }

    setShowOpeningHours(!!business.show_opening_hours);
    setOpeningHours(business.opening_hours ? { ...business.opening_hours } : { ...DEFAULT_OPENING_HOURS });
    setHoursStored(!!business.opening_hours);

    setAmenities(Array.isArray(business.amenities) ? business.amenities : []);
    setPrimaryAction((business.primary_action as PrimaryActionKey | null) || null);

    const sl = business.social_links || {};
    setSocial({
      instagram: sl.instagram || '',
      tiktok:    sl.tiktok    || '',
      twitter:   sl.twitter   || '',
      facebook:  sl.facebook  || '',
      youtube:   sl.youtube   || '',
    });

    setLogo({ ...emptyImage, url: business.logo_url || null });
    setCover({ ...emptyImage, url: business.cover_image_url || null });

    populated.current = true;
  }, [business]);

  /* ── club-linked & duplicate-check ────────────────── */
  const isClubLinked = !!business?.club_id;
  const handleClose = () => { if (id) navigate(`/business/${id}`); else navigate(-1); };


  /* ── save: edit uses this hook (needs id) ───── */
  const { uploadLogo, removeLogo, uploadCover, removeCover } = useBusinessImageUpload(
    id, { role: membership?.role }
  );

  const invalidateBusiness = () => queryClient.invalidateQueries({ predicate: query => {
    const key = query.queryKey[0];
    return typeof key === 'string' && (key === 'my-businesses' || key === 'business-profile' || key === 'business-directory' || key === 'suggestedBusinesses' || key.startsWith('business-'));
  } });
  // Brief 199 §11: row-level security that matches no row returns no error, so
  // every field write reads its id back and treats an empty result as a failure.
  const updateBusiness = async (payload: Record<string, unknown>) => {
    const { data, error } = await supabase.from('business_accounts').update(protectBusinessPayload(payload, membership?.role)).eq('id', id ?? '').select('id');
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No business row was updated');
  };
  const runPartial = async (operation: () => Promise<void>): Promise<boolean> => {
    if (partialBusy.current || !id || !user?.id || !canEditProfile) return false;
    partialBusy.current = true; setPartialStatus('saving');
    partialRetry.current = () => runPartial(operation);
    try { await operation(); await invalidateBusiness(); setPartialStatus('saved'); partialRetry.current = null; return true; }
    catch (cause) {
      setPartialStatus('error');
      // Brief 237: the database's own refusal of a nameless business is shown as it is worded.
      if (/A business needs a name/i.test(String((cause as { message?: string } | null)?.message ?? ''))) toast.error('A business needs a name');
      return false;
    }
    finally { partialBusy.current = false; }
  };
  // Brief 237: an empty name is never sent; the name sheet shows "Add your business name".
  const saveIdentity = (key: BusinessIdentityField, value: string | number | null) => key === 'name' && !String(value ?? '').trim() ? Promise.resolve(false) : runPartial(async () => {
    if (key === 'name' && (isClubLinked || isEditor)) throw new Error('Name is read-only');
    await updateBusiness({ [key]: value });
    if (key === 'name') setBusinessName(String(value ?? ''));
    else if (key === 'description') setDescription(String(value ?? ''));
    else setFoundedYear(value == null ? '' : String(value));
  });
  const savePhoto = (kind: BusinessPhotoKind, file: File | null) => runPartial(async () => {
    let url: string | null = null;
    if (file) {
      const result = await (kind === 'logo' ? uploadLogo(file) : uploadCover(file));
      if (!result) throw new Error('Photo did not save');
      url = result;
    } else await (kind === 'logo' ? removeLogo() : removeCover());
    (kind === 'logo' ? setLogo : setCover)({ ...emptyImage, url });
  });
  // Edit sheets write only their own fields; no deferred edit baseline.
  const saveContact = (save: ContactSave) => runPartial(async () => {
    const payload = save.kind === 'address' ? addressPayload(save.value)
      : save.kind === 'phone' ? { phone: save.value?.fullNumber || null }
      : { [save.kind]: save.value || null };
    await updateBusiness(payload);
    if (save.kind === 'address') { setAddress(save.value); setCountrySelection(save.value?.country || countrySelection); }
    else if (save.kind === 'phone') setPhone(save.value);
    else if (save.kind === 'email') setEmail(save.value);
    else setWebsite(save.value);
  });
  const openCompletionSheet = (key: BusinessCompletionKey) => {
    if (key === 'address' || key === 'phone' || key === 'website') {
      setContactRequest(previous => ({ kind: key, serial: (previous?.serial ?? 0) + 1 }));
    } else if (key === 'hours') setProfileRequest(previous => ({ kind: 'hours', serial: (previous?.serial ?? 0) + 1 }));
  };
  const saveProfileLink = (save: ProfileLinkSave) => runPartial(async () => {
    const links = save.kind === 'socials' ? Object.fromEntries(Object.entries(save.value).map(([key, value]) => [key, value || null])) : null;
    const payload = save.kind === 'main' ? { primary_action: save.value }
      : save.kind === 'hours' ? (save.value ? { show_opening_hours: save.shown, opening_hours: save.value as unknown as Json } : { show_opening_hours: save.shown })
      : save.kind === 'facilities' ? { amenities: save.value }
      : { social_links: links && Object.values(links).some(Boolean) ? links : null };
    await updateBusiness(payload);
    if (save.kind === 'main') setPrimaryAction(save.value);
    else if (save.kind === 'hours') { if (save.value) { setOpeningHours(save.value); setHoursStored(true); } setShowOpeningHours(save.shown); }
    else if (save.kind === 'facilities') setAmenities(save.value);
    else setSocial(save.value);
  });


  /* ── loading / error states (edit) ──────────────── */
  // Brief 200 §11–§12: loading and both failures keep the real header and tabs.
  const frame = (content: React.ReactNode, settings: React.ReactNode = null) => <BusinessEditFrame editing tab={tab} onTab={onTab} onBack={handleClose} settings={settings}>
    <div className="flex-1 overflow-y-auto" style={{ background: BIZ.pageBg }}>{content}</div>
  </BusinessEditFrame>;
  if (authLoading || businessLoading || membershipLoading) return frame(<BusinessEditLoading />, <BusinessEditSettingsLoading />);
  if ((businessError || !business)) {
    // Sentinel from useBusinessProfile — keep in sync.
    const isNotFound =
      (businessError instanceof Error && businessError.message === 'Business not found') ||
      (!businessError && !business);
    return frame(<BusinessEditNotice notFound={isNotFound} onRetry={() => { void refetchBusiness(); }} onBack={() => navigate(-1)} />);
  }
  if (!canEdit) return null;


  /* ── render ──────────────────────────────────────── */
  return (
    <>
      <BusinessEditFrame
        editing tab={tab} onTab={onTab}
        onBack={handleClose}
        settings={business ? <BusinessEditSettings business={business} role={membership?.role} userId={user?.id ?? ''} /> : null}
      >
        <div className="flex-1 overflow-y-auto" style={{ background: BIZ.pageBg }}>

          <BusinessEditPreview name={businessName} category={category} city={business?.city || business?.location || ''} primaryAction={primaryAction} actionData={{ category, primary_action: primaryAction, booking_url: bookingUrl, phone: phone?.fullNumber, email, website, location: address?.label || business?.location, lat: address?.lat, lng: address?.lng }}
            completion={{ logo: logo.url, cover: cover.url, description, foundedYear, lat: address?.lat, lng: address?.lng, phone: phone?.fullNumber || '', website, showOpeningHours, openingHours }}
            clubLinked={isClubLinked} editor={isEditor} busy={partialStatus === 'saving'} onSave={saveIdentity} onPhoto={savePhoto} onFocusLegacy={openCompletionSheet} verified={!!business?.is_verified} funnel={funnel} onInsights={() => navigate(`/business/${id}/insights`)} />
          <BusinessEditWhereContact address={address} country={countrySelection} phone={phone?.fullNumber || ''} email={email} website={website} busy={partialStatus === 'saving'} requested={contactRequest} onSave={saveContact} />

          <BusinessEditProfileLinks action={{ category, primary_action: primaryAction, booking_url: bookingUrl, website, phone: phone?.fullNumber, email, location: address?.label || business?.location, lat: address?.lat, lng: address?.lng }} street={address?.addressLine1} town={address?.city || business?.city || business?.location || ''} hours={openingHours} shown={showOpeningHours} hoursStored={hoursStored} amenities={amenities} social={social} busy={partialStatus === 'saving'} requested={profileRequest} onSave={saveProfileLink} />

          <div className="be4-status"><Button type="button" variant="ghost" className="ep-saved be2-saved" data-state={partialStatus} aria-live="polite" onClick={() => { if (partialStatus === 'error') void partialRetry.current?.(); }}>{partialStatus === 'saved' && <i aria-hidden="true" />}{partialStatus === 'saving' ? 'Saving…' : partialStatus === 'error' ? "Couldn't save. Try again." : 'All changes saved'}</Button></div>

        </div>
      </BusinessEditFrame>

    </>
  );
}

