import { z } from "zod";

export const generatedProject = z.object({
  title: z.string(),
  tagline: z.string(),
  description: z.string(),
  challenge: z.string(),
  features: z.array(z.string()),
  stack: z.array(z.string()),
  tags: z.array(z.string()),
});

export async function captureCover(url: string) {
  const source = new URL(url);
  if (source.origin !== "https://image.thum.io") throw Error("Unexpected screenshot source.");
  const response = await fetch(source, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw Error("Screenshot unavailable.");
  const blob = await response.blob();
  if (!["image/png", "image/jpeg", "image/webp"].includes(blob.type) || blob.size > 10000000)
    throw Error("Invalid screenshot.");
  const image = await createImageBitmap(blob);
  try {
    if (image.width < 800 || image.height < 400) throw Error("Screenshot too small.");
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = Math.min(image.height, Math.round(image.width * 0.625));
    const context = canvas.getContext("2d");
    if (!context) throw Error("Image conversion unavailable.");
    context.drawImage(image, 0, 0);
    const cover = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.9),
    );
    if (!cover) throw Error("Image conversion failed.");
    return new File([cover], "landing-page.webp", { type: cover.type });
  } finally {
    image.close();
  }
}
