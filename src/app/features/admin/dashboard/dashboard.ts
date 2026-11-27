import { Component, inject, signal } from '@angular/core';
import { ProductService } from '../../../core/services/products';
import { CategoryService } from '../../../core/services/categories';
import { RouterLink } from '@angular/router';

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

  totalProducts = signal<number | null>(null);
  totalCategories = signal<number | null>(null);
  availableProducts = signal<number | null>(null);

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
  }
}
