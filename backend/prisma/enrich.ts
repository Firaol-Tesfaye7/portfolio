/**
 * Phase 3 enrichment script.
 * - Publishes the five seeded projects.
 * - Adds detailed ProjectSection rows (problem, objectives, features, architecture,
 *   challenges, decisions, limitations, future) from verified README / PROJECT_ANALYSIS content.
 * - Adds Skill categories and skills.
 * - Adds JourneyMilestone rows.
 * - Upserts the Profile row.
 * Run: tsx --env-file=.env prisma/enrich.ts
 */
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

/* ─── helpers ─────────────────────────────────────────────────────────────── */
const slugify = (s: string) =>
  s.toLowerCase().replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function upsertSection(projectId: string, kind: string, body: string, sortOrder: number) {
  await db.projectSection.upsert({
    where: { projectId_kind: { projectId, kind } },
    update: { body, sortOrder },
    create: { projectId, kind, body, sortOrder },
  });
}

/* ─── publish all five projects ───────────────────────────────────────────── */
async function publishProjects() {
  await db.project.updateMany({ data: { publishState: 'PUBLISHED' } });
  console.log('✔ All projects set to PUBLISHED');
}

/* ─── add detailed sections ──────────────────────────────────────────────── */
async function enrichSections() {
  const projects: Record<string, {
    problem: string; objectives: string; features: string;
    architecture: string; challenges: string; decisions: string;
    limitations: string; future: string;
  }> = {
    pathfinder: {
      problem:
        'Understanding what an AWS identity can actually access — and through which chain of IAM permissions — requires evaluating dozens of overlapping policy types simultaneously. Manual review is error-prone and slow for large environments.',
      objectives:
        'Build a read-only, offline tool that maps multi-step IAM permission paths to sensitive resources from a JSON description of an AWS environment, without connecting to a live account.',
      features:
        '- IAM analysis covering identity, group, resource, and trust policies\n- Permission evaluation: Explicit Deny, permission boundaries, SCPs, RCPs, cross-account authorization\n- Condition support: StringEquals, StringNotEquals, StringLike, Bool\n- Privilege escalation paths: AssumeRole, trust modification, access keys, console passwords, policy modification, group membership, PassRole via Lambda\n- What-If analysis: re-evaluate access after excluding a specific policy statement\n- Risk scoring: sensitivity × 20, −5 per extra hop, −25 if unresolved\n- HTML and CSV reporting\n- Scan history with compare and investigate tools\n- Local browser-based dashboard\n- Optional AWS Policy Simulator comparison',
      architecture:
        'Single-host Python application. The environment is loaded from a JSON file and held in memory. A graph of principals, resources, and trust relationships is built. A recursive path-finder traverses the graph applying the IAM authorization rules at each step. Results are written to a local SQLite history store. A local HTTP server (server.py) serves the dashboard and report pages. No AWS API calls are made.',
      challenges:
        'AWS IAM authorization is not a simple allow/deny table. Permission boundaries, SCPs, RCPs, and cross-account trust interact in ways that are order-dependent and context-sensitive. Modeling enough of this subset accurately — without connecting to AWS — required careful study of the IAM reference documentation and iterative refinement against known test cases.',
      decisions:
        '- Python standard library only: no third-party dependencies to manage or audit\n- Read-only analysis: the tool never modifies any resource or calls any mutating API\n- JSON input model: makes the environment portable and version-controllable\n- Local dashboard: results stay on the analyst\'s machine\n- Risk score is a heuristic: clearly labeled as a project-specific scoring system, not an AWS standard',
      limitations:
        'PATHFINDER implements only a subset of AWS IAM. It does not model session policies, most service-specific PassRole scenarios, federated principals (except Lambda), MFA device changes, KMS key policies, S3 Block Public Access, ACLs, VPC endpoint policies, SCP exemptions, or several other authorization mechanisms.\n\nAn ALLOWED result does not guarantee live AWS access. No finding does not prove that no attack path exists. Unresolved results require manual investigation. Evaluation labels are developer-authored and have not been independently verified against AWS.',
      future:
        '- Expand IAM condition operator coverage\n- Add session policy modeling\n- Support resource-based policy evaluation for more service types\n- Automated regression tests against AWS Policy Simulator output',
    },
    'clinic-appointment-and-emergency-triage-system': {
      problem:
        'Clinic workflows — patient registration, appointment scheduling, emergency triage, nurse assignment, and doctor consultation — are managed through disconnected manual processes, causing delays, errors, and poor coordination during emergencies.',
      objectives:
        'Develop a web application that centralizes clinic operations across five roles (Patient, Receptionist, Triage Nurse, Doctor, Admin) with real-time notifications and a structured triage workflow.',
      features:
        '- Role-based access control: Patient, Receptionist, Triage Nurse, Doctor, Administrator\n- Patient registration and appointment management\n- Emergency triage with priority scoring and nurse assignment\n- Real-time SignalR notifications for critical triage events\n- Consultation record management\n- Clinical audit logging for all sensitive operations\n- Workload limits and concurrency protection for nurse assignments\n- Unread notification tracking\n- Admin panel: departments, services, fees, staff management\n- Email verification and password reset via SMTP',
      architecture:
        'ASP.NET Core MVC application (.NET 10) with Entity Framework Core and SQL Server. Authentication and authorization use ASP.NET Core Identity with custom role policies. Real-time features are implemented with SignalR. The authorization pipeline is tested with a self-contained test runner that exercises every controller action across every role.',
      challenges:
        '- Designing a triage priority system that is safe to implement without medical domain expertise: placeholders are clearly identified\n- Handling concurrent nurse assignments without double-booking: addressed with optimistic concurrency and workload limits\n- Testing the full authorization matrix (every controller action × every role) without an external test framework',
      decisions:
        '- ASP.NET Core Identity for authentication: mature, battle-tested, integrates with the MVC pipeline\n- SignalR for real-time triage alerts: built into the .NET ecosystem, no extra infrastructure\n- SQL scripts alongside EF migrations: reviewable, idempotent upgrade path for production\n- Bootstrap admin via environment variable: first-run only, clearly documented for removal',
      limitations:
        'This is an academic software engineering project. The system has not been validated against real clinical workflows. Triage thresholds and priority scoring are placeholders without medical approval. Tests that require a live SQL Server connection are excluded from the automated suite. The application has not been deployed to production.',
      future:
        '- Medical professional review of triage thresholds\n- Integration tests with a real SQL Server in CI\n- Patient-facing appointment portal\n- Reporting and analytics dashboard',
    },
    'face-mask-detection': {
      problem:
        'Detecting whether people in images or video frames are wearing face masks is a computer vision task with practical applications in public health monitoring. The challenge is building an end-to-end pipeline — face detection, classification, and a web interface — that works reliably across varied lighting conditions.',
      objectives:
        'Build a complete pipeline: a CNN trained from scratch for mask/no-mask classification, a face detector for localization, a FastAPI backend, and a Next.js frontend with photo and live-webcam modes.',
      features:
        '- CNN classifier (3 conv layers, BatchNorm, Dropout) trained from scratch\n- OpenCV ResNet-10 SSD face detector: 94.2% detection rate on validation set\n- Multiple-face detection with bounding boxes and confidence labels\n- Lighting robustness: simulated dark, over-exposed, backlit, colour-cast, blurred, noisy, low-resolution conditions\n- FastAPI backend with compiled tf.function inference (4.2 ms per face, median)\n- Next.js 14 frontend: photo upload and live webcam tabs\n- 29 pytest tests covering preprocessing, whole-image API, and detection pipeline\n- Whole-image test accuracy: 94.67% (600-image held-out test set, public dataset)',
      architecture:
        'FastAPI Python backend serves two endpoints: POST /predict-image (whole-image classification) and POST /detect-faces (face detection + per-face classification). The face detector uses OpenCV ResNet-10 SSD. Detected faces are cropped with a 0.4 margin, preprocessed to 200×200 RGB, and classified in a single batch by a compiled tf.function. The Next.js frontend communicates with the backend over HTTP and streams webcam frames via browser APIs.',
      challenges:
        '- Masked faces are found less reliably than unmasked (89.0% vs 99.7% detection rate) because masks change facial structure\n- Very dark images caused large accuracy drops in the baseline (53.2% at 0.2× brightness); addressed by training with strong lighting augmentation\n- Choosing the crop margin required a two-stage grid search: the initial 0–0.4 grid ended at its edge, requiring extension to 1.0\n- Pre-augmented images in the dataset mean test scores may be slightly optimistic',
      decisions:
        '- Trained from scratch rather than fine-tuning a large model: teaches the full training pipeline\n- Final model accepted only if it improved on validation without dropping whole-image accuracy by more than 1 point: acceptance rule fixed before looking at test data\n- Crop margin 0.4 chosen as the best under 0.5 for multi-face compatibility\n- opencv-python-headless pinned to <5: OpenCV 5 removed the Caffe model loader used by the face detector',
      limitations:
        '- Masked faces are found less reliably (89.0% vs 99.7% detection rate)\n- Final model leans towards "with mask" (27 of 282 unmasked test faces judged masked)\n- Very dark, over-exposed, noisy, or tiny faces are handled poorly\n- Real-world accuracy is unknown; lighting tests are simulations on dataset photos\n- Webcam was tested with a fake camera only; real-camera speed is unmeasured\n- Docker files are untested\n- Dataset has pre-augmented images; test scores may be slightly optimistic\n- Faces in very wide images can be missed due to aspect-ratio resizing',
      future:
        '- TensorFlow Lite or ONNX export for faster inference\n- Real-webcam and multi-browser testing\n- Box accuracy evaluation with annotated multi-face images\n- Support for more than two classes',
    },
    'cyberlog-analyzer': {
      problem:
        'Security logs from servers and network devices contain indicators of attacks — repeated failed logins, port scans, unusual traffic patterns — but manually reviewing raw log files is tedious and error-prone.',
      objectives:
        'Build a log analysis and threat-detection system that parses uploaded logs using a Flex/C lexical scanner, detects security events against configurable rules, manages incidents, and displays results in a web dashboard.',
      features:
        '- Log file upload and analysis\n- Flex/C-based lexical scanner for token extraction\n- Eight configurable threat-detection rules\n- IP address summaries and threat indicator aggregation\n- Incident management with investigation notes\n- Event searching, filtering, and classification\n- CSV, TXT, and PDF report generation\n- Configurable detection thresholds\n- Web-based security monitoring dashboard (Flask)\n- SQLite database integration\n- Synthetic brute-force log sample for testing',
      architecture:
        'A C program built with Flex performs lexical analysis on uploaded log files, extracting structured tokens. A Python layer reads the tokens, applies detection rules, and stores events and incidents in SQLite. A Flask web application serves the dashboard and REST API. The pipeline is: upload → C scanner → Python processing → SQLite → Flask API → dashboard.',
      challenges:
        '- Integrating a C/Flex scanner with a Python Flask backend required careful process management and data format design\n- Full system integration has not yet been verified end-to-end; the scanner, database, API, and dashboard have not been executed together as a complete system\n- Writing detection rules that minimize false positives on synthetic test data',
      decisions:
        '- Flex/C for scanning: demonstrates low-level lexical analysis concepts from a compiler design perspective\n- SQLite: zero-configuration, file-based database appropriate for single-user security analysis\n- Synthetic log samples: included for reproducible testing without real production logs',
      limitations:
        'Full system integration has not yet been verified. The scanner, database, API, and dashboard have not been executed together. The Python component tests pass independently. This project is intended for educational purposes and security monitoring demonstrations; detection results should be reviewed before treating them as confirmed security incidents. There is no authentication, so the dashboard must not be exposed to a network.',
      future:
        '- End-to-end integration testing\n- Authentication for the web dashboard\n- Real-time log streaming and live detection\n- Support for additional log formats (Windows Event Log, JSON)\n- More detection rules with configurable severity',
    },
    typeprint: {
      problem:
        'Typing speed tests measure words-per-minute, but do not capture the full character of how someone types: their rhythm, consistency, hold times, reaction time, or how their accuracy changes over time.',
      objectives:
        'Build a desktop application that measures detailed typing metrics, stores a history in a local SQLite database, draws a visual "typing fingerprint" of the session, and allows comparison between sessions.',
      features:
        '- Six sample texts plus custom text input\n- Detailed metrics: gross/net WPM, CPM, keystroke accuracy, final accuracy, reaction time, key interval, consistency, fluency, hold time, slowest pairs\n- Visual typing fingerprint as an SVG diagram\n- Session history with reopen, delete, and compare (2–6 sessions)\n- Export to JSON (raw keystrokes) and CSV\n- Local SQLite database — nothing sent over the internet\n- No third-party Go modules\n- End-to-end browser test (Playwright)',
      architecture:
        'A Go application with no third-party modules. It serves a local HTTP interface on 127.0.0.1 and opens it in an installed Chromium-based browser as a frameless window. The interface is embedded in the binary. SQLite is accessed via a small cgo binding on Linux/macOS and via the built-in winsqlite3.dll on Windows. The analysis and fingerprint packages are pure functions with no side effects.',
      challenges:
        '- Computing timing metrics accurately across different browsers, keyboards, and operating systems — a few milliseconds of noise is unavoidable\n- Drawing a consistent fingerprint SVG that reflects the multi-dimensional nature of typing style\n- Cross-platform SQLite: Windows uses winsqlite3.dll (no cgo), Linux/macOS use cgo bindings',
      decisions:
        '- No third-party Go modules: keeps the dependency surface minimal and auditable\n- Local-only storage: typing keystroke data is personal; nothing leaves the user\'s machine\n- Browser-based UI hosted by the Go process: avoids native toolkit complexity while enabling a rich interface\n- Fingerprint code (TP-) is not a biometric identifier: clearly documented as a rough comparison tool',
      limitations:
        '- Tested on Linux amd64 with Go 1.27 and Chrome. Windows build cross-compiles and passes go vet but has not been run. macOS has not been built or run.\n- The fingerprint and TP- code are not biometric identifiers and must not be used to authenticate anyone\n- Similarity uses hand-chosen fixed scales; it is a rough comparison\n- Input methods that compose whole words are not supported\n- The local database is not encrypted',
      future:
        '- Windows and macOS testing\n- More sample texts\n- Keyboard heatmap visualization\n- Optional data export for research use',
    },
  };

  for (const [slug, s] of Object.entries(projects)) {
    const project = await db.project.findUnique({ where: { slug } });
    if (!project) { console.warn(`⚠ project not found: ${slug}`); continue; }
    await upsertSection(project.id, 'problem',       s.problem,       1);
    await upsertSection(project.id, 'objectives',    s.objectives,    2);
    await upsertSection(project.id, 'features',      s.features,      3);
    await upsertSection(project.id, 'architecture',  s.architecture,  4);
    await upsertSection(project.id, 'challenges',    s.challenges,    5);
    await upsertSection(project.id, 'decisions',     s.decisions,     6);
    await upsertSection(project.id, 'limitations',   s.limitations,   7);
    await upsertSection(project.id, 'future',        s.future,        8);
    console.log(`  ✔ sections → ${slug}`);
  }
  console.log('✔ Sections enriched');
}

