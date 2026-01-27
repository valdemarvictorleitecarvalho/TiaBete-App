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

export type MapSlide = {
  type: "map";
  id: string;
  gradient: string;
};

export type AdSlide = FeaturedAdsProps["ads"][0] & { type: "ad" };

export type CarouselItem = MapSlide | AdSlide;