import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ErrorToast } from "@shared/components/error-toast";
import { useSearchSupportLocation } from "./hooks/use-search-support-location";
import { SupportSearch } from "./components/support-search";
import { SupportList } from "./components/support-list";

import "./support-location-page.css";

export const SupportLocationPage = () => {
  const {
    searchQuery,
    locations,
    notFound,
    handleSearch,
  } = useSearchSupportLocation();

  return (
    <div className="support-page">
      <Header leftComponent={<ReturnArrow />} />

      <main className="support-content">
        <h2 style={{ '--i': 0 } as React.CSSProperties}>Locais de Apoio</h2>

        <div style={{ '--i': 1 } as React.CSSProperties}>
          <SupportSearch
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>

        {notFound && <ErrorToast message="Local Inexistente" />}

        <SupportList locations={locations} />
      </main>
    </div>
  );
};
