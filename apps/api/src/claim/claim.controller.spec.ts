import { firstValueFrom } from 'rxjs';
import { ClaimController } from './claim.controller';
import { Claim, ClaimStatus, DamageType } from './claim.interface';
import { ClaimService } from './claim.service';

describe('ClaimController', () => {
  it('always creates new claims as Open, ignoring a caller-supplied status', async () => {
    const service = new ClaimService();
    const controller = new ClaimController(service);
    const claim: Claim = {
      id: 'new',
      claimNumber: '123',
      damageType: DamageType.Fire,
      contract: 'c1',
      description: 'test',
      date: new Date(),
      status: ClaimStatus.Approved,
    };

    expect(controller.createClaim(claim).status).toBe(ClaimStatus.Open);
    expect((await firstValueFrom(service.get('new')))?.status).toBe(
      ClaimStatus.Open
    );
  });
});
