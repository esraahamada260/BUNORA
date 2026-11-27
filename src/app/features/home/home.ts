import { Component, OnInit, ChangeDetectorRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FoodCategories } from './components/food-categories/food-categories';
import { WhyChoose } from './components/why-choose/why-choose';
import { SpecialOffer } from './components/special-offer/special-offer';
import { CustomerReviews } from './components/customer-reviews/customer-reviews';
import { HomepageService } from '../../core/services/homepage';
import { HomepageSettings } from '../../core/models/homepage-settings';
import { ProductService } from '../../core/services/products';
import { Product } from '../../core/models/product';
import { OffersService } from '../../core/services/offers';
import { Offer } from '../../core/models/offer';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FoodCategories, WhyChoose, SpecialOffer, CustomerReviews],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private homepageService = inject(HomepageService);
  private cdr = inject(ChangeDetectorRef);
  private productService = inject(ProductService);
  private offersService = inject(OffersService);

  featuredProducts: Product[] = [];
  activeOffers: Offer[] = [];

  homepageSettings: HomepageSettings | null = null;
  isLoadingSettings = true;

  async ngOnInit(): Promise<void> {
    this.loadHomepageSettings();
  }

  async loadHomepageSettings(): Promise<void> {
    try {
      this.homepageSettings = await this.homepageService.getSettings();

      const products = await firstValueFrom(this.productService.getAvailableProducts());

      const selectedIds = this.homepageSettings?.featured?.productIds ?? [];

      this.featuredProducts = selectedIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is Product => !!product);

      const offers = await firstValueFrom(this.offersService.getActiveOffers());

      const now = new Date();
      const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0'),
      ].join('-');

      this.activeOffers = offers
        .filter((offer) => offer.isActive && offer.startDate <= today && offer.endDate >= today)
        .slice(0, 3);
    } catch (error) {
      console.error('Homepage Settings Error:', error);
    } finally {
      this.isLoadingSettings = false;
      this.cdr.markForCheck();
    }
  }

  selectedProduct = signal<Product | null>(null);

  openProduct(product: Product): void {
    this.selectedProduct.set(product);
  }

  closeProduct(): void {
    this.selectedProduct.set(null);
  }
}
