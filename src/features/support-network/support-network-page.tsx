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
        <h2>Rede de Apoio</h2>

        <SupportSearch
          value={searchQuery}
          onChange={handleSearch}
        />

        {notFound && <ErrorToast message="Local Inexistente" />}

        <SupportList locations={locations} />
      </main>
    </div>
  );
};
