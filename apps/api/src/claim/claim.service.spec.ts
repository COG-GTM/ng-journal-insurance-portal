import { firstValueFrom } from 'rxjs';
import { Claim, ClaimStatus, DamageType } from './claim.interface';
import { ClaimService } from './claim.service';

describe('ClaimService', () => {
  let service: ClaimService;

  beforeEach(() => {
    service = new ClaimService();
  });

  it('seeds every mock claim with a valid status', async () => {
    const claims = await firstValueFrom(service.getAll());
    expect(claims.length).toBeGreaterThan(0);
    const statuses = Object.values(ClaimStatus);
    claims.forEach((claim) => expect(statuses).toContain(claim.status));
  });

  it('defaults new claims without a status to Open', async () => {
    const claim = {
      id: 'new',
      claimNumber: '123',
      damageType: DamageType.Fire,
      contract: 'c1',
      description: 'test',
      date: new Date(),
    } as Claim;

    expect(service.add(claim).status).toBe(ClaimStatus.Open);
    expect((await firstValueFrom(service.get('new')))?.status).toBe(
      ClaimStatus.Open
    );
  });

  it('keeps the status provided for a new claim', () => {
    const claim = {
      id: 'new',
      status: ClaimStatus.Rejected,
    } as Claim;
    expect(service.add(claim).status).toBe(ClaimStatus.Rejected);
  });
});
