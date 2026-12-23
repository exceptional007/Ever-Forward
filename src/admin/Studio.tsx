import { ProjectShowcase } from "./ProjectShowcase";
import { NavbarPreview } from "./NavbarPreview";
import { StudioArt } from "./StudioArt";
import { icons } from "./studio-icons";
import { PanelsTopLeft, ArrowUpRight, CloudUpload } from "lucide-react";
import { SymbolEditor } from "./SymbolEditor";
import { artwork } from "@/data/project-visual";
import { PortraitWave } from "@/components/animations/PortraitWave";
import { ChoiceMenu } from "@/components/ui/ChoiceMenu";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Trash2, Plus, Eye, LogOut, Sparkles } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  PortfolioContext,
  resumeUrl,
  rotationDefaults,
  waveDefaults,
  themeEffects,
  navEffects,
  navbarDefaults,
  transitionDefaults,
  schema,
  type Content,
} from "@/data/content";
import { captureCover, generatedProject } from "./project-generator";
import App from "@/App";

const sections = {
  profile: "Profile",
  projects: "Projects",
  showcase: "Project Showcase",
  skillGroups: "Tech stack",
  achievements: "Achievements",
  experiences: "Experience",
  education: "Education",
  certifications: "Certificates",
  stats: "Numbers",
};
type Section = keyof typeof sections;
const empty = {
  projects: {
    slug: "",
    title: "",
    links: { github: "", live: "", demo: "" },
    image: "",
    tagline: "",
    description: "",
    features: [],
    stack: [],
    period: "",
    role: "",
    challenge: "",
    tags: [],
    featured: true,
  },
  achievements: { title: "", award: "", period: "", detail: "" },
  experiences: {
    role: "",
    company: "",
    period: "",
    location: "",
    summary: "",
    stack: [],
    logo: "",
    type: "",
    highlights: [],
  },
  skillGroups: { category: "", items: [], icon: "Code2" },
  education: { degree: "", school: "", result: "", period: "" },
  certifications: { title: "", issuer: "", period: "", detail: "" },
  stats: { label: "", value: "" },
};
const labels: Record<string, string> = {
  avatar: "Profile picture",
  image: "Project image",
  longSummary: "Bio",
  summary: "Short introduction",
  tagline: "Headline",
  live: "Live URL",
  github: "GitHub URL",
  items: "Technologies",
  featured: "Show in selected work",
  focus: "Currently working on",
  logo: "Company logo",
  demo: "Demo URL",
  linkedin: "LinkedIn URL",
  leetcode: "LeetCode URL",
};
type Row = Record<string, unknown>;
function Fields({
  row,
  change,
  upload,
}: {
  row: Row;
  change: (row: Row) => void;
  upload: (file: File) => Promise<string | undefined>;
}) {
  return (
    <div className="fields">
      {Object.entries(row).map(([key, value]) => {
        if (
          value === undefined ||
          key === "visual" ||
          key === "slug" ||
          key === "icon" ||
          key === "resume"
        )
          return null;
        const update = (v: unknown) => change({ ...row, [key]: v });
        if (key === "transitions" || key === "navbar") {
          const nav = key === "navbar";
          const options: readonly string[] = nav ? navEffects : themeEffects;
          const settings = value as Content["profile"]["transitions" | "navbar"];
          const { effects, random, seconds } = settings as {
            effects: string[];
            random: boolean;
            seconds: number;
          };
          const names: Record<string, string> = {
            fade: "Fade",
            left: "Wipe from left",
            right: "Wipe from right",
            iris: "Iris",
            reveal: "Circle",
            diagonal: "Diagonal wipe",
            curtains: "Curtains",
            tide: "Rising tide",
            diamond: "Diamond",
            zoom: "Zoom fade",
          };
          return (
            <section
              key={key}
              aria-label={nav ? "Navbar transitions" : "Theme switching"}
              className="wide wave-settings theme-settings"
            >
              <strong>{nav ? "Navbar transitions" : "Theme switching"}</strong>
              <p>
                Select one animation to use every time, or choose several to cycle through in the
                order shown.
              </p>
              <div className="fields">
                {options.map((effect) => (
                  <label className="check" key={effect}>
                    <input
                      type="checkbox"
                      checked={effects.includes(effect)}
                      disabled={effects.length === 1 && effects.includes(effect)}
                      onChange={(event) =>
                        update({
                          ...settings,
                          effects: options.filter((item) =>
                            item === effect ? event.target.checked : effects.includes(item),
                          ),
                        })
                      }
                    />
                    {names[effect]}
                  </label>
                ))}
              </div>
              <label className="check">
                <input
                  type="checkbox"
                  disabled={effects.length === 1}
                  checked={random && effects.length > 1}
                  onChange={(event) => update({ ...settings, random: event.target.checked })}
                />
                {nav ? "Shuffle navbar transitions" : "Shuffle selected animations"}
              </label>
              {nav && (
                <NavbarPreview settings={settings as Content["profile"]["navbar"]} names={names} />
              )}
              <label>
                <span>
                  {nav ? "Navbar duration" : "Transition duration"}{" "}
                  <output>{seconds.toFixed(nav ? 2 : 1)} s</output>
                </span>
                <input
                  type="range"
                  aria-label={nav ? "Navbar duration" : "Transition duration"}
                  min={nav ? 0.2 : 0.3}
                  max={nav ? 2 : 3}
                  step={nav ? 0.02 : 0.1}
                  value={seconds}
                  aria-valuetext={seconds + " seconds"}
                  onChange={(event) => update({ ...settings, seconds: event.target.valueAsNumber })}
                />
              </label>
              <p>
                Shorter is faster.{" "}
                {nav
                  ? "Changing the duration replays the last effect. Publish to save your settings."
                  : "Use Preview to try switching themes before publishing."}
              </p>
              <button
                type="button"
                onClick={() => update(nav ? navbarDefaults : transitionDefaults)}
              >
                {nav ? "Reset navbar transitions" : "Reset transitions"}
              </button>
            </section>
          );
        }
        if (key === "wave") {
          const wave = value as Content["profile"]["wave"];
          return (
            <section key={key} className="wide wave-settings">
              <strong>3D portrait waves</strong>
              <p>
                Adjust the wave behind your photo. Set speed to zero to freeze it or intensity to
                zero to hide it.
              </p>
              <div className="fields">
                <div className="wave-preview">
                  <PortraitWave settings={wave} />
                </div>
                <div>
                  {(["speed", "rotation", "intensity"] as const).map((field) => (
                    <label key={field}>
                      <span>
                        {field[0]!.toUpperCase() + field.slice(1)}{" "}
                        <output>{Math.round(wave[field] * 100)}%</output>
                      </span>
                      <input
                        type="range"
                        aria-label={field}
                        min={0}
                        max={field === "speed" ? 3 : 2}
                        step={0.05}
                        value={wave[field]}
                        aria-valuetext={Math.round(wave[field] * 100) + "%"}
                        onChange={(e) => update({ ...wave, [field]: e.target.valueAsNumber })}
                      />
                    </label>
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => update(waveDefaults)}>
                Reset waves
              </button>
            </section>
          );
        }
        if (key === "rotation") {
          const settings = value as Content["profile"]["rotation"];
          return (
            <section className="wide" key={key}>
              <label className="check">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => update({ ...settings, enabled: e.target.checked })}
                />
                <strong>Rotating tagline</strong>
              </label>
              <p>
                {settings.enabled
                  ? "The hero shows “Building … Systems.” in place of your headline. The list starts at the top, then shuffles."
                  : "Your headline is shown as written. Turn on rotation to use the words below."}
              </p>
              <div className="fields">
                <label>
                  Rotating words · one per line
                  <textarea
                    rows={6}
                    value={settings.words.join("\n")}
                    onChange={(e) => update({ ...settings, words: e.target.value.split("\n") })}
                  />
                </label>
                <div>
                  <label>
                    Seconds per word
                    <input
                      type="number"
                      min={0.5}
                      max={30}
                      step="0.1"
                      value={Number.isFinite(settings.seconds) ? settings.seconds : ""}
                      onChange={(e) => update({ ...settings, seconds: e.target.valueAsNumber })}
                    />
                  </label>
                  <p>0.5–30 seconds before each transition. Use Preview to check the pace.</p>
                  <button
                    type="button"
                    onClick={() => update({ ...settings, ...rotationDefaults })}
                  >
                    Restore default words and speed
                  </button>
                </div>
              </div>
            </section>
          );
        }
        const title = labels[key] ?? key[0]!.toUpperCase() + key.slice(1);
        const media = ["logo", "image", "avatar"].includes(key);
        const long = [
          "description",
          "summary",
          "longSummary",
          "challenge",
          "detail",
          "focus",
        ].includes(key);
        if (typeof value === "boolean")
          return (
            <label key={key} className="wide check">
              <input type="checkbox" checked={value} onChange={(e) => update(e.target.checked)} />
              {title}
            </label>
          );
        if (Array.isArray(value)) {
          const lines = value.map((v) => (typeof v === "string" ? v : v.name)).join("\n");
          return (
            <label key={key} className="wide">
              {title} · one per line
              <textarea
                rows={Math.max(3, value.length)}
                value={lines}
                onChange={(e) =>
                  update(
                    e.target.value.split("\n").map((name) => (key === "items" ? { name } : name)),
                  )
                }
              />
            </label>
          );
        }
        if (typeof value === "object")
          return (
            <div key={key} className="wide">
              <Fields row={value as Row} change={update} upload={upload} />
            </div>
          );
        return (
          <label key={key} className={media || long ? "wide" : ""}>
            {title}
            {media && (
              <span className={key === "image" ? "upload cover" : "upload"}>
                {value && <img alt="" src={String(value)} />}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) {
                      const url = await upload(file);
                      if (url) update(url);
                    }
                  }}
                />
              </span>
            )}
            {long ? (
              <textarea rows={3} value={String(value)} onChange={(e) => update(e.target.value)} />
            ) : (
              <input value={String(value)} onChange={(e) => update(e.target.value)} />
            )}
          </label>
        );
      })}
    </div>
  );
}

