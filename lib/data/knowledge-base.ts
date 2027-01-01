import {
  aiWorkflow,
  education,
  experience,
  profile,
  projects,
  skillCategories,
  workingWithMe,
  type ExperienceEntry,
  type PersonalProject,
} from "./resume";

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

function renderRole({ title, company, via, location, startDate, endDate, projects }: ExperienceEntry) {
  const work = projects.map(({ name, description, responsibilities, tech }) =>
    [
      `**${name}:** ${description}`,
      responsibilities && `Responsibilities: ${responsibilities}`,
      `Tech: ${tech.join(", ")}`,
    ]
      .filter(Boolean)
      .join(" "),
  );
  return `### ${title}, ${company}${via ? ` (through ${via})` : ""}
${location}, ${startDate} to ${endDate}
${list(work)}`;
}

function renderProject({ title, year, description, tech, caseStudy }: PersonalProject) {
  const study =
    caseStudy &&
    `
- The problem: ${caseStudy.problem}
- What Ahmed built: ${caseStudy.built}
${list(caseStudy.decisions.map(({ name, text }) => `Key decision, ${name}: ${text}`))}
- ${caseStudy.closingLabel}: ${caseStudy.closing}`;
  return `### ${title} (${year})
${description}
Tech: ${tech.join(", ")}${study ?? ""}`;
}

/** The whole résumé as one markdown document, for the chat's system prompt. */
export function renderKnowledgeBaseMarkdown(): string {
  return `# ${profile.name}

## Profile
- Title: ${profile.title}
- Tagline: ${profile.tagline}
- Email: ${profile.email}
- LinkedIn: ${profile.linkedinUrl}
- GitHub: ${profile.githubUrl}
- GitLab: ${profile.gitlabUrl}
- Ignitra: ${profile.ignitraUrl}

## About, in Ahmed’s words
${profile.about.join("\n\n")}

## ${workingWithMe.title}, in Ahmed’s words
${list(workingWithMe.items.map(({ label, text }) => `${label}: ${text}`))}

## ${aiWorkflow.title}, in Ahmed’s words
${aiWorkflow.intro}
${list(aiWorkflow.steps.map(({ name, description }) => `${name}: ${description}`))}
${aiWorkflow.outcome}

## Skills
${list(skillCategories.map(({ label, skills }) => `${label}: ${skills.join(", ")}`))}

## Experience, newest first
${experience.map(renderRole).join("\n\n")}

## Projects
${projects.map(renderProject).join("\n\n")}

## Education
${education.degree}, ${education.institution}, ${education.location} (${education.startDate} to ${education.endDate})
`;
}
