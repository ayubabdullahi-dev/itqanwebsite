import type { Block } from "@/lib/blog";

/** Renders article content blocks (used by the blog and the help center). */
export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => (
        <BodyBlock key={i} block={block} />
      ))}
    </>
  );
}

function BodyBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 className="mb-4 mt-12 text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#0e1b3d] first:mt-0 sm:text-[2rem]">
          {block.text}
        </h2>
      );
    case "ul":
      return (
        <ul className="my-6 space-y-2.5 pl-1">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-secondary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="my-6 space-y-3">
          {block.items.map((item, i) => (
            <li key={item} className="flex gap-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#0e1b3d] text-sm font-semibold text-secondary">
                {i + 1}
              </span>
              <span className="pt-0.5">{item}</span>
            </li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote className="my-10 border-l-4 border-secondary pl-6 text-xl font-medium leading-relaxed text-[#0e1b3d] sm:text-2xl">
          {block.text}
        </blockquote>
      );
    default:
      return <p className="my-5">{block.text}</p>;
  }
}
