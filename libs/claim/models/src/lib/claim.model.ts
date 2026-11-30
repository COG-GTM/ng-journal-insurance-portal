import { ClaimStatus } from './claim-status.model';
import { DamageType } from './damage-type.model';
import { ClaimDto } from './dtos/claim-dto.model';

export type Claim = Omit<ClaimDto, 'contract' | 'damageType' | 'status'> & {
  damageType: DamageType;
  status: ClaimStatus;
  contract: {
    id: string;
    policyNumber: string;
    customer?: {
      id: string;
      name: string;
    };
  };
};
