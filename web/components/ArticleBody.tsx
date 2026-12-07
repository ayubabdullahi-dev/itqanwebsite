import Image from "next/image";

import type { Block } from "@/lib/blog";
import type { ProductPicture } from "@/lib/products";

type Images = Record<string, ProductPicture>;

/** Renders article content blocks (used by the blog and the help center). */
export default function ArticleBody({ blocks, images = {} }: { blocks: Block[]; images?: Images }) {
  return (
    <>
      {blocks.map((block, i) => (
        <BodyBlock key={i} block={block} images={images} />
      ))}
    </>
  );
}

function BodyBlock({ block, images }: { block: Block; images: Images }) {
  switch (block.type) {
    case "h3":
      return <h3 className="mb-3 mt-9 text-xl font-semibold leading-snug tracking-[-0.02em] text-foreground sm:text-2xl">{block.text}</h3>;
    case "image": {
      const image = images[block.mediaId];
      if (!image) return null;
      return (
        <figure className="my-10 sm:-mx-12">
          <Image
            src={image.url}
            alt={image.altText}
            width={image.width}
            height={image.height}
            sizes="(min-width: 768px) 46rem, 100vw"
            unoptimized={!image.optimize}
            placeholder={image.blurDataUrl ? "blur" : "empty"}
            blurDataURL={image.blurDataUrl}
            className="h-auto w-full rounded-[1.5rem]"
          />
          {block.caption && <figcaption className="mt-3 text-center text-sm text-foreground/60">{block.caption}</figcaption>}
        </figure>
      );
    }
    case "h2":
      return (
        <h2 className="mb-4 mt-12 text-2xl font-semibold leading-tight tracking-[-0.025em] text-foreground first:mt-0 sm:text-[2rem]">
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
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-secondary">
                {i + 1}
              </span>
              <span className="pt-0.5">{item}</span>
            </li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote className="my-10 border-l-4 border-secondary pl-6 text-xl font-medium leading-relaxed text-foreground sm:text-2xl">
          {block.text}
        </blockquote>
      );
    default:
      return <p className="my-5">{block.text}</p>;
  }
}
