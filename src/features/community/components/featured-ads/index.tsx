import { useState } from "react";
import type { FeaturedAdsProps } from "./@types";
import { useNavigate } from "react-router-dom";
import { useSwipeCarousel } from "./hooks/use-swipe-carousel";

import "./featured-ads.css";

export function FeaturedAds({ label = "Popular no momento", ads }: Readonly<FeaturedAdsProps>) {
  const navigate = useNavigate()
  const [activeIndex, setActiveIndex] = useState(0);
  const activeAd = ads[activeIndex];

  const { bind } = useSwipeCarousel({
    onSwipeLeft: () =>
      setActiveIndex((i) => Math.min(i + 1, ads.length - 1)),
    onSwipeRight: () =>
      setActiveIndex((i) => Math.max(i - 1, 0)),
    onClick: () => {
      navigate('/community/support-location');
    },
  });

  return (
    <section className="featured">
      <p className="featured-label">{label}</p>

      <div
        className="featured-card"
        {...bind}
        style={{
          background: activeAd.gradient ?? "linear-gradient(90deg, #02a0db, #0294c9)",
        }}
      >
        <div key={activeIndex} className="featured-content animated">
          <div className="featured-info">
            <p className="featured-title">{activeAd.title}</p>

            {activeAd.oldPrice && (
              <p className="featured-old-price">De: {activeAd.oldPrice}</p>
            )}

            <p className="featured-price">Por: {activeAd.price}</p>

            {activeAd.phone && (
              <p className="featured-phone">{activeAd.phone}</p>
            )}
          </div>
          
          <div className="featured-right">
            <div className="featured-dots">
              {ads.map((_, index) => (
                <button
                  key={index}
                  className={`featured-dot ${index === activeIndex ? "active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Anúncio ${index + 1}`}
                />
              ))}
            </div>

            <div className="featured-image-wrapper">
              <img
                src={activeAd.image}
                alt={activeAd.title}
                className="featured-image"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
