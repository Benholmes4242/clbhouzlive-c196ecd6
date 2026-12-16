/**
 * The published version of each document the consent screen links, read fresh
 * every time the screen opens: the version ids go back to the server with the
 * connect request, which checks them again and records them. Never cached
 * across visits, and never read from the documents table directly, because the
 * version history is server-only.
 */
import { useQuery } from '@tanstack/react-query';
import { fetchConsentDocuments, type ConsentDocument } from '@/lib/whs/api';

export function useConsentDocuments() {
  return useQuery<ConsentDocument[]>({
    queryKey: ['whs-consent-documents'],
    queryFn: fetchConsentDocuments,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
