import { ClaimStatusDto } from './dtos/claim-status.model';

export type ClaimStatus = ClaimStatusDto;
export const ClaimStatus = ClaimStatusDto;

export const claimStatuses: readonly ClaimStatus[] =
  Object.values(ClaimStatusDto);
