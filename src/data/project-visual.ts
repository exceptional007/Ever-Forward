import { z } from "zod";

export const models = {
  calendar: "Booking calendar",
  campus: "Campus",
  wallet: "Wallet",
  quiz: "Quiz clipboard",
  voice: "Microphone",
  fraud: "Investigation",
  health: "Medical kit",
  kanban: "Task board",
  talent: "ID badge",
  location: "Map pin",
  code: "Code window",
};
const preset = z.enum([
  "calendar",
  "campus",
  "wallet",
  "quiz",
  "voice",
  "fraud",
  "health",
  "kanban",
  "talent",
  "location",
  "code",
]);
const value = z.number().min(-4).max(4);
const size = z.number().min(0.01).max(4);
export const artwork = z.object({
  name: z.string().trim().min(1).max(60),
  parts: z
    .array(
      z.tuple([
        z.enum(["box", "ball", "tube", "ring", "cone"]),
        value,
        value,
        value,
        size,
        size,
        size,
        z.number().min(-180).max(180),
        z.number().int().min(0).max(4),
      ]),
    )
    .min(1)
    .max(20),
});
export const visual = z.object({
  model: preset.optional(),
  color: z
    .string()
    .regex(/^#[a-f0-9]{6}$/i)
    .optional(),
  angle: z.number().min(-45).max(45).optional(),
  generated: artwork.optional(),
});
export type Visual = z.infer<typeof visual>;
export type Artwork = z.infer<typeof artwork>;
export function matchModel(project: string): keyof typeof models {
  if (/aaradhya|puja|booking|calendar/i.test(project)) return "calendar";
  if (/\binca\b|campus/i.test(project)) return "campus";
  if (/autopay|expense|wallet|payment|financ/i.test(project)) return "wallet";
  if (/quiz|exam|assessment/i.test(project)) return "quiz";
  if (/vardha|voice|call|audio/i.test(project)) return "voice";
  if (/fraud|investigat|audit/i.test(project)) return "fraud";
  if (/patient|farmer|health|medic/i.test(project)) return "health";
  if (/project.management|task|kanban/i.test(project)) return "kanban";
  if (/talent|resume|recruit/i.test(project)) return "talent";
  if (/worker|local|location|maps/i.test(project)) return "location";
  return "code";
}
