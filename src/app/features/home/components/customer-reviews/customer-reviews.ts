import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Review, ReviewsService } from '../../../../core/services/reviews';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-customer-reviews',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './customer-reviews.html',
  styleUrl: './customer-reviews.css'
})
export class CustomerReviews implements OnInit, OnDestroy {
  reviews: Review[] = [];
  currentReview: Review | null = null;
  currentIndex = 0;

  isLoading = true;
  errorMessage = '';
  reviewName = '';
  reviewComment = '';
  selectedRating = 0;
  hoveredRating = 0;

  isSubmitting = false;
  submitMessage = '';
  submitError = '';

  private rotationInterval: ReturnType<typeof setInterval> | undefined;

  constructor(
    private reviewsService: ReviewsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReviews();
  }

  loadReviews(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.reviewsService.getReviews()
      .then((data) => {
        this.reviews = data;
        this.currentIndex = 0;
        this.currentReview = this.reviews[0] ?? null;
        this.isLoading = false;

        if (this.reviews.length > 1) {
          this.rotationInterval = setInterval(() => {
            this.nextReview();
          }, 2000);
        }

        this.cdr.markForCheck();
      })
      .catch((error) => {
        console.error('Error loading reviews:', error);
        this.errorMessage = 'Unable to load customer reviews.';
        this.isLoading = false;
        this.cdr.markForCheck();
      });
  }

  nextReview(): void {
    if (!this.reviews.length) return;

    this.currentIndex = (this.currentIndex + 1) % this.reviews.length;
    this.currentReview = this.reviews[this.currentIndex];

    this.cdr.markForCheck();
  }

  previousReview(): void {
    if (!this.reviews.length) return;

    this.currentIndex =
      (this.currentIndex - 1 + this.reviews.length) % this.reviews.length;

    this.currentReview = this.reviews[this.currentIndex];

    this.cdr.markForCheck();
  }

  goToReview(index: number): void {
    this.currentIndex = index;
    this.currentReview = this.reviews[index];
    this.cdr.markForCheck();
  }

  get averageRating(): string {
    if (!this.reviews.length) return '0.0';

    const total = this.reviews.reduce(
      (sum, review) => sum + Number(review.rating), 0
    );

    return (total / this.reviews.length).toFixed(1);
  }

  ngOnDestroy(): void {
    if (this.rotationInterval) {
      clearInterval(this.rotationInterval);
    }
  }


selectRating(rating: number): void {
  this.selectedRating = rating;
}

setHoveredRating(rating: number): void {
  this.hoveredRating = rating;
}

submitReview(): void {
  this.submitMessage = '';
  this.submitError = '';

  const name = this.reviewName.trim();
  const comment = this.reviewComment.trim();

  if (!name || !comment || this.selectedRating === 0) {
    this.submitError = 'Please complete all fields and select a rating.';
    return;
  }

  if (name.length > 50 || comment.length > 500) {
    this.submitError = 'Name must be under 50 characters and review under 500 characters.';
    return;
  }

  this.isSubmitting = true;

  this.reviewsService.submitReview({
    name,
    rating: this.selectedRating,
    comment
  })
    .then(() => {
      this.submitMessage = 'Your review has been submitted for approval!';

      this.reviewName = '';
      this.reviewComment = '';
      this.selectedRating = 0;

      this.cdr.markForCheck();
    })
    .catch((error) => {
      console.error('Review submission error:', error);
      this.submitError = 'Something went wrong. Please try again.';
      this.cdr.markForCheck();
    })
    .finally(() => {
      this.isSubmitting = false;
      this.cdr.markForCheck();
    });
}
}
