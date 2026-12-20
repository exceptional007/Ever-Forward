import { usePortfolio } from "@/data/content";

import { SkillIcon } from "@/components/common/SkillIcon";
export function Skills() {
  const { skillGroups } = usePortfolio();
  return (
    <section id="skills" className="editorial-section" aria-labelledby="skills-heading">
      <div className="editorial-heading">
        <div>
          <p className="eyebrow">03 / TOOLKIT</p>
          <h2 id="skills-heading">Tech stack</h2>
        </div>
      </div>
      <div className="stack-rows">
        {skillGroups.map((group) => (
          <div className="stack-row" key={group.category}>
            <h3>{group.category}</h3>
            <div>
              {group.items.map((item) => (
                <SkillIcon key={item.name} name={item.name} showLabel size="sm" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
