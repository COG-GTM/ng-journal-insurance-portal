import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { FeatureFlag } from '@ng-journal/shared/utils-feature-flags';
import { FeatureFlagsFacadeService } from './facades/feature-flags-facade.service';

export function featureFlagGuard(featureFlag: FeatureFlag): CanMatchFn {
  return async () => {
    const featureFlagsFacade = inject(FeatureFlagsFacadeService);
    // Initial navigation can run before the APP_INITIALIZER has loaded the flags.
    await featureFlagsFacade.loadFeatureFlags().catch(() => null);
    return featureFlagsFacade.featureFlagEnabled(featureFlag);
  };
}
