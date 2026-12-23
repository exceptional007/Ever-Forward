import { useState } from "react";
import { Reorder, useDragControls, MotionConfig } from "motion/react";
import { ArrowDown, ArrowUp, GripVertical, ImageIcon, Minus, Plus } from "lucide-react";
import type { Content } from "@/data/content";
import { previewImage } from "@/lib/preview-image";
import "./showcase.css";

type Projects = Content["projects"];
type Project = Projects[number];
type Props = {
  projects: Projects;
  onChange: (projects: Projects) => void;
  onEdit: (slug: string) => void;
};

function Summary({ project, onEdit }: { project: Project; onEdit: Props["onEdit"] }) {
  const [failed, fail] = useState(false);
  return (
    <button
      className="show-summary"
      onClick={() => onEdit(project.slug)}
      title="Edit project"
      aria-label={"Edit " + project.title}
    >
      {project.image && !failed ? (
        <img
          alt=""
          draggable={false}
          src={previewImage(project.image)}
          onError={() => fail(true)}
        />
      ) : (
        <ImageIcon />
      )}
      <span>
        {project.title || "Untitled project"}
        <small>{project.tagline || project.period}</small>
      </span>
    </button>
  );
}

function RankedProject({
  project,
  rank,
  total,
  onEdit,
  move,
  remove,
}: {
  project: Project;
  rank: number;
  total: number;
  onEdit: Props["onEdit"];
  move: (to: number) => void;
  remove: () => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={project}
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      className="show-row"
      whileDrag={{ zIndex: 2, boxShadow: "0 10px 26px #0008", borderColor: "#70f6bd" }}
    >
      <span
        className="show-grip"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (!event.currentTarget.closest("fieldset:disabled")) controls.start(event);
        }}
      >
        <GripVertical />
        {String(rank + 1).padStart(2, "0")}
      </span>
      <Summary project={project} onEdit={onEdit} />
      <div className="show-tools">
        <button
          disabled={!rank}
          aria-label={"Move " + project.title + " up"}
          onClick={() => move(rank - 1)}
        >
          <ArrowUp />
        </button>
        <button
          disabled={rank === total - 1}
          aria-label={"Move " + project.title + " down"}
          onClick={() => move(rank + 1)}
        >
          <ArrowDown />
        </button>
        <button aria-label={"Remove " + project.title + " from Selected Work"} onClick={remove}>
          <Minus />
          Remove
        </button>
      </div>
    </Reorder.Item>
  );
}

export function ProjectShowcase({ projects, onChange, onEdit }: Props) {
  const selected = projects.filter((p) => p.featured);
  const available = projects.filter((p) => !p.featured);
  const [announcement, announce] = useState("");
  function arrange(next: Projects, order = projects) {
    // Replace only featured slots, preserving every other project's relative position.
    let index = 0;
    onChange(order.map((p) => (p.featured ? next[index++]! : p)));
  }
  function move(rank: number, to: number) {
    const next = selected.slice();
    const project = next.splice(rank, 1)[0]!;
    next.splice(to, 0, project);
    arrange(next);
    announce(project.title + " moved to position " + (to + 1));
  }
  function toggle(project: Project) {
    const changed = { ...project, featured: !project.featured };
    const order = projects.map((p) => (p === project ? changed : p));
    if (changed.featured) arrange([...selected, changed], order);
    else onChange(order);
    announce(
      project.title +
        (changed.featured ? " added to Selected Work" : " removed from Selected Work"),
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="show-list">
        <div className="show-label">
          <h2>Selected Work</h2>
          <span>
            {selected.length} of {projects.length}
          </span>
        </div>
        <p>
          Drag the numbers or use the arrows to set the order on your portfolio and CV. Select a
          title to edit it.
        </p>
        <span className="sr-only" role="status">
          {announcement}
        </span>
        {selected.length ? (
          <Reorder.Group
            axis="y"
            values={selected}
            onReorder={(next) => arrange(next)}
            aria-label="Selected Work"
          >
            {selected.map((p, i) => (
              <RankedProject
                key={p.slug}
                project={p}
                rank={i}
                total={selected.length}
                move={(to) => move(i, to)}
                remove={() => toggle(p)}
                onEdit={onEdit}
              />
            ))}
          </Reorder.Group>
        ) : (
          <p className="show-empty">
            {projects.length
              ? "No featured projects. Visitors will see all projects until you add a selection."
              : "Create your first project in Projects to start your showcase."}
          </p>
        )}
        <div className="show-label">
          <h2>Other projects</h2>
          <span>{available.length}</span>
        </div>
        <p>
          These projects stay visible under All. Add one to place it at the end of Selected Work.
        </p>
        <ul aria-label="Other projects">
          {available.map((p) => (
            <li className="show-row" key={p.slug}>
              <Summary project={p} onEdit={onEdit} />
              <button aria-label={"Add " + p.title + " to Selected Work"} onClick={() => toggle(p)}>
                <Plus />
                Add
              </button>
            </li>
          ))}
        </ul>
        {!available.length && projects.length > 0 && (
          <p className="show-empty">All projects are in Selected Work.</p>
        )}
      </div>
    </MotionConfig>
  );
}
