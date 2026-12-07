import Image from "next/image";

/** CREOIT's own tile icon for a service category (public/images/services/<category id>.webp). The tile and its shadow are part of the picture. */
export function ServiceIcon({ id, className }: { id: string; className?: string }) {
  // eager: these sit at the top of the home page and must be there before their pop-in plays
  return <Image src={`/images/services/${id}.webp`} alt="" width={288} height={288} loading="eager" unoptimized draggable={false} className={className} />;
}
