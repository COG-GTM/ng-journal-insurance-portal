import { ClaimStatusDto } from './claim-status.model';
import { DamageTypeDto } from './damage-type.model';

export interface ClaimDto {
  id: string;
  claimNumber: string;
  damageType: DamageTypeDto;
  status: ClaimStatusDto;
  contract: string;
  description: string;
  date: Date;
}
