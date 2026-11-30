import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClaimFacadeService } from '@ng-journal/claim/data-access';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { primeNgModules } from '@ng-journal/shared/utils';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { HeaderComponent } from '@ng-journal/shared/ui';
import { ClaimStatus, claimStatuses } from '@ng-journal/claim/models';
import {
  countClaimsByStatus,
  filterClaimsByStatus,
  parseClaimStatus,
} from '@ng-journal/claim/utils';
import { finalize, map } from 'rxjs';

@Component({
  selector: 'ng-journal-list',
  standalone: true,
  imports: [CommonModule, HeaderComponent, RouterLink, ...primeNgModules],
  template: ` <ng-journal-header title="Claims" />
    <div
      class="flex flex-row flex-wrap gap-2 my-3"
      role="group"
      aria-label="Filter claims by status"
      data-testid="claim-status-summary"
    >
      <button
        type="button"
        class="status-chip status-all"
        [class.active]="selectedStatus() === null"
        [attr.aria-pressed]="selectedStatus() === null"
        data-testid="claim-status-chip-all"
        (click)="selectStatus(null)"
      >
        <span>All</span>
        <span class="status-count">{{ claims().length }}</span>
      </button>
      <button
        *ngFor="let status of statuses"
        type="button"
        class="status-chip"
        [ngClass]="statusClass(status)"
        [class.active]="selectedStatus() === status"
        [attr.aria-pressed]="selectedStatus() === status"
        [attr.data-testid]="'claim-status-chip-' + statusClass(status)"
        (click)="selectStatus(status)"
      >
        <span>{{ status }}</span>
        <span class="status-count">{{ statusCounts()[status] }}</span>
      </button>
    </div>
    <p-table [value]="filteredClaims()" [rowHover]="true">
      <ng-template pTemplate="header">
        <tr>
          <th>Claim number</th>
          <th>Status</th>
          <th>Damage Type</th>
          <th>Date</th>
          <th>Policynumber</th>
          <th>Customer</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-claim>
        <tr [routerLink]="['/', 'claim', claim.id, 'details']">
          <td>{{ claim.claimNumber }}</td>
          <td>
            <span class="status-badge" [ngClass]="statusClass(claim.status)">
              {{ claim.status }}
            </span>
          </td>
          <td>{{ claim.damageType }}</td>
          <td>{{ claim.date | date }}</td>
          <td>{{ claim.contract.policyNumber }}</td>
          <td>
            <ng-container *ngIf="claim.contract.customer; else noCustomer">
              {{ claim.contract.customer.name }}
            </ng-container>
            <ng-template #noCustomer> - </ng-template>
          </td>
        </tr>
      </ng-template>
      <ng-template pTemplate="emptymessage">
        <tr>
          <td colspan="6">
            {{ loading() ? 'Loading claims…' : 'No claims found.' }}
          </td>
        </tr>
      </ng-template>
    </p-table>`,
  styles: [
    `
      .status-chip {
        --status-color: #475569;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.4rem 0.9rem;
        border: 1px solid var(--status-color);
        border-radius: 999px;
        background: #fff;
        color: var(--status-color);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      }
      .status-chip.active {
        background: var(--status-color);
        color: #fff;
      }
      .status-count {
        min-width: 1.5rem;
        padding: 0 0.4rem;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.08);
        text-align: center;
      }
      .status-badge {
        display: inline-block;
        padding: 0.15rem 0.6rem;
        border-radius: 999px;
        color: #fff;
        background: var(--status-color);
        font-size: 0.85rem;
        font-weight: 600;
        white-space: nowrap;
      }
      .status-unknown {
        --status-color: #475569;
      }
      .status-open {
        --status-color: #2563eb;
      }
      .status-in-review {
        --status-color: #b45309;
      }
      .status-approved {
        --status-color: #15803d;
      }
      .status-rejected {
        --status-color: #dc2626;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListComponent implements OnInit {
  readonly #claimFacade = inject(ClaimFacadeService);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly statuses = claimStatuses;
  readonly claims = this.#claimFacade.claims;
  readonly selectedStatus = toSignal(
    this.#route.queryParamMap.pipe(
      map((params) => parseClaimStatus(params.get('status')))
    ),
    { initialValue: null }
  );
  readonly statusCounts = computed(() => countClaimsByStatus(this.claims()));
  readonly filteredClaims = computed(() =>
    filterClaimsByStatus(this.claims(), this.selectedStatus())
  );
  readonly loading = signal(true);
  readonly #loadClaims$ = this.#claimFacade.loadClaims().pipe(
    finalize(() => this.loading.set(false)),
    takeUntilDestroyed()
  );

  ngOnInit(): void {
    this.#loadClaims$.subscribe();
  }

  selectStatus(status: ClaimStatus | null) {
    const next = status === this.selectedStatus() ? null : status;
    this.#router.navigate([], {
      relativeTo: this.#route,
      queryParams: { status: next },
      queryParamsHandling: 'merge',
    });
  }

  statusClass(status: string | null | undefined) {
    const known = parseClaimStatus(status);
    return known
      ? `status-${known.toLowerCase().replace(/\s+/g, '-')}`
      : 'status-unknown';
  }
}
