"use client";

import { useRef, useState } from "react";

// Shrinks the photo on the phone before it is sent, so uploads stay fast and light.
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size <= 1_200_000) {
      bmp.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], "produit.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export default function ProductImageField({ currentUrl }: { currentUrl: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentUrl);
  const [note, setNote] = useState("");

  return (
    <div>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Aperçu de la photo du produit" className="mb-3 max-h-64 w-auto rounded-sm ring-1 ring-champagne" />
      )}
      <input
        ref={input}
        id="image"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="block w-full text-sm text-mocha file:mr-4 file:h-11 file:rounded-full file:border-0 file:bg-sand file:px-5 file:font-semibold file:text-espresso"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setNote("Préparation de la photo…");
          const ready = await shrink(file);
          const dt = new DataTransfer();
          dt.items.add(ready);
          if (input.current) input.current.files = dt.files;
          setPreview(URL.createObjectURL(ready));
          setNote("");
        }}
      />
      {note && <p className="mt-2 text-sm text-mocha">{note}</p>}
    </div>
  );
}
