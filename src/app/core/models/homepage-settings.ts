export interface HomepageSettings {
  hero: {
    badge: string;
    title: string;
    highlight: string;
    description: string;
    imageUrl: string;
    primaryButtonText: string;
    secondaryButtonText: string;
  };

  marquee: {
    isVisible: boolean;
    items: string[];
  };

  categories: {
    isVisible: boolean;
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    visibleCategoryIds: string[];
  };

  about: {
    isVisible: boolean;
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    buttonText: string;
  };

  featured: {
    isVisible: boolean;
    eyebrow: string;
    title: string;
    highlight: string;
    buttonText: string;
    productIds: string[];
  };

  whyChoose: {
    isVisible: boolean;
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    imageUrl: string;
    features: {
      icon: string;
      title: string;
      description: string;
    }[];
  };

specialOffer: {
  isVisible: boolean;
};

  reviews: {
    isVisible: boolean;
  };

  cta: {
    isVisible: boolean;
    eyebrow: string;
    title: string;
    buttonText: string;
  };
}
