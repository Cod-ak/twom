"use client";

import Image from "next/image";
import Carousel from "@/components/Carousel";

interface ProductImageGalleryProps {
  images: string[];
  name: string;
}

export default function ProductImageGallery({
  images,
  name,
}: ProductImageGalleryProps) {
  const galleryList = images && images.length > 0 ? images : ["/TWOM.png"];

  const slides = galleryList.map((imgUrl, index) => {
    const isLogoPlaceholder =
      !imgUrl || imgUrl.includes("TWOM.png") || imgUrl.includes("Twom.png");

    return (
      <div
        key={`${imgUrl}-${index}`}
        className="relative h-full w-full bg-[#f0ede8] select-none"
      >
        <Image
          src={imgUrl}
          alt={`${name} - View ${index + 1}`}
          fill
          loading={index === 0 ? "eager" : undefined}
          sizes="430px"
          draggable={false}
          className={
            isLogoPlaceholder
              ? "object-contain p-12 pointer-events-none"
              : "object-cover object-center pointer-events-none"
          }
        />
      </div>
    );
  });

  return (
    <Carousel
      items={slides}
      baseWidth="100%"
      aspectRatio={0.8}
      effect="tilt"
      indicator="dots"
      frame
      arrows={false}
      loop={false}
      autoplay={false}
      autoplayDelay={3000}
      pauseOnHover={false}
      theme="light"
      peek={0}
      gap={16}
      radius={20}
      draggable
      round={false}
      className="w-full"
    />
  );
}
