import type { ReactNode } from "react";
import { aiWorkflow, education, profile, projects, skillCategories } from "@/lib/data/resume";
import { stations } from "@/lib/data/stations";

function Heading({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <>
      <div className="kicker">{kicker}</div>
      <h2 className="title">{children}</h2>
    </>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <div className="tags">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}

interface StoryProps {
  name?: string;
  description: string;
  responsibilities?: string;
  tech: string[];
}

function Story({ name, description, responsibilities, tech }: StoryProps) {
  return (
    <article className="story">
      {name && <h3>{name}</h3>}
      <p>{description}</p>
      {responsibilities && (
        <>
          <strong className="mark">Responsibilities</strong>
          <p>{responsibilities}</p>
        </>
      )}
      <Tags items={tech} />
    </article>
  );
}

export function AboutView({ onExplore }: { onExplore: () => void }) {
  return (
    <>
      <Heading kicker={`${profile.name} · ${profile.title}`}>
        You can call me <em>{profile.nickname}.</em>
      </Heading>
      <div id="about">
        {profile.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          I’m also the founder of{" "}
          <a href={profile.ignitraUrl} target="_blank" rel="noopener">
            Ignitra
          </a>
          , an AI-native Next.js SaaS boilerplate.
        </p>
        <button type="button" id="explore" onClick={onExplore}>
          Explore my experience →
        </button>
        <article className="story">
          <h3>{aiWorkflow.title}</h3>
          <p>{aiWorkflow.intro}</p>
          <ol>
            {aiWorkflow.steps.map(({ name, description }) => (
              <li key={name}>
                <strong>{name}:</strong> {description}
              </li>
            ))}
          </ol>
          <p>{aiWorkflow.outcome}</p>
        </article>
        <article className="story">
          <h3>Get in touch</h3>
          <p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <br />
            <a href={`tel:${profile.phone}`}>{profile.phone}</a>
          </p>
          <div className="contactLinks">
            <a href={profile.linkedinUrl}>LinkedIn</a>
            <a href={profile.githubUrl}>GitHub</a>
            <a href={profile.gitlabUrl}>GitLab</a>
            <a href={profile.ignitraUrl}>Ignitra</a>
          </div>
        </article>
        <article className="story">
          <h3>Education</h3>
          <p>
            {education.degree}
            <br />
            {education.institution} · {education.location}
            <br />
            {education.startDate} – {education.endDate}
          </p>
        </article>
      </div>
    </>
  );
}

export function ExperienceView({ index, onTune }: { index: number; onTune: (channel: number) => void }) {
  const station = stations[index];
  const next = stations[(index + 1) % stations.length];
  return (
    <>
      <Heading
        kicker={`CH 0${index + 1} / 0${stations.length} \u00a0 · \u00a0 ${station.startDate} – ${station.endDate}`}
      >
        {station.company}
      </Heading>
      <div className="position">
        {station.title}
        {station.via && ` via ${station.via}`} · {station.location}
      </div>
      {station.projects.map((project) => (
        <Story key={project.name} {...project} />
      ))}
      <div className="flip">
        <button type="button" onClick={() => onTune(index - 1)}>
          ← Previous role
        </button>
        <button type="button" onClick={() => onTune(index + 1)}>
          Next role · {next.company} →
        </button>
      </div>
    </>
  );
}

export function SkillsView() {
  return (
    <>
      <Heading kicker="Technical skills">Tools & technologies</Heading>
      {skillCategories.map(({ label, skills }) => (
        <section className="story" key={label}>
          <h3>{label}</h3>
          <Tags items={skills} />
        </section>
      ))}
    </>
  );
}

export function ProjectsView() {
  return (
    <>
      <Heading kicker="Selected projects">Project archive</Heading>
      {projects.map(({ title, year, description, tech }, index) => (
        <details key={title} open={index === 0}>
          <summary>
            <span className="mark">{year}</span>
            {title}
          </summary>
          <Story description={description} tech={tech} />
        </details>
      ))}
    </>
  );
}
