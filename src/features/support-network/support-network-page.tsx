import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ErrorToast } from "@shared/components/error-toast";

import { useSearchSupportNetwork } from "./hooks/use-search-support-network";
import { SupportSearch } from "./components/support-search";
import { SupportList } from "./components/support-list";

import "./support-network-page.css";

export const SupportNetworkPage = () => {
  const {
    searchQuery,
    locations,
    notFound,
    handleSearch,
  } = useSearchSupportNetwork();

  return (
    <div className="support-page">
      <Header leftComponent={<ReturnArrow />} />

      <main className="support-content">
        <h2 style={{ '--i': 0 } as React.CSSProperties}>Rede de Apoio</h2>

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
