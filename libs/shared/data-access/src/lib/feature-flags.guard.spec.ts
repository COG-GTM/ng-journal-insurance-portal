import { TestBed } from '@angular/core/testing';
import { Route, UrlSegment } from '@angular/router';
import { FeatureFlags } from '@ng-journal/shared/utils-feature-flags';
import { Subject } from 'rxjs';
import { FeatureFlagsDataService } from './data-services/feature-flags-data.service';
import { featureFlagGuard } from './feature-flags.guard';

describe('featureFlagGuard', () => {
  let manifest$: Subject<FeatureFlags>;
  let requests: number;

  beforeEach(() => {
    manifest$ = new Subject<FeatureFlags>();
    requests = 0;
    TestBed.configureTestingModule({
      providers: [
        {
          provide: FeatureFlagsDataService,
          useValue: {
            getFeatureFlags: () => {
              requests++;
              return manifest$;
            },
          },
        },
      ],
    });
  });

  const runGuard = () =>
    TestBed.runInInjectionContext(() =>
      featureFlagGuard('claim-list')({} as Route, [] as UrlSegment[])
    ) as Promise<boolean>;

  it('waits for the feature flags to load before deciding', async () => {
    const result = runGuard();
    manifest$.next({ 'claim-list': true } as FeatureFlags);
    manifest$.complete();
    await expect(result).resolves.toBe(true);
    expect(requests).toBe(1);
  });

  it('denies the route when the flag is off', async () => {
    const result = runGuard();
    manifest$.next({ 'claim-list': false } as FeatureFlags);
    manifest$.complete();
    await expect(result).resolves.toBe(false);
  });

  it('denies the route when the manifest fails to load', async () => {
    const result = runGuard();
    manifest$.error(new Error('offline'));
    await expect(result).resolves.toBe(false);
  });
});
