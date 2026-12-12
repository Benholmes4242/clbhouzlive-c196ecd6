import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { invalidateHandicapPrivacyCaches } from '@/utils/invalidateHandicapPrivacyCaches';

export type VisibilityLevel = 'public' | 'friends' | 'private';

function coerceLevel(v: unknown, fallback: VisibilityLevel = 'public'): VisibilityLevel {
  return v === 'public' || v === 'friends' || v === 'private' ? v : fallback;
}

export function usePrivacySettings(
  userId: string | undefined,
  initialIsPublic: boolean,
  initialHandicapVisibility: VisibilityLevel = 'public',
  initialLeaderboardVisibility: VisibilityLevel = 'public',
  initialAutoPostRounds: boolean = true,
  initialTop100Visibility: VisibilityLevel = 'public',
) {
  const queryClient = useQueryClient();

  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [handicapVisibility, setHandicapVisibility] = useState<VisibilityLevel>(initialHandicapVisibility);
  const [leaderboardVisibility, setLeaderboardVisibility] = useState<VisibilityLevel>(initialLeaderboardVisibility);
  const [top100Visibility, setTop100Visibility] = useState<VisibilityLevel>(initialTop100Visibility);
  const [isUpdatingTop100Visibility, setIsUpdatingTop100Visibility] = useState(false);
  const [autoPostRounds, setAutoPostRounds] = useState(initialAutoPostRounds);
  const [isUpdatingAutoPostRounds, setIsUpdatingAutoPostRounds] = useState(false);
  const [isUpdatingPrivacy, setIsUpdatingPrivacy] = useState(false);
  const [isUpdatingHandicapVisibility, setIsUpdatingHandicapVisibility] = useState(false);
  const [isUpdatingLeaderboardVisibility, setIsUpdatingLeaderboardVisibility] = useState(false);

  useEffect(() => { setIsPublic(initialIsPublic); }, [initialIsPublic]);
  useEffect(() => { setHandicapVisibility(initialHandicapVisibility); }, [initialHandicapVisibility]);
  useEffect(() => { setLeaderboardVisibility(initialLeaderboardVisibility); }, [initialLeaderboardVisibility]);
  useEffect(() => { setTop100Visibility(initialTop100Visibility); }, [initialTop100Visibility]);
  useEffect(() => { setAutoPostRounds(initialAutoPostRounds); }, [initialAutoPostRounds]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['profile'] });
    queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    queryClient.invalidateQueries({ queryKey: ['liveClubhouseBase'] });
    queryClient.invalidateQueries({ queryKey: ['lowest-handicap-leaderboard'] });
    queryClient.invalidateQueries({ queryKey: ['handicap-improvement-leaderboard'] });
    queryClient.invalidateQueries({ queryKey: ['season-improvement-leaderboard'] });
    queryClient.invalidateQueries({ queryKey: ['exploration-leaderboard'] });
    queryClient.invalidateQueries({ queryKey: ['countries-leaderboard'] });
  };

  const togglePublic = async (value: boolean) => {
    if (!userId) return false;
    setIsUpdatingPrivacy(true);
    const prev = isPublic;
    setIsPublic(value);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ is_public: value })
        .eq('id', userId)
        .select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('no rows updated');
      invalidate();
      return true;
    } catch (e) {
      console.error('[privacy] save failed', e);
      setIsPublic(prev);
      toast.error('Could not update privacy setting.');
      return false;
    } finally {
      setIsUpdatingPrivacy(false);
    }
  };

  const setHandicapVisibilityLevel = async (value: VisibilityLevel) => {
    if (!userId) return false;
    const next = coerceLevel(value);
    setIsUpdatingHandicapVisibility(true);
    const prev = handicapVisibility;
    setHandicapVisibility(next);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ handicap_visibility: next } as any)
        .eq('id', userId)
        .select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('no rows updated');
      invalidate();
      invalidateHandicapPrivacyCaches(queryClient);
      return true;
    } catch (e) {
      console.error('[privacy] save failed', e);
      setHandicapVisibility(prev);
      toast.error('Could not update handicap visibility.');
      return false;
    } finally {
      setIsUpdatingHandicapVisibility(false);
    }
  };

  const setLeaderboardVisibilityLevel = async (value: VisibilityLevel) => {
    if (!userId) return false;
    const next = coerceLevel(value);
    setIsUpdatingLeaderboardVisibility(true);
    const prev = leaderboardVisibility;
    setLeaderboardVisibility(next);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ leaderboard_visibility: next } as any)
        .eq('id', userId)
        .select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('no rows updated');
      invalidate();
      return true;
    } catch (e) {
      console.error('[privacy] save failed', e);
      setLeaderboardVisibility(prev);
      toast.error('Could not update leaderboard visibility.');
      return false;
    } finally {
      setIsUpdatingLeaderboardVisibility(false);
    }
  };

  const setTop100VisibilityLevel = async (value: VisibilityLevel) => {
    if (!userId) return false;
    const next = coerceLevel(value);
    setIsUpdatingTop100Visibility(true);
    const prev = top100Visibility;
    setTop100Visibility(next);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ top100_visibility: next } as any)
        .eq('id', userId)
        .select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('no rows updated');
      invalidate();
      return true;
    } catch (e) {
      console.error('[privacy] save failed', e);
      setTop100Visibility(prev);
      toast.error('Could not update course visibility.');
      return false;
    } finally {
      setIsUpdatingTop100Visibility(false);
    }
  };

  const toggleAutoPostRounds = async (value: boolean) => {
    if (!userId) return false;
    setIsUpdatingAutoPostRounds(true);
    const prev = autoPostRounds;
    setAutoPostRounds(value);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ auto_post_rounds: value })
        .eq('id', userId)
        .select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('no rows updated');
      invalidate();
      return true;
    } catch (e) {
      console.error('[privacy] save failed', e);
      setAutoPostRounds(prev);
      toast.error('Could not update round posting setting.');
      return false;
    } finally {
      setIsUpdatingAutoPostRounds(false);
    }
  };

  return {
    isPublic,
    autoPostRounds,
    isUpdatingAutoPostRounds,
    toggleAutoPostRounds,
    handicapVisibility,
    leaderboardVisibility,
    isUpdatingPrivacy,
    isUpdatingHandicapVisibility,
    isUpdatingLeaderboardVisibility,
    togglePublic,
    setHandicapVisibilityLevel,
    setLeaderboardVisibilityLevel,
    top100Visibility,
    isUpdatingTop100Visibility,
    setTop100VisibilityLevel,
  };
}
