import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ClaimFacadeService } from '@ng-journal/claim/data-access';
import { Claim, ClaimStatus, damageTypes } from '@ng-journal/claim/models';
import { of } from 'rxjs';
import { ListComponent } from './list.component';

function claim(id: string, status: ClaimStatus): Claim {
  return {
    id,
    claimNumber: `CN-${id}`,
    damageType: damageTypes[0],
    status,
    description: '',
    date: new Date('2024-01-01'),
    contract: { id: `c${id}`, policyNumber: `P-${id}` },
  };
}

const claims = [
  claim('1', ClaimStatus.Open),
  claim('2', ClaimStatus.Open),
  claim('3', ClaimStatus.InReview),
  claim('4', ClaimStatus.Approved),
];

describe('ListComponent', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        provideRouter([{ path: 'claim/list', component: ListComponent }]),
        {
          provide: ClaimFacadeService,
          useValue: { claims: signal(claims), loadClaims: () => of(claims) },
        },
      ],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
  };
  const el = () => harness.routeNativeElement as HTMLElement;
  const chip = (id: string) =>
    el().querySelector<HTMLButtonElement>(
      `[data-testid="claim-status-chip-${id}"]`
    );
  const chipCount = (id: string) =>
    chip(id)?.querySelector('.status-count')?.textContent?.trim();
  const rowClaimNumbers = () =>
    Array.from(el().querySelectorAll('tbody tr td:first-child')).map((td) =>
      td.textContent?.trim()
    );

  it('shows a count per status in the summary bar', async () => {
    await harness.navigateByUrl('/claim/list');
    expect(chipCount('all')).toBe('4');
    expect(chipCount('status-open')).toBe('2');
    expect(chipCount('status-in-review')).toBe('1');
    expect(chipCount('status-approved')).toBe('1');
    expect(chipCount('status-rejected')).toBe('0');
    expect(rowClaimNumbers()).toEqual(['CN-1', 'CN-2', 'CN-3', 'CN-4']);
  });

  it('filters the list from the status query param', async () => {
    await harness.navigateByUrl('/claim/list?status=Open');
    expect(rowClaimNumbers()).toEqual(['CN-1', 'CN-2']);
    expect(chip('status-open')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('ignores an unknown status query param', async () => {
    await harness.navigateByUrl('/claim/list?status=Bogus');
    expect(rowClaimNumbers()).toHaveLength(4);
    expect(chip('all')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('writes the selected status to the URL and toggles it off', async () => {
    await harness.navigateByUrl('/claim/list');

    chip('status-in-review')?.click();
    await settle();
    harness.detectChanges();
    expect(router.url).toBe('/claim/list?status=In%20Review');
    expect(rowClaimNumbers()).toEqual(['CN-3']);

    chip('status-in-review')?.click();
    await settle();
    harness.detectChanges();
    expect(router.url).toBe('/claim/list');
    expect(rowClaimNumbers()).toHaveLength(4);
  });

  it('renders claims with an unknown or missing status without breaking the table', async () => {
    const facade = TestBed.inject(ClaimFacadeService);
    (facade.claims as ReturnType<typeof signal<Claim[]>>).set([
      ...claims,
      { ...claim('5', ClaimStatus.Open), status: 'Archived' as ClaimStatus },
      {
        ...claim('6', ClaimStatus.Open),
        status: undefined as unknown as ClaimStatus,
      },
    ]);
    await harness.navigateByUrl('/claim/list');
    expect(rowClaimNumbers()).toHaveLength(6);
    expect(el().querySelectorAll('.status-badge.status-unknown')).toHaveLength(
      2
    );
    expect(chipCount('all')).toBe('6');
    expect(chipCount('status-open')).toBe('2');
  });
});
