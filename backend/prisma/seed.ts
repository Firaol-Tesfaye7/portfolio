// Initial portfolio content, summarised from each repository's own notes (reviewed December 2026).
// Projects are created as drafts unless SEED_PUBLISH=true. Existing projects are never overwritten.
import { PrismaClient, type ProjectStatus } from '@prisma/client';

const db = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

interface Seed {
  title: string;
  repo: string;
  category: string;
  status: ProjectStatus;
  featured: boolean;
  summary: string;
  limitations: string;
  technologies: string[];
}

const projects: Seed[] = [
  {
    title: 'Pathfinder',
    repo: 'Pathfinder',
    category: 'Cybersecurity',
    status: 'COMPLETED',
    featured: true,
    summary: 'A read-only analyzer that finds modeled multi-step AWS IAM permission paths from a JSON description of an environment.',
    limitations: 'Implements a subset of AWS IAM. It does not scan a live account. An allowed result does not guarantee live access, and no finding does not prove safety.',
    technologies: ['Python'],
  },
  {
    title: 'Clinic Appointment and Emergency Triage System',
    repo: 'Clinic-Appointment-Management-and-Emergency-Triage-System',
    category: 'Full-Stack Applications',
    status: 'ACADEMIC',
    featured: true,
    summary: 'A web application for clinic appointments and emergency triage with roles for patients, receptionists, triage nurses, doctors and administrators.',
    limitations: 'Not verified against a real SQL Server or by browser automation. Triage thresholds are placeholders without medical approval.',
    technologies: ['C#', 'ASP.NET Core', 'SQL Server', 'SignalR'],
  },
  {
    title: 'Face Mask Detection',
    repo: 'Face-Mask-Detection',
    category: 'Artificial Intelligence',
    status: 'COMPLETED',
    featured: true,
    summary: 'Finds faces in a photo or webcam view and classifies each as with or without a mask.',
    limitations: 'Test scores may be slightly optimistic because near-copies may cross dataset splits. Live webcam was tested with a fake camera only. Docker files are untested.',
    technologies: ['Python', 'FastAPI', 'Next.js', 'OpenCV'],
  },
  {
    title: 'CyberLog Analyzer',
    repo: 'CyberLog-Analyzer',
    category: 'Cybersecurity',
    status: 'IN_PROGRESS',
    featured: false,
    summary: 'A log analysis tool that parses uploaded logs, applies detection rules and tracks incidents in a web dashboard.',
    limitations: 'Full system integration is not yet verified. There is no authentication, so it must not be exposed to a network.',
    technologies: ['C', 'Flex', 'Python', 'Flask', 'SQLite'],
  },
  {
    title: 'Typeprint',
    repo: 'Typeprint',
    category: 'Desktop Applications',
    status: 'COMPLETED',
    featured: false,
    summary: 'A desktop typing analyzer that records typing tests and draws a typing fingerprint.',
    limitations: 'Tested on Linux only. The fingerprint is not a biometric identifier. The local database is not encrypted.',
    technologies: ['Go', 'SQLite', 'JavaScript'],
  },
];

async function main() {
  const publishState = process.env.SEED_PUBLISH === 'true' ? 'PUBLISHED' : 'DRAFT';
  for (const p of projects) {
    const slug = slugify(p.title);
    await db.project.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        title: p.title,
        summary: p.summary,
        status: p.status,
        featured: p.featured,
        publishState,
        repositoryUrl: `https://github.com/Firaol-Tesfaye7/${p.repo}`,
        category: {
          connectOrCreate: { where: { slug: slugify(p.category) }, create: { slug: slugify(p.category), name: p.category } },
        },
        sections: { create: { kind: 'limitations', body: p.limitations } },
        technologies: {
          create: p.technologies.map((name) => ({
            technology: { connectOrCreate: { where: { slug: slugify(name) }, create: { slug: slugify(name), name } } },
          })),
        },
      },
    });
  }
  console.log(`Seeded ${projects.length} projects (new ones as ${publishState}).`);
}

main().finally(() => db.$disconnect());
