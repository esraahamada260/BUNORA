import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Offer } from '../../../../core/models/offer';

@Component({
  selector: 'app-special-offer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './special-offer.html',
  styleUrl: './special-offer.css'
})
export class SpecialOffer {
  @Input() offers: Offer[] = [];

  getDiscountPercentage(offer: Offer): number {
    const originalPrice = offer.originalPrice;
    const discountPrice = offer.discountPrice;

    if (originalPrice <= 0 || discountPrice >= originalPrice) {
      return 0;
    }

    return Math.round(
      ((originalPrice - discountPrice) / originalPrice) * 100
    );
  }
}
