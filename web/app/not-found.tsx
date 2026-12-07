import Header from "@/components/Header";
import SiteFooter from "@/components/contact/SiteFooter";
import { ProductsNavProvider } from "@/components/products/ProductsNavProvider";
import { getProductNav } from "@/lib/products";

import NotFound from "./(site)/not-found";

/**
 * Addresses that match no route at all render here, outside the (site)
 * layout, so the public header and footer are added explicitly to keep the
 * 404 page looking the same everywhere.
 */
export default async function RootNotFound() {
  return (
    <ProductsNavProvider products={await getProductNav()}>
      <Header />
      <div className="flex-1">
        <NotFound />
      </div>
      <SiteFooter />
    </ProductsNavProvider>
  );
}
