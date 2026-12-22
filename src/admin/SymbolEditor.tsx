import { ProjectSymbol } from "@/components/animations/ProjectSymbol";
import { ChoiceMenu } from "@/components/ui/ChoiceMenu";
import type { Content } from "@/data/content";
import { matchModel, models, type Visual } from "@/data/project-visual";

export function SymbolEditor({
  project,
  onChange,
  generate,
  connected,
}: {
  project: Content["projects"][number];
  onChange: (visual: Visual) => void;
  generate: () => void;
  connected: boolean;
}) {
  const visual = project.visual ?? {};
  const name = project.slug + " " + project.title;
  const automatic = visual.generated
    ? "AI · " + visual.generated.name
    : "Auto · " + models[matchModel(name)];
  return (
    <section className="symbol-editor">
      <strong>3D project model</strong>
      <p>
        New projects get an AI model with the draft. On first publish, Studio sends the title,
        headline, description and tags to Groq if no model is set. Choose a preset to skip this
        step.
      </p>
      <div className="symbol-controls">
        <ProjectSymbol name={name} visual={project.visual} />
        <div>
          <ChoiceMenu
            label="3D model"
            variant="entry"
            value={visual.model ?? "auto"}
            options={[
              { value: "auto", label: automatic },
              ...Object.entries(models).map(([value, label]) => ({ value, label })),
            ]}
            onChange={(v) =>
              onChange({ ...visual, model: v === "auto" ? undefined : (v as Visual["model"]) })
            }
          />
          <label>
            Accent color
            <input
              aria-label="Model color"
              type="color"
              value={visual.color ?? "#12c98c"}
              onChange={(e) => onChange({ ...visual, color: e.target.value })}
            />
          </label>
          <label>
            Rotation · {visual.angle ?? 0}°
            <input
              aria-label="Model rotation"
              type="range"
              min={-45}
              max={45}
              value={visual.angle ?? 0}
              onChange={(e) => onChange({ ...visual, angle: e.target.valueAsNumber })}
            />
          </label>
        </div>
      </div>
      <button disabled={!connected || !project.title.trim()} onClick={generate}>
        {visual.generated ? "Regenerate" : "Generate"} 3D model
      </button>
      <button onClick={() => onChange({ generated: visual.generated })}>Reset style</button>
    </section>
  );
}
