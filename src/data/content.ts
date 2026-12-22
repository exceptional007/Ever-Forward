import { visual } from "./project-visual";
import { createContext, useContext } from "react";
import { z } from "zod";
import * as initial from "./portfolio";

const words = [
  "Innovative",
  "Smarter",
  "Advanced",
  "Adaptive",
  "Autonomous",
  "Next-Gen",
  "Cognitive",
  "Scalable",
  "Future-Ready",
  "Transformative",
  "Ingenious",
  "Purpose-Driven",
];

export const rotationDefaults = { words, seconds: 2 };
const rotation = z.object({
  enabled: z.boolean(),
  words: z
    .array(z.string().trim().min(1).max(40))
    .min(1, "Enter at least one word.")
    .transform((values) => [...new Set(values)]),
  seconds: z.number().min(0.5).max(30),
});

export const themeEffects = ["reveal", "diagonal", "curtains", "tide", "diamond", "zoom"] as const;
const transitionSchema = z.object({
  effects: z
    .array(z.enum(themeEffects))
    .min(1)
    .transform((values) => Array.from(new Set(values))),
  random: z.boolean(),
  seconds: z.number().min(0.3).max(3),
});
export type TransitionSettings = z.infer<typeof transitionSchema>;
export const transitionDefaults: TransitionSettings = {
  effects: [...themeEffects],
  random: true,
  seconds: 1.4,
};

export const navEffects = ["fade", "curtains", "left", "right", "iris"] as const;
export type NavEffect = (typeof navEffects)[number];
const navbarSchema = transitionSchema.extend({
  effects: z
    .array(z.enum(navEffects))
    .min(1)
    .transform((values) => [...new Set(values)]),
  seconds: z.number().min(0.2).max(2),
});
export const navbarDefaults: z.infer<typeof navbarSchema> = {
  effects: ["fade"],
  random: false,
  seconds: 0.54,
};

export const waveDefaults = { speed: 1, rotation: 1, intensity: 1 };
const waveSettings = z.object({
  speed: z.number().min(0).max(3),
  rotation: z.number().min(0).max(2),
  intensity: z.number().min(0).max(2),
});
export type WaveSettings = z.infer<typeof waveSettings>;

const text = z.string().max(10000);
const required = text.trim().min(1);
const url = z
  .string()
  .url()
  .regex(/^https:\/\//i, "Use an HTTPS URL");
export const resumeUrl = url.trim();
const image = z.union([url, z.string().regex(/^\/[\w./-]+$/), z.literal("")]);
const list = z.array(required);
const optionalLink = url.or(z.literal("")).optional();
export const schema = z.object({
  profile: z
    .object({
      name: required,
      initials: required,
      avatar: image,
      wave: waveSettings.default(waveDefaults),
      transitions: transitionSchema.default(transitionDefaults),
      navbar: navbarSchema.default(navbarDefaults),
      role: required,
      tagline: required,
      rotation: rotation.optional(),
      summary: required,
      longSummary: text,
      focus: text,
      availability: text,
      location: text,
      email: z.string().email(),
      phone: text,
      resume: resumeUrl,
      socials: z.object({ github: url, linkedin: url, leetcode: url }),
    })
    .transform((profile) => ({
      ...profile,
      rotation: profile.rotation ?? {
        ...rotationDefaults,
        enabled: /^building intelligent systems\.?$/i.test(profile.tagline),
      },
    })),
  projects: z
    .array(
      z.object({
        slug: required,
        visual: visual.optional(),
        title: required,
        period: text,
        tagline: text,
        role: text,
        description: required,
        features: list,
        challenge: text,
        stack: list,
        tags: list,
        featured: z.boolean(),
        image: image.optional(),
        links: z.object({ github: optionalLink, live: optionalLink, demo: optionalLink }),
      }),
    )
    .refine(
      (rows) => new Set(rows.map((p) => p.slug)).size === rows.length,
      "Duplicate project ID",
    ),
  skillGroups: z.array(
    z.object({
      category: required,
      icon: text,
      items: z.array(z.object({ name: required })).min(1),
    }),
  ),
  achievements: z.array(z.object({ title: required, award: required, period: text, detail: text })),
  experiences: z.array(
    z.object({
      role: required,
      company: required,
      period: text,
      location: text,
      type: text,
      summary: text,
      highlights: list,
      stack: list,
      logo: image,
    }),
  ),
  certifications: z.array(
    z.object({ title: required, issuer: required, period: text, detail: text }),
  ),
  education: z.array(z.object({ school: required, degree: required, period: text, result: text })),
  stats: z.array(z.object({ label: required, value: required })),
});
export type Content = z.infer<typeof schema>;
const { name, initials, role, availability, location, email, phone, socials } = initial.profile;
const order = ["inca", "fraud-portal", "patient-farmer", "autopay", "quizx"];
const rank = (slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length);
export const defaults: Content = schema.parse({
  profile: {
    name,
    initials,
    role,
    availability,
    location,
    email,
    phone,
    socials,
    avatar: "/avatar.png",
    resume: initial.RESUME_URL,
    tagline: "Building intelligent systems.",
    summary: "I build full-stack apps with React, .NET and FastAPI.",
    longSummary: "I’m a final-year computer science student working on multilingual AI and search.",
    focus: "",
  },
  projects: [...initial.projects]
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .map((p) => ({ ...p, featured: order.includes(p.slug), title: p.title.split(":")[0] })),
  skillGroups: initial.skillGroups,
  achievements: initial.achievements,
  experiences: initial.experiences,
  certifications: initial.certifications,
  education: [
    {
      school: "Buddha Institute of Technology",
      degree: "B.Tech · CSE (Data Science)",
      period: "2023 – Present",
      result: "82.27% through semester 6",
    },
    {
      school: "Divine Public School",
      degree: "CBSE · Intermediate (PCM)",
      period: "2022 – 2023",
      result: "89.5%",
    },
  ],
  stats: [
    { value: "6", label: "internship months" },
    { value: "22", label: "Indian languages" },
    { value: "261", label: "automated tests" },
    { value: "190+", label: "LeetCode problems" },
  ],
});
export const projectUrl = import.meta.env["VITE_SUPABASE_URL"]?.replace(/\/$/, "");
export const publicKey =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_ANON_KEY"];
export async function readContent() {
  const res = await fetch(projectUrl + "/rest/v1/portfolio?id=eq.1&select=content,revision", {
    headers: { apikey: publicKey },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });
  if (!res.ok) throw Error("Check Supabase settings and migration.");
  const [row] = await res.json();
  if (!row || !Number.isInteger(row.revision)) throw Error("Missing portfolio row.");
  return {
    content: row.content === null ? defaults : schema.parse(row.content),
    revision: row.revision as number,
  };
}

export const PortfolioContext = createContext(defaults);
export const usePortfolio = () => useContext(PortfolioContext);
