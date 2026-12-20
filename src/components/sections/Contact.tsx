import { usePortfolio } from "@/data/content";
import { ArrowUpRight } from "lucide-react";

export function Contact() {
  const { profile } = usePortfolio();
  return (
    <section
      id="contact"
      className="editorial-section contact-editorial"
      aria-labelledby="contact-heading"
    >
      <p className="eyebrow">06 / WHAT’S NEXT</p>
      <h2 id="contact-heading">Get in touch</h2>
      <a className="contact-email" href={`mailto:${profile.email}`}>
        {profile.email}
        <ArrowUpRight />
      </a>
      <div className="contact-bottom">
        <a href={`tel:${profile.phone.replaceAll(" ", "")}`}>{profile.phone}</a>
        <div>
          <a href={profile.socials.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a href={profile.socials.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a href={profile.socials.leetcode} target="_blank" rel="noreferrer">
            LeetCode ↗
          </a>
        </div>
      </div>
    </section>
  );
}
