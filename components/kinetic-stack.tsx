"use client";

import { Sparkles } from "lucide-react";

const TOOLS = [
  "React",
  "Next.js",
  "Flutter",
  "Laravel",
  "Node.js",
  "AWS",
  "PostgreSQL",
  "Docker",
] as const;

export function KineticStack() {
  return (
    <section className="k-stack-strip" aria-label="Our technology toolkit">
      <div className="k-stack-label">
        <span>THE RIGHT TOOLS.</span>
        <b>FOR YOUR NEXT CHAPTER.</b>
      </div>

      <div className="k-marquee-mask">
        <div className="k-marquee-track">
          {[0, 1].map((dup) => (
            <div className="k-marquee-group" key={dup} aria-hidden={dup === 1}>
              {TOOLS.map((tool) => (
                <span className="k-tool-pill" key={`${dup}-${tool}`}>
                  <Sparkles size={13} aria-hidden="true" />
                  <span>{tool}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
