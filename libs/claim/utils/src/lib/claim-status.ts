import { Claim, ClaimStatus, claimStatuses } from '@ng-journal/claim/models';

export type ClaimStatusCounts = Record<ClaimStatus, number>;

export function countClaimsByStatus(
  claims: readonly Pick<Claim, 'status'>[]
): ClaimStatusCounts {
  const counts = Object.fromEntries(
    claimStatuses.map((status) => [status, 0])
  ) as ClaimStatusCounts;
  for (const { status } of claims) {
    if (status in counts) {
      counts[status]++;
    }
  }
  return counts;
}

export function filterClaimsByStatus<T extends Pick<Claim, 'status'>>(
  claims: readonly T[],
  status: ClaimStatus | null
): T[] {
  return status
    ? claims.filter((claim) => claim.status === status)
    : [...claims];
}

export function parseClaimStatus(
  value: string | null | undefined
): ClaimStatus | null {
  return claimStatuses.find((status) => status === value) ?? null;
}
