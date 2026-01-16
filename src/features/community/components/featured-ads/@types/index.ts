export interface FeaturedAdsProps {
  label?: string;
  ads: FeaturedAd[];
}

interface FeaturedAd {
  id: string;
  title: string;
  oldPrice?: string;
  price: string;
  phone?: string;
  image: string;
  gradient?: string;
}
