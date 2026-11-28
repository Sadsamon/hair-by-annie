import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  caption: string;
  tilt: number;
  position?: string;
  className?: string;
};

export default function Polaroid({ src, alt, caption, tilt, position = "50% 30%", className = "" }: Props) {
  return (
    <figure
      className={`polaroid relative bg-[#fdfbf7] p-2 pb-8 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] sm:p-2.5 sm:pb-11 ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <span
        aria-hidden="true"
        className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-3 bg-champagne/70"
      />
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 14rem, 30vw"
          className="object-cover"
          style={{ objectPosition: position }}
        />
      </div>
      <figcaption className="absolute inset-x-0 bottom-1 text-center font-script text-lg leading-none text-chocolate sm:bottom-2.5 sm:text-2xl">
        {caption}
      </figcaption>
    </figure>
  );
}
