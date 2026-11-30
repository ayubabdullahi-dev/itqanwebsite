import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products | Itqaan",
  description: "Explore Itqaan products.",
};

export default function ProductsPage() {
  return (
    <main className="flex-1 bg-stone-50 px-6 py-20 text-stone-900 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Itqaan
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Products
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">
          Itqaan products and details will be shared here.
        </p>
      </div>
    </main>
  );
}
