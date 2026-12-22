import { RotatingTagline } from "./RotatingTagline";
import { previewImage } from "@/lib/preview-image";
import { usePortfolio } from "@/data/content";
import { ArrowDownRight, ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";

export function Hero() {
  const { profile, stats } = usePortfolio();
  return (
    <section id="hero" className="editorial-hero" aria-labelledby="hero-heading">
      <div className="hero-topline">
        <span className="eyebrow">{profile.name}</span>
        <span className="eyebrow hero-location">{profile.location}</span>
      </div>
      <div className="hero-composition">
        <div className="hero-intro">
          <p className="hero-role">{profile.role}</p>
          <h1 id="hero-heading">
            <span className="hero-line hero-line-primary">
              {/^building intelligent systems\.?$/i.test(profile.tagline.trim()) ? (
                <RotatingTagline />
              ) : profile.tagline.endsWith(".") ? (
                <>
                  {profile.tagline.slice(0, -1)}
                  <span className="hero-period">.</span>
                </>
              ) : (
                profile.tagline
              )}
            </span>
          </h1>
          <p className="hero-caption">{profile.summary}</p>
          <div className="editorial-actions">
            <a className="primary-action" href="#projects">
              View work <ArrowDownRight size={17} />
            </a>
            <a className="text-action" href={profile.resume} target="_blank" rel="noreferrer">
              Resume <ArrowUpRight size={16} />
            </a>
            <div className="hero-social">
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
              <a className="md:hidden" href={"mailto:" + profile.email} aria-label="Email">
                <Mail size={19} />
              </a>
            </div>
          </div>
        </div>
        <figure className="portrait">
          <svg
            aria-hidden
            className="portrait-wave md:hidden"
            viewBox="0 0 420 180"
            preserveAspectRatio="none"
            fill="none"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <path
                key={i}
                d={`M -10 ${52 + i * 4} C 65 ${188 - i * 6}, 98 ${8 + i * 3}, 205 89 S 340 ${191 - i * 6}, 430 ${35 + i * 4}`}
                stroke="currentColor"
                strokeDasharray="0.4 4"
                strokeLinecap="round"
                strokeWidth="1.35"
              />
            ))}
          </svg>
          <img
            src={previewImage(profile.avatar)}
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
