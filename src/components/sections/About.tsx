import { usePortfolio } from "@/data/content";
export function About() {
  const { profile, education } = usePortfolio();
  return (
    <section id="about" className="editorial-section about-layout" aria-labelledby="about-heading">
      <div>
        <p className="eyebrow">05 / ABOUT</p>
        <h2 id="about-heading">About me</h2>
        <p className="about-copy">{profile.longSummary}</p>
        <p className="about-note">{profile.focus}</p>
      </div>
      <div className="education-list">
        {education.map((e, i) => (
          <div key={i}>
            <span className="eyebrow">{e.period}</span>
            <h3>{e.school}</h3>
            <p>{e.degree}</p>
            <strong>{e.result}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
