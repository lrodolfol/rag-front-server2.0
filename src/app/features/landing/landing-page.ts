import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NavigationItem } from '../../core/layout/navigation-item';
import { SiteHeader } from '../../core/layout/site-header/site-header';
import { ClosingCallSection } from './closing-call-section/closing-call-section';
import { HeroSection } from './hero-section/hero-section';
import { HowItWorksSection } from './how-it-works-section/how-it-works-section';
import { LANDING_NAVIGATION_ITEMS } from './landing-content';
import { PricingSection } from './pricing-section/pricing-section';
import { SiteFooter } from './site-footer/site-footer';

@Component({
  selector: 'app-landing-page',
  imports: [
    SiteHeader,
    HeroSection,
    HowItWorksSection,
    PricingSection,
    ClosingCallSection,
    SiteFooter,
  ],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingPage {
  protected readonly navigationItems: readonly NavigationItem[] = LANDING_NAVIGATION_ITEMS;
}
