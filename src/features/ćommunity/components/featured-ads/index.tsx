import { useState } from "react";
import type { FeaturedAdsProps } from "./@types";

import "./featured-ads.css";

export function FeaturedAds({ label = "Popular no momento", ads }: FeaturedAdsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeAd = ads[activeIndex];

  return (
    <section className="featured">
      <p className="featured-label">{label}</p>

      <div
        className="featured-card"
        style={{
          background: activeAd.gradient ?? "linear-gradient(90deg, #02a0db, #0294c9)",
        }}
      >
        <div className="featured-content">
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
                  className={`dot ${index === activeIndex ? "active" : ""}`}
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
