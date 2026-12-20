import { usePortfolio } from "@/data/content";
import { ArrowDownRight, ArrowUpRight, Github, Linkedin } from "lucide-react";

export function Hero() {
  const { profile, stats } = usePortfolio();
  return (
    <section id="hero" className="editorial-hero" aria-labelledby="hero-heading">
      <div className="hero-topline">
        <span className="eyebrow">{profile.name}</span>
        <span className="eyebrow hero-location">{profile.location}</span>
      </div>
      <div className="hero-composition">
        <div>
          <p className="hero-role">{profile.role}</p>
          <h1 id="hero-heading">
            <span className="hero-line hero-line-primary">{profile.tagline}</span>
          </h1>
          <p className="hero-caption">{profile.summary}</p>
          <div className="editorial-actions">
            <a className="primary-action" href="#projects">
              View work <ArrowDownRight size={17} />
            </a>
            <a className="text-action" href={profile.resume} target="_blank" rel="noreferrer">
              Resume <ArrowUpRight size={16} />
            </a>
            <a aria-label="GitHub" href={profile.socials.github} target="_blank" rel="noreferrer">
              <Github size={19} />
            </a>
            <a
              aria-label="LinkedIn"
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <Linkedin size={19} />
            </a>
          </div>
        </div>
        <figure className="portrait">
          <img
            src={profile.avatar}
            alt={profile.name}
            width="420"
            height="520"
            fetchPriority="high"
          />
        </figure>
      </div>
      <div className="hero-baseline">
        <p>
          <span className="availability-dot" />
          {profile.availability}
        </p>
        <a href="#projects">
          SCROLL TO EXPLORE <ArrowDownRight size={15} />
        </a>
      </div>
      <div className="proof-strip">
        {stats.map(({ value, label }) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
