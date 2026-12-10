import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects, team } from "@/lib/content";

export function PortfolioVisual({
  image,
  name,
  format,
  priority = false,
}: {
  image: string;
  name: string;
  format: string;
  priority?: boolean;
}) {
  return (
    <div className={`portfolio-visual portfolio-${format.toLowerCase()}`}>
      <Image
        src={image}
        alt={`${name} project interface`}
        fill
        sizes="(max-width: 720px) 88vw, 44vw"
        priority={priority}
      />
    </div>
  );
}

export function PortfolioGrid() {
  return (
    <div className="project-grid portfolio-grid">
      {projects.map((project, index) => (
        <Link
          href={`/work/${project.slug}`}
          className="project-card reveal"
          data-category={project.filter}
          key={project.slug}
        >
          <div className="project-art">
            <PortfolioVisual
              image={project.cover}
              name={project.name}
              format={project.filter}
              priority={index < 2}
            />
            <span className="project-open" aria-hidden="true">
              <ArrowUpRight />
            </span>
          </div>
          <div className="project-caption">
            <h3>
              {project.name}
              <sup>{String(index + 1).padStart(2, "0")}</sup>
            </h3>
            <p>{project.tag}</p>
            <ArrowUpRight aria-hidden="true" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export function TeamGrid() {
  return (
    <div className="team-grid">
      {team.map((member) => (
        <article className="team-card" key={member.name}>
          <div className="team-copy">
            <span>{member.initials}</span>
            <h3>{member.name}</h3>
            <strong>{member.role}</strong>
            <p>{member.focus}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
