import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { OffersService } from '../../../core/services/offers';
import { Offer } from '../../../core/models/offer';
import { ProductService } from '../../../core/services/products';
import { Product } from '../../../core/models/product';

@Component({
  selector: 'app-offers',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './offers.html',
  styleUrl: './offers.css'
})
export class Offers implements OnInit, OnDestroy {
  private offersService = inject(OffersService);
  private cdr = inject(ChangeDetectorRef);
  private subscription?: Subscription;
  private productsService = inject(ProductService);
  products: Product[] = [];
  private productsSubscription?: Subscription;

  offers: Offer[] = [];

  searchTerm = '';
  statusFilter = 'all';

  isLoading = true;
  isSaving = false;
  showModal = false;
  isEditing = false;

  selectedOfferId: string | null = null;

  form = this.getEmptyForm();

  private getEmptyForm() {
    return {
      productId: '',
      title: '',
      description: '',
      imageUrl: '',
      originalPrice: 0,
      discountPrice: 0,
      startDate: '',
      endDate: '',
      isActive: true
    };
  }

  ngOnInit() {
  this.loadOffers();
  this.loadProducts();
}

loadProducts() {
  this.productsSubscription = this.productsService.getAvailableProducts().subscribe({
    next: (products) => {
      this.products = products;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Products Loading Error:', error);
    }
  });
}

  ngOnDestroy() {
  this.subscription?.unsubscribe();
  this.productsSubscription?.unsubscribe();
}

  loadOffers(): void {
    this.isLoading = true;

    this.subscription = this.offersService.getAllOffers().subscribe({
      next: (offers) => {
        this.offers = offers;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading offers:', error);
        this.isLoading = false;
        alert('Failed to load offers.');
        this.cdr.markForCheck();
      }
    });
  }

  onProductSelected(productId: string) {
  const product = this.products.find(p => p.id === productId);

  if (!product) return;

  this.form = {
    ...this.form,
    productId: product.id,
    title: product.name,
    description: product.description,
    imageUrl: product.imageUrl,
    originalPrice: product.price
  };
}

  get filteredOffers(): Offer[] {
    return this.offers.filter((offer) => {
      const matchesSearch =
        offer.title.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && offer.isActive) ||
        (this.statusFilter === 'inactive' && !offer.isActive);

      return matchesSearch && matchesStatus;
    });
  }

  get activeOffersCount(): number {
    return this.offers.filter(offer => offer.isActive).length;
  }

  get inactiveOffersCount(): number {
    return this.offers.filter(offer => !offer.isActive).length;
  }

  openAddModal(): void {
    this.isEditing = false;
    this.selectedOfferId = null;
    this.form = this.getEmptyForm();
    this.showModal = true;
  }

  openEditModal(offer: Offer): void {
    this.isEditing = true;
    this.selectedOfferId = offer.id;

    this.form = {
      productId: offer.productId || '',
      title: offer.title,
      description: offer.description,
      imageUrl: offer.imageUrl,
      originalPrice: offer.originalPrice,
      discountPrice: offer.discountPrice,
      startDate: offer.startDate,
      endDate: offer.endDate,
      isActive: offer.isActive
    };

    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedOfferId = null;
  }

  async saveOffer(): Promise<void> {
    if (
      !this.form.title.trim() ||
      !this.form.description.trim() ||
      this.form.originalPrice <= 0 ||
      this.form.discountPrice <= 0 ||
      this.form.discountPrice >= this.form.originalPrice ||
      !this.form.startDate ||
      !this.form.endDate ||
      this.form.endDate < this.form.startDate
    ) {
      alert('Please check all fields and prices.');
      return;
    }

    this.isSaving = true;

    try {
      if (this.isEditing && this.selectedOfferId) {
        await this.offersService.updateOffer(this.selectedOfferId, this.form);
      } else {
        await this.offersService.addOffer(this.form);
      }

      this.closeModal();
    } catch (error) {
      console.error('Error saving offer:', error);
      alert('Failed to save offer.');
    } finally {
      this.isSaving = false;
      this.cdr.markForCheck();
    }
  }

  async toggleStatus(offer: Offer): Promise<void> {
    try {
      await this.offersService.updateOffer(offer.id, {
        isActive: !offer.isActive
      });
    } catch (error) {
      console.error('Error updating offer status:', error);
      alert('Failed to update offer status.');
    }
  }

  async deleteOffer(offer: Offer): Promise<void> {
    const confirmed = confirm(`Are you sure you want to delete "${offer.title}"?`);

    if (!confirmed) return;

    try {
      await this.offersService.deleteOffer(offer.id);
    } catch (error) {
      console.error('Error deleting offer:', error);
      alert('Failed to delete offer.');
    }
  }

  getDiscountPercentage(offer: Offer): number {
    if (offer.originalPrice <= 0) return 0;

    return Math.round(
      ((offer.originalPrice - offer.discountPrice) / offer.originalPrice) * 100
    );
  }
}
