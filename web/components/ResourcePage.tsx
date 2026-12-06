type ResourcePageProps = {
  title: string;
  description: string;
};

export default function ResourcePage({
  title,
  description,
}: ResourcePageProps) {
  return (
    <main className="flex-1 bg-surface-subtle px-6 py-20 text-foreground sm:px-10 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Resources
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-foreground/70">
          {description}
        </p>
      </div>
    </main>
  );
}
