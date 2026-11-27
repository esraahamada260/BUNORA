import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { CategoryService } from '../../../core/services/categories';
import { Category } from '../../../core/models/category';

import { HomepageService } from '../../../core/services/homepage';
import { ProductService } from '../../../core/services/products';
import { HomepageSettings } from '../../../core/models/homepage-settings';
import { Product } from '../../../core/models/product';

import { CloudinaryService } from '../../../core/services/cloudinary';

@Component({
  selector: 'app-homepage',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './homepage.html',
  styleUrl: './homepage.css'
})
export class Homepage implements OnInit {

  private homepageService = inject(HomepageService);
  private productService = inject(ProductService);
  private cdr = inject(ChangeDetectorRef);
  private categoryService = inject(CategoryService);

  private cloudinaryService = inject(CloudinaryService);

  isUploadingImage = false;
  imageUploadMessage = '';

  availableCategories: Category[] = [];

  settings!: HomepageSettings;
  products: Product[] = [];

  isLoading = true;
  isSaving = false;

  successMessage = '';
  errorMessage = '';

  activeTab = 'hero';

  ngOnInit(): void {
    this.loadData();
  }



  get defaultSettings(): HomepageSettings {
    return {
      hero: {
        badge: 'FRESHLY MADE. ALWAYS DELICIOUS.',
        title: 'BITE INTO',
        highlight: 'HAPPINESS.',
        description: 'Life is too short for boring food. Discover bold flavors, juicy burgers and unforgettable bites made fresh just for you.',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000',
        primaryButtonText: 'Explore Menu',
        secondaryButtonText: 'Discover Our Story'
      },

      marquee: {
        isVisible: true,
        items: ['FRESH FOOD', 'BOLD FLAVORS', 'BIG CRAVINGS', 'MADE WITH LOVE']
      },

      categories: {
        isVisible: true,
        eyebrow: 'EXPLORE OUR MENU',
        title: 'What Are You',
        highlight: 'Craving?',
        description: 'From juicy burgers to crispy sides, find your next favorite bite.',
        visibleCategoryIds: [],
      },

      about: {
        isVisible: true,
        eyebrow: 'WHO WE ARE',
        title: 'NOT JUST FOOD.',
        highlight: "IT'S AN EXPERIENCE.",
        description: 'At BUNORA, we believe every bite should be an adventure. Fresh ingredients, bold flavors and a passion for creating food worth craving.',
        buttonText: 'Discover Our Menu'
      },

      featured: {
        isVisible: true,
        eyebrow: 'OUR FAVORITES',
        title: 'MADE TO',
        highlight: 'CRAVE.',
        buttonText: 'View Full Menu',
        productIds: []
      },

      whyChoose: {
        isVisible: true,
        eyebrow: 'THE BUNORA EXPERIENCE',
        title: 'Not Just Food.',
        highlight: "It's An Experience.",
        description: 'We believe great food brings people together. That is why every detail matters.',
        imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1000',
        features: [
          {
            icon: '✦',
            title: 'Fresh Ingredients',
            description: 'Only fresh, high-quality ingredients make it to your plate.'
          },
          {
            icon: '♨',
            title: 'Made With Passion',
            description: 'Every bite is prepared with care, flavor and creativity.'
          },
          {
            icon: '⚡',
            title: 'Fast Delivery',
            description: 'Hot, delicious food delivered straight to your door.'
          },
          {
            icon: '♥',
            title: 'Made For You',
            description: 'Big portions, bold flavors and unforgettable moments.'
          }
        ]
      },

      specialOffer: {
        isVisible: true,
      },

      reviews: {
        isVisible: true
      },

      cta: {
        isVisible: true,
        eyebrow: 'YOUR NEXT FAVORITE MEAL IS HERE',
        title: "HUNGRY? LET'S FIX THAT.",
        buttonText: 'Order Your Favorites'
      }
    };
  }

async loadData(): Promise<void> {
  this.isLoading = true;

  try {
    const [savedSettings, products, categories] = await Promise.all([
      this.homepageService.getSettings(),
      firstValueFrom(this.productService.getAllProducts()),
      firstValueFrom(this.categoryService.getAllCategories())
    ]);

    this.settings = savedSettings
      ? {
          ...this.defaultSettings,
          ...savedSettings,
          categories: {
            ...this.defaultSettings.categories,
            ...savedSettings.categories
          }
        }
      : this.defaultSettings;

    this.products = products;

    this.availableCategories = categories;

    // First time: show all active categories by default
    if (!this.settings.categories.visibleCategoryIds) {
      this.settings.categories.visibleCategoryIds =
        categories
          .filter(category => category.isActive)
          .map(category => category.id.trim());
    }

  } catch (error) {
    console.error('Homepage loading error:', error);
    this.errorMessage = 'Failed to load homepage settings.';
    this.settings = this.defaultSettings;

  } finally {
    this.isLoading = false;
    this.cdr.markForCheck();
  }
}


toggleCategory(categoryId: string): void {
  const selected = this.settings.categories.visibleCategoryIds;
  const id = categoryId.trim();

  this.settings.categories.visibleCategoryIds = selected.includes(id)
    ? selected.filter(item => item !== id)
    : [...selected, id];
}

  selectTab(tab: string): void {
    this.activeTab = tab;
  }

  toggleProduct(productId: string): void {
    const selected = this.settings.featured.productIds;

    this.settings.featured.productIds = selected.includes(productId)
      ? selected.filter(id => id !== productId)
      : [...selected, productId];
  }

  async saveSettings(): Promise<void> {
    this.isSaving = true;
    this.successMessage = '';
    this.errorMessage = '';

    try {
      await this.homepageService.saveSettings(this.settings);
      this.successMessage = 'Homepage settings saved successfully!';
    } catch (error) {
      console.error('Homepage save error:', error);
      this.errorMessage = 'Failed to save homepage settings.';
    } finally {
      this.isSaving = false;
      this.cdr.markForCheck();
    }
  }

  resetSettings(): void {
    if (!confirm('Reset all homepage settings to default values?')) {
      return;
    }

    this.settings = this.defaultSettings;
    this.successMessage = '';
    this.errorMessage = '';
    this.cdr.markForCheck();
  }
  async onImageSelected(
event: Event,
section: 'hero' | 'whyChoose'
): Promise<void> {
const input = event.target as HTMLInputElement;
const file = input.files?.[0];

  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
this.errorMessage = 'Only JPG, PNG and WEBP images are allowed.';
input.value = '';
return;
}

  if (file.size > 5 * 1024 * 1024) {
this.errorMessage = 'Image size must not exceed 5 MB.';
input.value = '';
return;
}

  this.isUploadingImage = true;
this.imageUploadMessage = '';
this.errorMessage = '';

  try {
const response = await firstValueFrom(
this.cloudinaryService.uploadImage(file)
);
this.settings[section].imageUrl = response.secure_url;
this.imageUploadMessage = 'Image uploaded successfully!';


  } catch (error) {
console.error('Cloudinary upload error:', error);
this.errorMessage = 'Image upload failed. Please try again.';
} finally {
this.isUploadingImage = false;
this.cdr.markForCheck();
}
}
}
