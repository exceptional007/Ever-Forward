import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/data/content";
import { ArrowUpRight, Check, CodeXml, Copy, Github, Linkedin, Phone } from "lucide-react";
import { ContactArt } from "@/components/animations/ContactArt";

export function Contact() {
  const { profile } = usePortfolio();
  const [feedback, setFeedback] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const email = useRef<HTMLAnchorElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setFeedback("Copied");
    } catch {
      const selection = window.getSelection();
      if (email.current && selection) {
        const range = document.createRange();
        range.selectNodeContents(email.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setFeedback("Copy manually");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(""), 2500);
  };
  return (
    <section
      id="contact"
      className="editorial-section contact-editorial"
      aria-labelledby="contact-heading"
    >
      <div className="contact-panel">
        <ContactArt kind="letter" />
        <div className="contact-intro">
          <p className="eyebrow">06 / CONTACT</p>
          <h2 id="contact-heading">
            Get in touch<span>.</span>
          </h2>
          {profile.availability && <p className="contact-status">{profile.availability}</p>}
        </div>
        <div className="contact-address">
          <a className="contact-email" ref={email} href={"mailto:" + profile.email}>
            {profile.email}
            <ArrowUpRight aria-hidden />
          </a>
          <button onClick={copy} aria-label="Copy email address" title="Copy email address">
            {feedback === "Copied" ? <Check size={18} /> : <Copy size={18} />}
          </button>
          <span role="status">{feedback}</span>
        </div>
        <div className="contact-bottom">
          {profile.phone && (
            <a href={"tel:" + profile.phone.replaceAll(" ", "")}>
              <Phone size={17} />
              {profile.phone}
            </a>
          )}
          <div>
            {(
              [
                ["GitHub", profile.socials.github, Github],
                ["LinkedIn", profile.socials.linkedin, Linkedin],
                ["LeetCode", profile.socials.leetcode, CodeXml],
              ] as const
            ).map(([label, href, Icon]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer">
                <Icon size={17} />
                {label}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
