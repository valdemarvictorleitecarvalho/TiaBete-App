import { useEffect, useState } from "react";
import type { SupportLocation } from "../@types";
import { getSupportLocations } from "@features/support-locations/services/support-location.service";

export function useSearchSupportLocation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [locations, setLocations] = useState<SupportLocation[]>([]);
  const [loading, setLoading] = useState(true);
  
  const notFound = !loading && locations.length === 0;

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  }
  
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      try {
        setLoading(true);
        const data = await getSupportLocations(searchQuery);
        setLocations(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  return {
    searchQuery,
    locations,
    notFound,
    loading, 
    handleSearch,
  };
}