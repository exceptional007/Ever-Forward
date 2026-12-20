import { previewImage } from "@/lib/preview-image";
import { usePortfolio } from "@/data/content";

export function Experience() {
  const { experiences } = usePortfolio();
  return (
    <section id="experience" className="editorial-section" aria-labelledby="experience-heading">
      <div className="editorial-heading">
        <div>
          <p className="eyebrow">02 / EXPERIENCE</p>
          <h2 id="experience-heading">Experience</h2>
        </div>
      </div>
      <div className="experience-list">
        {experiences.map((job, index) => (
          <article key={index} className="experience-row">
            <div className="experience-date">
              <span>{job.period}</span>
              <span>{job.location}</span>
            </div>
            <div>
              <div className="company-line">
                {job.logo && <img src={previewImage(job.logo)} alt="" width="28" height="28" />}
                <span>{job.company}</span>
              </div>
              <h3>{job.role}</h3>
              <p className="work-description">{job.summary}</p>
              <div className="work-stack">
                {job.stack.slice(0, 5).map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
