import { useEffect, useState } from "react";
import type { SupportLocation } from "../@types";
import { getSupportLocations } from "@features/support-locations/services/support-location.service";

/** Search as you type, debounced by 500 ms. */
export function useSearchSupportLocation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [locations, setLocations] = useState<SupportLocation[]>([]);
  const [loading, setLoading] = useState(true);
  
  const notFound = !loading && locations.length === 0;

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  }
  
  useEffect(() => {
    // A slow response to an older query must not replace a newer one.
    let superseded = false;
    const timeoutId = setTimeout(async () => {
      try {
        setLoading(true);
        const data = await getSupportLocations(searchQuery);
        if (!superseded) setLocations(data);
      } catch (error) {
        console.error(error);
      } finally {
        if (!superseded) setLoading(false);
      }
    }, 500);

    return () => {
      superseded = true;
      clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  return {
    searchQuery,
    locations,
    notFound,
    loading, 
    handleSearch,
  };
}