type Snapshot = { content: Content; revision: number };
export default function Studio({
  initial,
  client,
}: {
  initial: Snapshot;
  client: SupabaseClient | null;
}) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial.content);
  const [section, select] = useState<Section>("profile");
  const [index, pick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, report] = useState("");
  const [preview, show] = useState<Content>();
  const cv = resumeUrl.safeParse(draft.profile.resume);
  const dirty = draft !== saved.content;
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const rows =
    section === "showcase" ? [] : section === "profile" ? [draft.profile] : draft[section];
  const item = rows[index];
  const project = section === "projects" ? draft.projects[index] : undefined;
  function replace(next: unknown[]) {
    setDraft({ ...draft, [section]: section === "profile" ? next[0] : next });
    report("");
  }
  function update(row: Row) {
    replace(rows.map((r, i) => (i === index ? row : r)));
  }
  function move(to: number) {
    const copy = [...rows];
    copy.splice(index, 1);
    copy.splice(to, 0, item!);
    replace(copy);
    pick(to);
  }
  function add() {
    if (section === "profile" || section === "showcase") return;
    const row =
      section === "projects" ? { ...empty.projects, slug: crypto.randomUUID() } : empty[section];
    replace([row, ...rows]);
    pick(0);
  }
  async function run<T>(work: () => Promise<T>) {
    setBusy(true);
    report("");
    try {
      return await work();
    } catch (e) {
      report(e instanceof Error ? e.message : "Request failed. Check your connection.");
      return undefined;
    } finally {
      setBusy(false);
    }
  }
  async function storeImage(file: File) {
    if (!client) throw Error("Connect Supabase for uploads.");
    if (file.size > 5242880 || !["image/jpeg", "image/webp", "image/png"].includes(file.type))
      throw Error("Choose a PNG, JPEG or WebP up to 5 MB.");
    const bucket = client.storage.from("portfolio-images");
    const path = crypto.randomUUID() + "." + file.type.split("/")[1];
    const { error } = await bucket.upload(path, file);
    if (error) throw Error(error.message);
    return bucket.getPublicUrl(path).data.publicUrl;
  }
  function upload(file: File) {
    return run(() => storeImage(file));
  }
  function validate() {
    const parsed = schema.safeParse(
      JSON.parse(
        JSON.stringify(draft, (_, v) =>
          Array.isArray(v)
            ? v.filter((i) =>
                typeof i === "string" ? i.trim() : i.name !== undefined ? i.name.trim() : true,
              )
            : v,
        ),
      ),
    );
    if (parsed.success) return parsed.data;
    const issue = parsed.error.issues[0]!;
    select(issue.path[0] as Section);
    pick(typeof issue.path[1] === "number" ? issue.path[1] : 0);
    report(issue.path.join(" / ") + " — " + issue.message);
    return undefined;
  }
  type Project = Content["projects"][number];
  async function createArt(entry: Project) {
    if (!client) throw Error("Sign in to generate a model.");
    const { data } = await client.auth.getSession();
    const response = await fetch("/.netlify/functions/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + data.session?.access_token,
      },
      body: JSON.stringify({
        visualOnly: {
          title: entry.title.trim().slice(0, 180),
          tagline: entry.tagline.slice(0, 500),
          description: entry.description.slice(0, 1800),
          tags: entry.tags
            .filter((t) => t.trim())
            .slice(0, 12)
            .map((t) => t.slice(0, 180)),
        },
      }),
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.error || "Could not generate model.");
    return artwork.parse(result.artwork);
  }
  function generateArt() {
    if (!project) return;
    run(async () => {
      report("Designing a 3D model…");
      const generated = await createArt(project);
      update({ ...project, visual: { ...project.visual, generated, model: undefined } });
      report("3D model ready. Review it before publishing.");
    });
  }
  function publish() {
    const content = validate();
    if (!content || !client) return;
    run(async () => {
      const existing = new Set(saved.content.projects.map((p) => p.slug));
      const pending = content.projects.filter(
        (p) => !existing.has(p.slug) && !p.visual?.model && !p.visual?.generated,
      );
      const fallback: string[] = [];
      for (const entry of pending) {
        report("Designing a 3D model for " + entry.title + "…");
        try {
          entry.visual = { ...entry.visual, generated: await createArt(entry) };
        } catch {
          fallback.push(entry.title);
        }
      }
      if (pending.length) setDraft(content);
      const revision = saved.revision + 1;
      const { error, data } = await client
        .from("portfolio")
        .update({ content, revision })
        .eq("id", 1)
        .eq("revision", saved.revision)
        .select("revision")
        .maybeSingle();
      if (error) throw Error(error.message);
      if (!data)
        throw Error(
          "Access changed or a newer version was published. Copy your edits before reloading.",
        );
      setSaved({ content, revision });
      setDraft(content);
      report(
        fallback.length
          ? "Published with automatic presets for " +
              fallback.join(", ") +
              ". AI was unavailable. You can retry Generate 3D model."
          : "Published. Open the site to see your changes.",
      );
    });
  }
  function generate(coverOnly = false) {
    if (!project || !client) return;
    run(async () => {
      report(
        coverOnly
          ? "Checking the landing page…"
          : "Writing your project from GitHub and the live page…",
      );
      const { data } = await client.auth.getSession();
      const res = await fetch("/.netlify/functions/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + data.session?.access_token,
        },
        body: JSON.stringify({
          github: project.links.github?.trim(),
          live: project.links.live?.trim(),
          coverOnly,
        }),
      });
      if (!res.headers.get("content-type")?.includes("application/json"))
        throw Error("Project analysis requires the Vite dev server or Netlify Functions.");
      const result = await res.json();
      if (!res.ok) throw Error(result.error);
      const generated = artwork.safeParse(result.draft?.artwork);
      const fields = coverOnly
        ? {}
        : {
            ...generatedProject.parse(result.draft),
            ...(generated.success
              ? { visual: { ...project.visual, generated: generated.data } }
              : {}),
          };
      report("Capturing and saving the landing page…");
      try {
        const image = await storeImage(await captureCover(result.cover));
        update({ ...project, ...fields, image });
        report(
          coverOnly
            ? "Cover updated. Review before publishing."
            : result.note + " Cover saved. Review before publishing.",
        );
      } catch {
        if (!coverOnly) update({ ...project, ...fields });
        report(
          (coverOnly ? "" : "AI text ready. ") +
            "Couldn’t save the cover. Try Capture cover or upload an image.",
        );
      }
    });
  }
  const keys = Object.keys(sections) as Section[];
  function changeSection(key: Section) {
    select(key);
    pick(0);
    report("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  if (preview)
    return (
      <>
        <button className="close-preview" onClick={() => show(undefined)}>
          ← Back to editor
        </button>
        <PortfolioContext.Provider value={preview}>
          <App />
        </PortfolioContext.Provider>
      </>
    );
  return (
    <div className="studio">
      <header>
        <a href="/" target="_blank" rel="noreferrer">
          <PanelsTopLeft /> Studio <ArrowUpRight />
        </a>
        <span className={dirty ? "status pending" : "status"}>
          {client
            ? dirty
              ? "Unpublished changes"
              : "Published · v" + saved.revision
            : "Local preview"}
        </span>
        <button disabled={busy} onClick={() => show(validate())}>
          <Eye />
          Preview
        </button>
        <button className="primary" disabled={!dirty || busy || !client} onClick={publish}>
          <CloudUpload /> Publish
        </button>
        <button
          aria-label="Sign out"
          disabled={busy}
          onClick={() => {
            if (!dirty || confirm("Discard edits and sign out?")) {
              if (client) client.auth.signOut();
              else location.reload();
            }
          }}
        >
          <LogOut />
        </button>
      </header>
      <fieldset disabled={busy} className="workspace">
        <aside>
          <div className="studio-kicker">Workspace</div>
          {keys.map((k) => {
            const Icon = icons[k];
            return (
              <button key={k} aria-current={section === k} onClick={() => changeSection(k)}>
                <Icon />
                {sections[k]}
                {k !== "profile" && (
                  <span>
                    {k === "showcase"
                      ? draft.projects.filter((p) => p.featured).length
                      : draft[k].length}
                  </span>
                )}
              </button>
            );
          })}
          <a href="/" target="_blank" rel="noreferrer">
            View portfolio <ArrowUpRight />
          </a>
        </aside>
        <div className="section-picker">
          <ChoiceMenu
            disabled={busy}
            variant="entry"
            label="Switch section"
            value={section}
            onChange={(k) => changeSection(k as Section)}
            options={keys.map((k) => ({ value: k, label: sections[k] }))}
          />
        </div>
        <main>
          <div className="masthead">
            <StudioArt kind={section} />
            <div className="studio-kicker">
              Content editor &nbsp; / &nbsp; 0{keys.indexOf(section) + 1}
            </div>
            <h1 className={section === "showcase" ? "showcase-title" : undefined}>
              {sections[section]}
            </h1>
            <div className="mast-actions">
              {dirty && (
                <button
                  onClick={() => {
                    if (confirm("Discard all unpublished changes?")) {
                      setDraft(saved.content);
                      pick(0);
                      report("");
                    }
                  }}
                >
                  Discard all
                </button>
              )}
              {section !== "profile" && section !== "showcase" && (
                <button onClick={add}>
                  <Plus />
                  Add
                </button>
              )}
            </div>
          </div>
          {section === "profile" && (
            <section aria-label="CV document">
              <label>
                <strong>CV · Google Drive link</strong>
                <input
                  type="url"
                  value={draft.profile.resume}
                  placeholder="https://drive.google.com/file/d/…/view"
                  spellCheck={false}
                  aria-invalid={!cv.success}
                  aria-describedby="cv-hint"
                  onChange={(e) => update({ ...draft.profile, resume: e.target.value.trim() })}
                />
              </label>
              <p id="cv-hint">
                {cv.success
                  ? "Use a PDF shared with “Anyone with the link” as Viewer. Publish updates all CV links. The on-page résumé uses your Studio entries."
                  : "Enter a complete HTTPS link to your CV."}
              </p>
              {cv.success && (
                <a href={cv.data} target="_blank" rel="noopener noreferrer">
                  Open CV in a new tab ↗
                </a>
              )}
            </section>
          )}
          {section !== "profile" && rows.length > 0 && (
            <div className="strip">
              <ChoiceMenu
                variant="entry"
                label="Choose entry"
                disabled={busy}
                value={String(index)}
                onChange={(value) => {
                  pick(Number(value));
                  report("");
                }}
                options={rows.map((r, i) => ({
                  value: String(i),
                  label:
                    (["title", "category", "role", "school", "label"]
                      .map((k) => (r as Row)[k])
                      .find(Boolean) as string) || "Untitled",
                }))}
              />
              <button aria-label="Move up" disabled={!index} onClick={() => move(index - 1)}>
                <ArrowUp />
              </button>
              <button
                aria-label="Move down"
                disabled={index === rows.length - 1}
                onClick={() => move(index + 1)}
              >
                <ArrowDown />
              </button>
              <button
                aria-label="Delete entry"
                onClick={() => {
                  if (confirm("Remove this entry from your draft?")) {
                    replace(rows.filter((_, i) => i !== index));
                    pick(0);
                  }
                }}
              >
                <Trash2 />
              </button>
            </div>
          )}
          {project && (
            <section>
              <strong>Project generator</strong>
              <p>
                Groq uses public GitHub and site text to write your portfolio entry. Thum.io
                captures the landing page. Generate updates the copy, cover and AI model, keeping
                manual model choices, Period and Role unchanged.
              </p>
              <Fields
                row={{ github: "", live: "", demo: "", ...project.links }}
                change={(links) => update({ ...project, links })}
                upload={upload}
              />
              <button
                disabled={!client || !project.links.github || !project.links.live}
                onClick={() => generate()}
              >
                <Sparkles />
                Generate draft and cover
              </button>
              <button disabled={!client || !project.links.live} onClick={() => generate(true)}>
                Capture cover
              </button>
            </section>
          )}
          {project && (
            <SymbolEditor
              project={project}
              connected={!!client}
              onChange={(visual) => update({ ...project, visual })}
              generate={generateArt}
            />
          )}
          {section === "showcase" ? (
            <ProjectShowcase
              projects={draft.projects}
              onChange={(projects) => {
                setDraft({ ...draft, projects });
                report("");
              }}
              onEdit={(slug) => {
                changeSection("projects");
                pick(draft.projects.findIndex((p) => p.slug === slug));
              }}
            />
          ) : item ? (
            <Fields
              key={section + index}
              row={project ? { ...empty.projects, ...project, links: undefined } : item}
              change={(row) => update(project ? { ...row, links: project.links } : row)}
              upload={upload}
            />
          ) : (
            <p>Add your first entry.</p>
          )}
          {section === "profile" && client && (
            <details className="password">
              <summary>Change password</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fields = new FormData(form);
                  const password = String(fields.get("password"));
                  if (password !== fields.get("repeat")) {
                    report("Passwords do not match.");
                    return;
                  }
                  run(async () => {
                    const { error } = await client.auth.updateUser({ password });
                    if (error) throw Error(error.message);
                    form.reset();
                    report("Password changed.");
                  });
                }}
              >
                <label>
                  New password
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    name="password"
                    minLength={12}
                  />
                </label>
                <label>
                  Repeat new password
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    name="repeat"
                    minLength={12}
                  />
                </label>
                <button>Change password</button>
              </form>
            </details>
          )}
        </main>
      </fieldset>
      {(message || busy) && (
        <div className="notice" role="status">
          {message || "Working…"}
        </div>
      )}
    </div>
  );
}
