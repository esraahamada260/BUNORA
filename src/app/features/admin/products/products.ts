import { Component, inject, OnInit, DestroyRef, ChangeDetectorRef } from '@angular/core';import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductService } from '../../../core/services/products';
import { CategoryService } from '../../../core/services/categories';
import { Product } from '../../../core/models/product';
import { Category } from '../../../core/models/category';
import { firstValueFrom } from 'rxjs';
import { CloudinaryService } from '../../../core/services/cloudinary';

@Component({
selector: 'app-products',
imports: [FormsModule],
templateUrl: './products.html',
styleUrl: './products.css'
})
export class Products implements OnInit {
private productService = inject(ProductService);
private categoryService = inject(CategoryService);
private destroyRef = inject(DestroyRef);
private cdr = inject(ChangeDetectorRef);

private cloudinaryService = inject(CloudinaryService);

isUploadingImage = false;
imageUploadMessage = '';

  products: Product[] = [];
categories: Category[] = [];

  searchTerm = '';
  selectedCategory = 'all';
  selectedStatus = 'all';

  isModalOpen = false;
  isEditing = false;
  isSaving = false;

  editingId = '';

  message = '';
  errorMessage = '';

  form = this.getEmptyForm();

  ngOnInit(): void {
this.loadProducts();
this.loadCategories();
}

  getEmptyForm() {
return {
name: '',
description: '',
price: 0,
imageUrl: '',
categoryId: '',
categoryName: '',
isAvailable: true
};
}

async onImageSelected(event: Event): Promise<void> {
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
this.clearMessages();

  try {
const response = await firstValueFrom(
this.cloudinaryService.uploadImage(file)
);
this.form.imageUrl = response.secure_url;
this.imageUploadMessage = 'Image uploaded successfully!';


  } catch (error) {
console.error('Cloudinary upload error:', error);
this.errorMessage = 'Image upload failed. Please try again.';
} finally {
this.isUploadingImage = false;
this.cdr.markForCheck();
}
}

  loadProducts(): void {
this.productService.getAllProducts()
.pipe(takeUntilDestroyed(this.destroyRef))
.subscribe({
next: products => {
  this.products = products;
  this.cdr.markForCheck();
},
error: () => {
  this.errorMessage = 'Unable to load products.';
  this.cdr.markForCheck();
}
});
}

  loadCategories(): void {
this.categoryService.getAllCategories()
.pipe(takeUntilDestroyed(this.destroyRef))
.subscribe({
next: categories => {
  this.categories = categories;
  this.cdr.markForCheck();
},
error: () => {
  this.errorMessage = 'Unable to load categories.';
  this.cdr.markForCheck();
}
});
}

  get filteredProducts(): Product[] {
return this.products.filter(product => {
const matchesSearch =
product.name.toLowerCase().includes(this.searchTerm.toLowerCase());
  const matchesCategory =
    this.selectedCategory === 'all' ||
    product.categoryId === this.selectedCategory;

  const matchesStatus =
    this.selectedStatus === 'all' ||
    (this.selectedStatus === 'available' && product.isAvailable) ||
    (this.selectedStatus === 'unavailable' && !product.isAvailable);

  return matchesSearch && matchesCategory && matchesStatus;
});


  }

  openAddModal(): void {
this.imageUploadMessage = '';
this.isEditing = false;
this.editingId = '';
this.form = this.getEmptyForm();
this.isModalOpen = true;
this.clearMessages();
}

  openEditModal(product: Product): void {
    this.imageUploadMessage = '';
this.isEditing = true;
this.editingId = product.id;
this.form = {
  name: product.name,
  description: product.description,
  price: product.price,
  imageUrl: product.imageUrl,
  categoryId: product.categoryId,
  categoryName: product.categoryName,
  isAvailable: product.isAvailable
};

this.isModalOpen = true;
this.clearMessages();


  }

closeModal(): void {
if (!this.isSaving && !this.isUploadingImage) {
this.isModalOpen = false;
}
}

async saveProduct(): Promise<void> {
  const cleanedForm = {
    ...this.form,
    name: this.form.name.trim(),
    description: this.form.description.trim(),
    categoryId: this.form.categoryId.trim(),
    categoryName: this.form.categoryName.trim()
  };

  if (
    !cleanedForm.name ||
    !cleanedForm.description ||
    !cleanedForm.categoryId ||
    cleanedForm.price <= 0
  ) {
    this.errorMessage = 'Please complete all required fields.';
    return;
  }

  const category = this.categories.find(
    item => item.id.trim() === cleanedForm.categoryId
  );

  if (!category) {
    this.errorMessage = 'Please select a valid category.';
    return;
  }

  cleanedForm.categoryName = category.name.trim();

  this.isSaving = true;
  this.clearMessages();

  try {
    if (this.isEditing) {
      await this.productService.updateProduct(
        this.editingId,
        cleanedForm
      );

      this.message = 'Product updated successfully.';
    } else {
      await this.productService.addProduct(cleanedForm);
      this.message = 'Product added successfully.';
    }

    this.isModalOpen = false;
    this.form = this.getEmptyForm();

  } catch (error) {
    console.error(error);
    this.errorMessage = 'Something went wrong. Please try again.';
  } finally {
    this.isSaving = false;
    this.cdr.markForCheck();
  }
}

 async deleteProduct(product: Product): Promise<void> {
const confirmed = window.confirm(
`Are you sure you want to delete ${product.name} `
);

  if (!confirmed) return;

  try {
await this.productService.deleteProduct(product.id);
this.message = 'Product deleted successfully.';
this.clearError();
} catch (error) {
console.error(error);
this.errorMessage = 'Unable to delete this product.';
}
}

  async toggleAvailability(product: Product): Promise<void> {
try {
await this.productService.updateProduct(product.id, {
isAvailable: !product.isAvailable
});
  this.message = 'Product availability updated.';
  this.clearError();
} catch (error) {
  console.error(error);
  this.errorMessage = 'Unable to update product availability.';
}


  }

  clearMessages(): void {
this.message = '';
this.errorMessage = '';
}

  clearError(): void {
this.errorMessage = '';
}
}
