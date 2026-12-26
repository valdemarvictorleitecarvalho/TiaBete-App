import { useState, useMemo } from "react";
import type { AdSlide, CarouselItem, FeaturedAdsProps, MapSlide } from "./@types";
import { useNavigate } from "react-router-dom";
import { useSwipeCarousel } from "./hooks/use-swipe-carousel";
import { MapTrifoldIcon } from "@phosphor-icons/react";

import "./featured-ads.css";

export function FeaturedAds({ label = "Popular no Momento", ads }: Readonly<FeaturedAdsProps>) {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);

  const allSlides = useMemo<CarouselItem[]>(() => {
    const mapCard: MapSlide = {
      type: "map",
      id: "support-map",
      gradient: "linear-gradient(90deg, #02a0db, #0294c9)",
    };

    const adCards: AdSlide[] = ads.map(ad => ({ ...ad, type: "ad" }));

    return [mapCard, ...adCards];
  }, [ads]);

  const activeItem = allSlides[activeIndex];

  const { bind } = useSwipeCarousel({
    onSwipeLeft: () =>
      setActiveIndex((prev) => (prev + 1) % allSlides.length),

    onSwipeRight: () =>
      setActiveIndex((prev) => 
        prev === 0 ? allSlides.length - 1 : prev - 1
      ),

    onClick: () => {
      if (activeItem.type === "map") {
        void navigate('/community/support-location');
      }
    },
    autoPlay: true, 
    interval: 5000, 
  });

  return (
    <section className="featured">
      <p className="featured-label">{label}</p>

      <div
        className="featured-card"
        {...bind}
        style={{
          background: activeItem.gradient,
        }}
      >
        <div key={activeIndex} className="featured-content-wrapper animated">
          
          {activeItem.type === "map" ? (
            <div className="map-card-layout">
              <div className="map-info">
                <h3 className="map-title">Locais de Apoio</h3>
                <p className="map-desc">
                  Encontre farmácias parceiras, cupons e redes de ajuda próximas a você.
                </p>
              </div>
              <div className="map-icon-circle">
                <MapTrifoldIcon size={38} weight="duotone" color="#02a0db" />
              </div>
            </div>
          ) : (
            <div className="ad-card-layout">
              <div className="featured-info">
                <p className="featured-title">{activeItem.title}</p>
                
                {activeItem.oldPrice && (
                  <p className="featured-old-price">De: {activeItem.oldPrice}</p>
                )}
                
                <p className="featured-price">Por: {activeItem.price}</p>
                
                {activeItem.phone && (
                  <p className="featured-phone">{activeItem.phone}</p>
                )}
              </div>
              
              <div className="featured-right">
                <div className="featured-image-wrapper">
                  <img
                    src={activeItem.image}
                    alt={activeItem.title}
                    className="featured-image"
                  />
                </div>
              </div>
            </div>
          )}

        </div> 
        <div className="featured-dots-overlay">
          {allSlides.map((_, index) => (
            <button
              key={index}
              className={`featured-dot ${index === activeIndex ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(index);
              }}
              aria-label={`Slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}