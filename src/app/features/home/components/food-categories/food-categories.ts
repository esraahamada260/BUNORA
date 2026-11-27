import { Component, Input, OnChanges, SimpleChanges, inject, ChangeDetectorRef } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CategoryService } from '../../../../core/services/categories';
import { ProductService } from '../../../../core/services/products';
import { Category } from '../../../../core/models/category';
import { Product } from '../../../../core/models/product';
import { HomepageSettings } from '../../../../core/models/homepage-settings';
import { RouterLink } from '@angular/router';

interface CategoryView {
id: string;
name: string;
description: string;
image: string;
itemCount: string;
}

@Component({
selector: 'app-food-categories',
standalone: true,
imports: [RouterLink],
templateUrl: './food-categories.html',
styleUrl: './food-categories.css'
})
export class FoodCategories implements OnChanges {
@Input() settings?: HomepageSettings['categories'];

  private categoryService = inject(CategoryService);
private productService = inject(ProductService);
private cdr = inject(ChangeDetectorRef);

  categories: CategoryView[] = [];

  ngOnChanges(changes: SimpleChanges): void {
if (changes['settings'] && this.settings) {
this.loadCategories();
}
}

  async loadCategories(): Promise<void> {
try {
const [categories, products] = await Promise.all([
firstValueFrom(this.categoryService.getActiveCategories()),
firstValueFrom(this.productService.getAvailableProducts())
]);
  const visibleIds = this.settings?.visibleCategoryIds ?? [];


  const visibleCategories = categories.filter((category: Category) =>
    visibleIds.includes(category.id.trim())
  );

  this.categories = visibleCategories.map((category: Category) => {
    const count = products.filter(
      (product: Product) =>
        product.categoryId.trim() === category.id.trim()
    ).length;

    return {
      id: category.id.trim(),
      name: category.name,
      description: 'Discover our delicious ' + category.name,
      image: category.imageUrl || this.getCategoryImage(category.name),
      itemCount: `${count} Items`
    };
  });

} catch (error) {
  console.error('Categories loading error:', error);
} finally {
  this.cdr.markForCheck();
}


  }

  private getCategoryImage(name: string): string {
const category = name.toLowerCase();
if (category.includes('burger')) {
  return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700';
}

if (category.includes('pizza')) {
  return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700';
}

if (category.includes('chicken') || category.includes('crispy')) {
  return 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=700';
}

if (category.includes('pasta')) {
  return 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700';
}

if (category.includes('crepe')) {
  return 'https://images.unsplash.com/photo-1519676867240-f03562e64548?w=700';
}

return 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=700';


  }
}
