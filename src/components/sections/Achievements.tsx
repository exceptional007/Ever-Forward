import { usePortfolio } from "@/data/content";

export function Achievements() {
  const { achievements, certifications } = usePortfolio();
  return (
    <section id="achievements" className="editorial-section" aria-labelledby="awards-heading">
      <div className="editorial-heading">
        <div>
          <p className="eyebrow">04 / RECOGNITION</p>
          <h2 id="awards-heading">Achievements</h2>
        </div>
      </div>
      <div className="award-list">
        {achievements.map((award) => (
          <div className="award-row" key={award.title}>
            <span className="eyebrow">{award.award}</span>
            <details>
              <summary>{award.title}</summary>
              {award.detail}
            </details>
            <span className="eyebrow">{award.period}</span>
          </div>
        ))}
      </div>
      {certifications.length > 0 && <h3 className="mobile-cert-title md:hidden">Certifications</h3>}
      <div className="cert-line">
        {certifications.map((c, i) => (
          <details key={i}>
            <summary>{c.title}</summary>
            {c.issuer} · {c.period}
            <p>{c.detail}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
