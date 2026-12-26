import { useEffect, useState } from "react";
import { describeReading } from "../../domain/describe-reading";
import { statusConfig } from "../recipe-list/components/recipe-card/@constants";
import type { GlucoseCardProps } from "./@types";

import "./glucose-card.css";

const CLOCK_TICK_MS = 60 * 1000;

/** The current time, kept up to date so that a reading ages on screen. */
function useNow() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, CLOCK_TICK_MS);
    // Timers are suspended in background, so catch up as soon as the app is back.
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return now;
}

export function GlucoseCard({ value, status, source, measuredAt, className = "" }: Readonly<GlucoseCardProps>) {
  const config = statusConfig[status];
  const Icon = config.icon;

  const reading = describeReading({ source, measuredAt }, useNow());

  const classes = `glucose-card ${config.cardClass} ${className}`.trim();

  return (
    <div className={classes}>
      <div className="glucose-card-content">
        <div className="glucose-card-left">
          <div className="glucose-card-value">
            <span className="glucose-number">{value}</span>
            <span className="glucose-unit">mg/dL</span>
          </div>

          <p className="glucose-label">{config.label}</p>
          <p className="glucose-reading-time">{reading.text}</p>
          {reading.stale && <p className="glucose-stale">Leitura antiga. Meça de novo antes de decidir qualquer coisa.</p>}
        </div>

        <div className="glucose-icon-wrapper">
          <Icon size={115} weight="regular" />
        </div>
      </div>
    </div>
  );
}
