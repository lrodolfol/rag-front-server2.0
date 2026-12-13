import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { BRAND_NAME, OWNER_COMPANY } from '../../../core/branding/brand';

@Component({
  selector: 'app-site-footer',
  imports: [MatDivider],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  protected readonly currentYear = new Date().getFullYear();
  protected readonly brandName = BRAND_NAME;
  protected readonly ownerCompany = OWNER_COMPANY;
}
