import { ClaimStatus } from '@ng-journal/claim/models';
import {
  countClaimsByStatus,
  filterClaimsByStatus,
  parseClaimStatus,
} from './claim-status';

const claims = [
  { id: '1', status: ClaimStatus.Open },
  { id: '2', status: ClaimStatus.Open },
  { id: '3', status: ClaimStatus.InReview },
  { id: '4', status: ClaimStatus.Approved },
];

describe('countClaimsByStatus', () => {
  it('counts claims per status and reports zero for missing statuses', () => {
    expect(countClaimsByStatus(claims)).toEqual({
      [ClaimStatus.Open]: 2,
      [ClaimStatus.InReview]: 1,
      [ClaimStatus.Approved]: 1,
      [ClaimStatus.Rejected]: 0,
    });
  });

  it('returns all zeros for an empty list', () => {
    expect(Object.values(countClaimsByStatus([]))).toEqual([0, 0, 0, 0]);
  });
});

describe('filterClaimsByStatus', () => {
  it('returns only claims with the given status', () => {
    expect(
      filterClaimsByStatus(claims, ClaimStatus.Open).map((c) => c.id)
    ).toEqual(['1', '2']);
  });

  it('returns every claim when no status is selected', () => {
    const result = filterClaimsByStatus(claims, null);
    expect(result).toEqual(claims);
    expect(result).not.toBe(claims);
  });

  it('returns an empty list when no claim matches', () => {
    expect(filterClaimsByStatus(claims, ClaimStatus.Rejected)).toEqual([]);
  });
});

describe('parseClaimStatus', () => {
  it.each(Object.values(ClaimStatus))('accepts %s', (status) => {
    expect(parseClaimStatus(status)).toBe(status);
  });

  it.each([null, undefined, '', 'open', 'Closed'])(
    'returns null for %p',
    (value) => {
      expect(parseClaimStatus(value)).toBeNull();
    }
  );
});
