import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

import { CategoryService } from '../../core/services/categories';
import { ProductService } from '../../core/services/products';

import { Category } from '../../core/models/category';
import { Product } from '../../core/models/product';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit {
  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);

  private route = inject(ActivatedRoute);
  private pendingFragment: string | null = null;

  categories: Category[] = [];
  products: Product[] = [];
  selectedCategoryId = signal<string | null>(null);
  selectedProduct = signal<Product | null>(null);

  isLoading = signal(true);

  scrollToCategory(): void {
    if (!this.pendingFragment) return;

    const element = document.getElementById(this.pendingFragment);

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      this.pendingFragment = null;
    }
  }

  ngOnInit(): void {
    this.route.fragment.subscribe((fragment) => {
      this.pendingFragment = fragment;
      this.applyCategoryFragment();
    });

    this.loadCategories();
    this.loadProducts();
  }

  selectCategory(categoryId: string | null): void {
    this.selectedCategoryId.set(categoryId);
  }

  loadCategories(): void {
    this.categoryService.getActiveCategories().subscribe({
      next: (categories) => {
        this.categories = categories.map((category) => ({
          ...category,
          id: category.id.trim(),
        }));

        console.log('Categories loaded:', this.categories);

        this.applyCategoryFragment();
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      },
    });
  }

  loadProducts(): void {
    this.productService.getAvailableProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading.set(false);
        console.log('Loading state after update:', this.isLoading);

        console.log('Products loaded:', products);
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.isLoading.set(false);
      },
    });
  }

  getProductsByCategory(categoryId: string): Product[] {
    return this.products.filter((product) => product.categoryId === categoryId);
  }

  openProduct(product: Product): void {
    this.selectedProduct.set(product);
  }

  closeProduct(): void {
    this.selectedProduct.set(null);
  }

  applyCategoryFragment(): void {
    if (!this.pendingFragment || this.categories.length === 0) {
      return;
    }

    const categoryId = this.pendingFragment.replace('category-', '').trim();

    const category = this.categories.find((item) => item.id === categoryId);

    if (!category) {
      console.error('Category not found:', categoryId);
      return;
    }

    this.selectedCategoryId.set(category.id);

    this.pendingFragment = null;

    setTimeout(() => {
      const element = document.getElementById('category-' + category.id);

      element?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 300);
  }
}
