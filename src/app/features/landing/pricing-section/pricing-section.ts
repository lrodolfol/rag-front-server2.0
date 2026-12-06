import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCard } from '@angular/material/card';
import { ESSENTIAL_PLAN, FREE_OFFER_LABEL } from '../landing-content';
import { PlanCard } from './plan-card/plan-card';

@Component({
  selector: 'app-pricing-section',
  imports: [PlanCard, MatCard],
  templateUrl: './pricing-section.html',
  styleUrl: './pricing-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingSection {
  protected readonly plan = ESSENTIAL_PLAN;
  protected readonly freeOfferLabel = FREE_OFFER_LABEL;
}