/* ─── skills ─────────────────────────────────────────────────────────────── */
async function seedSkills() {
  const categories: { name: string; order: number; skills: string[] }[] = [
    { name: 'Languages',  order: 1, skills: ['C', 'C++', 'C#', 'Java', 'Python', 'PHP', 'JavaScript', 'TypeScript', 'Go', 'Assembly'] },
    { name: 'Frontend',   order: 2, skills: ['HTML', 'CSS', 'React', 'Tailwind CSS', 'Next.js'] },
    { name: 'Backend',    order: 3, skills: ['Node.js', 'Express', 'Django', 'Flask', 'ASP.NET Core'] },
    { name: 'Databases',  order: 4, skills: ['PostgreSQL', 'SQL Server', 'MongoDB', 'MySQL', 'SQLite'] },
    { name: 'Tools',      order: 5, skills: ['Git', 'GitHub', 'VS Code', 'Visual Studio', 'Postman', 'Flex', 'Prisma'] },
    { name: 'Concepts',   order: 6, skills: ['REST APIs', 'AWS IAM', 'Computer Vision', 'Log Analysis', 'Software Architecture', 'OOP'] },
  ];

  for (const cat of categories) {
    const category = await db.skillCategory.upsert({
      where: { name: cat.name },
      update: { sortOrder: cat.order },
      create: { name: cat.name, sortOrder: cat.order },
    });
    for (let i = 0; i < cat.skills.length; i++) {
      await db.skill.upsert({
        where: { name: cat.skills[i]! },
        update: { sortOrder: i, categoryId: category.id },
        create: { name: cat.skills[i]!, sortOrder: i, visible: true, categoryId: category.id },
      });
    }
  }
  console.log('✔ Skills seeded');
}

