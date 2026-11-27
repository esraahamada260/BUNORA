import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HomepageSettings } from '../../../../core/models/homepage-settings';

interface Feature {
  icon: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-why-choose',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './why-choose.html',
  styleUrl: './why-choose.css'
})
export class WhyChoose {
  @Input() settings?: HomepageSettings['whyChoose'];

  defaultFeatures: Feature[] = [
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
  ];
}
