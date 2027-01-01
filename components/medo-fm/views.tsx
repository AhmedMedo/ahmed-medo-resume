import { Fragment, type ReactNode } from "react";
import {
  aiWorkflow,
  education,
  profile,
  projects,
  skillCategories,
  workingWithMe,
  type CaseStudy,
} from "@/lib/data/resume";
import { stations } from "@/lib/data/stations";

export function Heading({ kicker, children }: { kicker: string; children: ReactNode }) {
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

function CaseStudyStory({ caseStudy, tech }: { caseStudy: CaseStudy; tech: string[] }) {
  const { problem, built, decisions, closingLabel, closing } = caseStudy;
  return (
    <article className="story">
      <strong className="mark">The problem</strong>
      <p>{problem}</p>
      <strong className="mark">What I built</strong>
      <p>{built}</p>
      <strong className="mark">{decisions.length === 1 ? "Key decision" : "Key decisions"}</strong>
      <ul>
        {decisions.map(({ name, text }) => (
          <li key={name}>
            <strong>{name}:</strong> {text}
          </li>
        ))}
      </ul>
      <strong className="mark">{closingLabel}</strong>
      <p>{closing}</p>
      <Tags items={tech} />
    </article>
  );
}

interface AboutViewProps {
  onExplore: () => void;
  onReadCaseStudies: () => void;
}

export function AboutView({ onExplore, onReadCaseStudies }: AboutViewProps) {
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
        <button type="button" id="readCaseStudies" onClick={onReadCaseStudies}>
          Read the case studies →
        </button>
        <article className="story">
          <h3>{workingWithMe.title}</h3>
          <dl>
            {workingWithMe.items.map(({ label, text }) => (
              <Fragment key={label}>
                <dt className="mark">{label}</dt>
                <dd>{text}</dd>
              </Fragment>
            ))}
          </dl>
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
      {projects.map(({ title, year, description, tech, caseStudy }) => (
        <details key={title} open={Boolean(caseStudy)}>
          <summary>
            <span className="mark">{year}</span>
            {title}
            {caseStudy && <span className="badge">Case study</span>}
          </summary>
          {caseStudy ? (
            <CaseStudyStory caseStudy={caseStudy} tech={tech} />
          ) : (
            <Story description={description} tech={tech} />
          )}
        </details>
      ))}
    </>
  );
}