/* ─── journey milestones ─────────────────────────────────────────────────── */
async function seedJourney() {
  const milestones: { title: string; description: string; kind: string; dateLabel: string; order: number }[] = [
    {
      title: 'Started Computer Science',
      description: 'Began a Bachelor of Science in Computer Science, exploring algorithms, data structures, software engineering principles, and systems programming.',
      kind: 'education', dateLabel: '2022', order: 1,
    },
    {
      title: 'First Systems Projects',
      description: 'Built initial projects in C and C++: a 3D traffic simulator using OpenGL and a calculator on PIC/Arduino microcontrollers with Assembly — first exposure to low-level programming and hardware.',
      kind: 'project', dateLabel: '2023', order: 2,
    },
    {
      title: 'Full-Stack Web Development',
      description: 'Developed Nekemte Delivery (PHP) and Nekemte City Administration (React, Node.js, MongoDB) — first complete full-stack applications with authentication, roles, and database persistence.',
      kind: 'project', dateLabel: '2024', order: 3,
    },
    {
      title: 'Academic Software Engineering',
      description: 'Built the FLIY Clinic Appointment and Emergency Triage System as a software engineering course project, working with ASP.NET Core, SQL Server, SignalR, and a full role-permission matrix.',
      kind: 'project', dateLabel: '2025', order: 4,
    },
    {
      title: 'AI and Computer Vision',
      description: 'Built an end-to-end face mask detection pipeline: trained a CNN from scratch, used an OpenCV face detector, served predictions through FastAPI, and built a Next.js frontend with photo and webcam modes.',
      kind: 'project', dateLabel: '2025', order: 5,
    },
    {
      title: 'Cybersecurity Focus',
      description: 'Built PATHFINDER, a read-only AWS IAM attack-path analyzer using the Python standard library only, and CyberLog Analyzer, a Flex/C + Python + Flask log analysis and threat-detection system.',
      kind: 'project', dateLabel: '2026', order: 6,
    },
    {
      title: 'Desktop Application Development',
      description: 'Built Typeprint in Go with no third-party modules: a typing fingerprint analyzer with SQLite history, SVG fingerprint diagrams, and a browser-based UI served from the Go process.',
      kind: 'project', dateLabel: '2026', order: 7,
    },
    {
      title: 'Professional Portfolio Platform',
      description: 'Designed and built this portfolio as a full-stack production-quality platform: React, TypeScript, Tailwind CSS, Framer Motion, Express, Prisma, PostgreSQL, and a secure admin dashboard.',
      kind: 'project', dateLabel: '2026', order: 8,
    },
  ];

  for (const m of milestones) {
    const existing = await db.journeyMilestone.findFirst({ where: { title: m.title } });
    if (existing) {
      await db.journeyMilestone.update({ where: { id: existing.id }, data: { description: m.description, kind: m.kind, dateLabel: m.dateLabel, sortOrder: m.order, visible: true } });
    } else {
      await db.journeyMilestone.create({ data: { title: m.title, description: m.description, kind: m.kind, dateLabel: m.dateLabel, sortOrder: m.order, visible: true } });
    }
  }
  console.log('✔ Journey milestones seeded');
}

