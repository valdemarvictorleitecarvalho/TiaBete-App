import { useState } from "react";
import type { SupportLocation } from "../@types";
import { mockLocations } from "../@constants";

export function useSearchSupportNetwork() {
  const [searchQuery, setSearchQuery] = useState("");
  const [locations, setLocations] = useState<SupportLocation[]>(mockLocations);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query.trim()) {
      setLocations(mockLocations);
      setNotFound(false);
      return;
    }

    const filtered = mockLocations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(query.toLowerCase()) ||
        loc.address.toLowerCase().includes(query.toLowerCase())
    );

    setLocations(filtered);
    setNotFound(filtered.length === 0);
  };

  return {
    searchQuery,
    locations,
    notFound,
    handleSearch,
  };
}
