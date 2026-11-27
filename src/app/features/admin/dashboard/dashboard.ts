import { Component, inject, signal } from '@angular/core';
import { ProductService } from '../../../core/services/products';
import { CategoryService } from '../../../core/services/categories';
import { RouterLink } from '@angular/router';
import { OffersService } from '../../../core/services/offers';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private offersService = inject(OffersService);


  totalProducts = signal<number | null>(null);
  totalCategories = signal<number | null>(null);
  availableProducts = signal<number | null>(null);
  activeOffers = signal<number | null>(null);

  constructor() {
    this.loadStatistics();
  }

  private loadStatistics(): void {
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.totalProducts.set(products.length);

        this.availableProducts.set(
          products.filter(product => product.isAvailable).length
        );
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });

    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.totalCategories.set(categories.length);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });

    this.offersService.getActiveOffers().subscribe({
  next: (offers) => {
    this.activeOffers.set(offers.length);
  },
  error: (error) => {
    console.error('Error loading active offers:', error);
  }
});
  }


}