/* ─── profile ─────────────────────────────────────────────────────────────── */
async function seedProfile() {
  await db.profile.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      headline: 'Software Developer & Computer Science Student',
      intro: 'I build practical software systems, explore different areas of computing, and approach engineering challenges through structured problem-solving.',
      biography: `I am a computer science student with a focus on software engineering, full-stack development, and cybersecurity.\n\nMy projects span several areas: AWS IAM security analysis tools written in pure Python, end-to-end machine learning pipelines for computer vision, full-stack web applications with complex role-based workflows, desktop applications in Go, and cybersecurity log analysis systems using Flex, C, Python, and Flask.\n\nI am interested in building software that is well-structured, clearly reasoned about, and honest about its limitations. I enjoy working close to the problem — understanding how a system actually behaves, not just how it is supposed to behave.\n\nI am currently studying and building, and I am open to internship and collaboration opportunities.`,
      email: null,
      githubUrl: 'https://github.com/Firaol-Tesfaye7',
      telegram: 'https://t.me/Firak_khan7',
    },
  });
  console.log('✔ Profile seeded');
}

/* ─── main ───────────────────────────────────────────────────────────────── */
async function main() {
  await publishProjects();
  await enrichSections();
  await seedSkills();
  await seedJourney();
  await seedProfile();
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
