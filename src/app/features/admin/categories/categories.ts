import {
  Component,
  inject,
  OnInit,
  DestroyRef,
  ChangeDetectorRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';

import { CategoryService } from '../../../core/services/categories';
import { ProductService } from '../../../core/services/products';
import { Category } from '../../../core/models/category';
import { Product } from '../../../core/models/product';
import { CloudinaryService } from '../../../core/services/cloudinary';

@Component({
  selector: 'app-categories',
  imports: [FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {
  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);
  private cloudinaryService = inject(CloudinaryService);

  isUploadingImage = false;
  imageUploadMessage = '';

  categories: Category[] = [];

  searchTerm = '';
  selectedStatus = 'all';

  isModalOpen = false;
  isEditing = false;
  isSaving = false;

  editingId = '';

  message = '';
  errorMessage = '';

  form = this.getEmptyForm();

  ngOnInit(): void {
    this.loadCategories();
  }

getEmptyForm() {
return {
name: '',
slug: '',
sortOrder: 0,
isActive: true,
imageUrl: ''
};
}

  loadCategories(): void {
    this.categoryService.getAllCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: categories => {
          this.categories = categories.sort(
            (a, b) => a.sortOrder - b.sortOrder
          );
          this.cdr.markForCheck();
        },
        error: error => {
          console.error(error);
          this.errorMessage = 'Unable to load categories.';
          this.cdr.markForCheck();
        }
      });
  }

  get filteredCategories(): Category[] {
    return this.categories.filter(category => {
      const matchesSearch = category.name
        .toLowerCase()
        .includes(this.searchTerm.toLowerCase());

      const matchesStatus =
        this.selectedStatus === 'all' ||
        (this.selectedStatus === 'active' && category.isActive) ||
        (this.selectedStatus === 'inactive' && !category.isActive);

      return matchesSearch && matchesStatus;
    });
  }

  get activeCount(): number {
    return this.categories.filter(category => category.isActive).length;
  }

  get inactiveCount(): number {
    return this.categories.filter(category => !category.isActive).length;
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = '';
    this.form = this.getEmptyForm();
    this.isModalOpen = true;
    this.clearMessages();
    this.imageUploadMessage = '';
  }

  openEditModal(category: Category): void {
    this.isEditing = true;
    this.editingId = category.id;

    this.form = {
      imageUrl: category.imageUrl || '',
      name: category.name,
      slug: category.slug,
      sortOrder: category.sortOrder,
      isActive: category.isActive
    };

    this.isModalOpen = true;
    this.clearMessages();
    this.imageUploadMessage = '';
  }

closeModal(): void {
if (!this.isSaving && !this.isUploadingImage) {
this.isModalOpen = false;
}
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

  generateSlug(name: string): string {
    return name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async saveCategory(): Promise<void> {
    if (!this.form.name.trim()) {
      this.errorMessage = 'Category name is required.';
      return;
    }

    this.form.slug = this.generateSlug(this.form.slug || this.form.name);

    if (!this.form.slug) {
      this.errorMessage = 'Please enter a valid English category name or slug.';
      return;
    }

    const duplicate = this.categories.some(category =>
      category.slug === this.form.slug &&
      category.id !== this.editingId
    );

    if (duplicate) {
      this.errorMessage = 'This category slug already exists.';
      return;
    }

    this.isSaving = true;
    this.clearMessages();

    try {
      if (this.isEditing) {
        await this.categoryService.updateCategory(
          this.editingId,
          this.form
        );

        this.message = 'Category updated successfully.';
      } else {
        await this.categoryService.addCategory(this.form);

        this.message = 'Category added successfully.';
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

  async toggleStatus(category: Category): Promise<void> {
    try {
      await this.categoryService.updateCategory(category.id, {
        isActive: !category.isActive
      });

      this.message = 'Category status updated successfully.';
      this.clearError();

    } catch (error) {
      console.error(error);
      this.errorMessage = 'Unable to update category status.';
    } finally {
      this.cdr.markForCheck();
    }
  }

  async deleteCategory(category: Category): Promise<void> {
    const confirmed = window.confirm(
      'Are you sure you want to delete ' + category.name + '?'
    );

    if (!confirmed) return;

    try {
      const products: Product[] = await firstValueFrom(
        this.productService.getAllProducts()
      );

      const hasProducts = products.some(
        product => product.categoryId === category.id
      );

      if (hasProducts) {
        this.errorMessage =
          'This category has products assigned to it. Move or delete those products first.';
        return;
      }

      await this.categoryService.deleteCategory(category.id);

      this.message = 'Category deleted successfully.';
      this.clearError();

    } catch (error) {
      console.error(error);
      this.errorMessage = 'Unable to delete this category.';
    } finally {
      this.cdr.markForCheck();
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
