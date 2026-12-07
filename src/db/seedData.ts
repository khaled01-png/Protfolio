export interface SeedProjectItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  description: string;
  longDescription: string;
  technologies: string[];
  role: string;
  year: string;
  clientCompany: string;
  status: string;
  featured: boolean;
  githubUrl: string | null;
  liveUrl: string | null;
  image: string | null;
  imageAlt: string;
  architectureLayers: {
    label: string;
    detail: string;
  }[];
  scopeNotes: string[];
}

export interface SeedExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  focus: string[];
  summary: string;
}

export interface SeedSkillGroup {
  id: string;
  title: string;
  summary: string;
  items: string[];
}

export const SEED_PROFILE = {
  brand: 'Khaled Md Rabbi',
  shortBrand: 'Khaled Md Rabbi',
  fullName: 'Khaled Md Rabbi',
  role: 'Software Engineer · Full-Stack Developer',
  supportingLine: 'Building software, automation & AI-powered systems.',
  photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_10.55.18_AM_946f5166.jpeg' as string | null,
  email: 'khmd12001@gmail.com',
  githubUrl: 'https://github.com/khaled01-png',
  linkedinUrl:
    'https://www.linkedin.com/in/md-khaled-6630043a4?utm_source=share_via&utm_content=profile&utm_medium=member_android',
};

export const SEED_PROJECTS: SeedProjectItem[] = [
  {
    id: 'healix',
    number: '01',
    title: 'Healix — Healthcare Coordination & Queue Engine',
    shortTitle: 'Healix',
    subtitle: 'Role-Based Clinic Workflows, Slot Locking & Deterministic Queue',
    category: 'Full-Stack Systems',
    description:
      'Hospital-grade healthcare coordination platform with multi-role RBAC, 10-minute slot locking, QR check-in, and a deterministic queue state machine backed by 195 automated tests.',
    longDescription:
      'Built in Python 3.12 and SQLite behind Gunicorn, Healix coordinates patient intake, appointment slot reservations, QR receipt check-in, and live queue progression across patient, doctor, assistant, and admin portals. Includes rule-based triage (labeled AI-SUGGESTED without an external LLM), TEST MODE payment abstraction, CSRF protection, login lockout controls, audit logging, and 79 unit/service tests paired with 116 Playwright end-to-end checks. Note: The hosted live demo is a frontend UI showcase previewing the patient and doctor experience alongside the full backend codebase in the repository—built as a showcase demonstration rather than a live clinical deployment.',
    technologies: [
      'Python 3.12',
      'Gunicorn',
      'SQLite',
      'HTML5',
      'CSS3',
      'JavaScript',
      'Docker',
      'Playwright',
    ],
    role: 'Backend & Full-Stack Engineer',
    year: '2026',
    clientCompany: 'Healix Project',
    status: 'completed',
    featured: true,
    githubUrl: 'https://github.com/khaled01-png/Medica-project',
    liveUrl: 'https://v0-doctorandpatient.vercel.app/',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_3.35.08_PM_4b115e2a.jpeg',
    imageAlt:
      'Healix healthcare coordination patient dashboard showing appointments, doctor search, health records, and follow-up reminders',
    architectureLayers: [
      {
        label: 'Portal & Role Interface',
        detail:
          'Separate HTML5, CSS3, and vanilla JavaScript workspaces for patients, doctors, clinic assistants, and administrators.',
      },
      {
        label: 'Scheduling & Queue Core',
        detail:
          'Python 3.12 services managing 10-minute reservation holds, DB double-booking prevention, QR check-in, and deterministic queue transitions.',
      },
      {
        label: 'Persistence, Security & QA',
        detail:
          'SQLite storage with CSRF tokens, lockout rules, audit logs, Docker packaging, and 79 unit/service plus 116 Playwright E2E checks.',
      },
    ],
    scopeNotes: [
      'Showcase demonstration build: live link previews the frontend patient & doctor UI alongside the full backend codebase in the repository',
      'Multi-role RBAC across patient, doctor, assistant, and admin workflows',
      '10-minute booking slot hold with database-level double-booking prevention',
      'QR receipt verification, deterministic queue state machine, and audit logging',
      'Rule-based symptom triage (labeled AI-SUGGESTED; no external LLM connected) and TEST MODE payment abstraction',
    ],
  },
  {
    id: 'robofusion-scs-rg',
    number: '02',
    title: 'RoboFusion SCS-RG — Smart Campus Safety Grid',
    shortTitle: 'RoboFusion SCS-RG',
    subtitle: 'Real-Time IoT Telemetry, Incident Fusion & Campus Alerting',
    category: 'IoT & Real-Time',
    description:
      'Real-time campus hazard detection and monitoring system fusing 500 ms ESP32 telemetry across 5 simulated zones with WebSocket/SSE streams, MongoDB transactions, and ML risk scoring.',
    longDescription:
      'Developed for Track B with Team DevTork, RoboFusion SCS-RG ingests 500 ms telemetry packets from 5 Wokwi ESP32 zones authenticated via per-zone API keys. Server-side evaluation separates physical safety states (SAFE, WARNING, CRITICAL) from connectivity (ONLINE, DEGRADED, OFFLINE), applies sustained-fire debounce and gas warm-up suppression, persists incidents with durable MongoDB transactions and first-write-wins acknowledgment, and pairs a logistic-regression risk model with optional Gemini/OpenRouter NLP summaries.',
    technologies: [
      'TypeScript',
      'Next.js',
      'React',
      'Tailwind CSS',
      'WebSockets',
      'SSE',
      'MongoDB',
      'ESP32 / Wokwi',
      'Vitest',
    ],
    role: 'Full-Stack & IoT Systems Engineer',
    year: '2026',
    clientCompany: 'Team DevTork (Hackathon Track B)',
    status: 'completed',
    featured: true,
    githubUrl: 'https://github.com/khaled01-png/Ai-hackathon-secnd',
    liveUrl: null,
    image: '/assets/images/robofusion_sensor_bench_1796463827846.jpg',
    imageAlt: 'University electronics lab workbench with microcontroller sensor circuit and laptop',
    architectureLayers: [
      {
        label: 'ESP32 Edge Telemetry',
        detail:
          '5 simulated Wokwi ESP32 zones streaming 500 ms telemetry frames authenticated with per-zone API keys.',
      },
      {
        label: 'Fusion & Realtime Server',
        detail:
          'Next.js/TypeScript backend computing SAFE/WARNING/CRITICAL vs ONLINE/DEGRADED/OFFLINE independently, with WebSockets, SSE, and Vitest tests.',
      },
      {
        label: 'Persistence & Risk Scoring',
        detail:
          'Durable MongoDB transactions with first-write-wins incident acknowledgment, logistic-regression risk scoring, and optional Gemini/OpenRouter NLP reporting.',
      },
    ],
    scopeNotes: [
      '500 ms multi-zone telemetry ingestion with sustained-fire debounce and gas warm-up suppression',
      'Strict separation between hazard classification and node connectivity status',
      'First-write-wins operator incident acknowledgment backed by MongoDB transactions',
    ],
  },
  {
    id: 'safeflow-industry-management',
    number: '03',
    title: 'SafeFlow — Factory In & Out Command Centre',
    shortTitle: 'SafeFlow',
    subtitle: 'Industry Gate & Fleet Flow Control Prototype',
    category: 'Industry & Operations',
    description:
      'Round 1 static command-centre mockup and architecture specification for factory gate ingress/egress, vehicle routing, safety rules, and planned AI-assisted dispatch.',
    longDescription:
      'Created for Aethermind 2026 (Category 2.5 Industry & Enterprise Automation), SafeFlow models factory gate check-in/check-out flows, interactive yard topology views, and rule-based safety specifications. As explicitly documented in the repository README, Round 1 delivers a static HTML5/CSS3/JavaScript interactive mockup deployed via GitHub Pages alongside system architecture and AI roadmap documentation, with backend persistence scoped for future rounds.',
    technologies: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'GitHub Pages',
      'System Architecture',
    ],
    role: 'System Architect & Frontend Prototype',
    year: '2026',
    clientCompany: 'Aethermind 2026 · Category 2.5',
    status: 'prototype',
    featured: true,
    githubUrl: 'https://github.com/khaled01-png/industry-Mangment',
    liveUrl: 'https://nasirul-islam-chowdhury.github.io/safeflow-aethermind/',
    image: '/assets/aistudio/Screenshot_2026-12-05_213010_42554122.png',
    imageAlt:
      'SafeFlow Factory A Command Centre showing live factory site map, vehicle ingress/egress KPIs, and incident triage cards',
    architectureLayers: [
      {
        label: 'Command Centre Mockup',
        detail:
          'Static HTML5, CSS3, and modular JavaScript UI (app.js, engine.js, site3d.js, mock-data.js) deployed to GitHub Pages.',
      },
      {
        label: 'Gate & Safety Specification',
        detail:
          'Documented Round 1 architecture, ingress/egress queue logic, safety rules, and planned backend/AI integration blueprint.',
      },
    ],
    scopeNotes: [
      'Round 1 deliverable: interactive static frontend mockup + system architecture documentation',
      'Models factory vehicle/personnel gate monitoring, yard routing, and safety states',
      'Automated deployment pipeline via GitHub Actions to GitHub Pages',
    ],
  },
  {
    id: 'factory-junction',
    number: '04',
    title: 'Factory Junction — Event-Driven Traffic Control',
    shortTitle: 'Factory Junction',
    subtitle: 'Safety-First Priority Signal State Machine & Controller API',
    category: 'Industry & Operations',
    description:
      'Event-driven factory junction traffic signal backend enforcing safe GREEN → YELLOW → ALL_RED → GREEN transitions, priority preemption, idempotent events, and restart recovery.',
    longDescription:
      'Engineered with Python, Flask, SQLAlchemy, and SQLite, Factory Junction arbitrates conflicting vehicle queues across EMERGENCY, TRUCK, FORKLIFT, and EMPLOYEE_VEHICLE priorities using anti-starvation scheduling and safe phase transitions. Supports idempotent event ingestion (201/200/422/409 semantics), command_id controller ACK correlation, degraded fail-safe fallback, restart recovery, audit trails, a polling simulator UI, and pytest verification.',
    technologies: [
      'Python',
      'Flask',
      'SQLAlchemy',
      'SQLite',
      'REST API',
      'JavaScript',
      'pytest',
    ],
    role: 'Backend Systems Engineer',
    year: '2026',
    clientCompany: 'Backend Engineering Project',
    status: 'completed',
    featured: true,
    githubUrl: 'https://github.com/khaled01-png/Python-backend-traffic-mangment-',
    liveUrl: 'https://v0-factoryjunctionmngment.vercel.app/',
    image: '/assets/aistudio/Screenshot_2026-12-05_224132_298252f0.png',
    imageAlt:
      'Factory Traffic Control dashboard showing live junction signal phases, vehicle queue counts, plant junction network status, and throughput KPIs',
    architectureLayers: [
      {
        label: 'Priority Signal State Machine',
        detail:
          'Deterministic Flask controller enforcing mandatory YELLOW and ALL_RED clearance intervals with emergency preemption and anti-starvation fairness.',
      },
      {
        label: 'Idempotent Event & ACK API',
        detail:
          'REST endpoints with 201/200/422/409 event idempotency, command_id controller acknowledgment correlation, and degraded fail-safe mode.',
      },
      {
        label: 'Persistence & Audit Trail',
        detail:
          'SQLAlchemy/SQLite persistence supporting process restart recovery, transition audit logs, polling simulator UI, and pytest suite.',
      },
    ],
    scopeNotes: [
      'Safety-first GREEN → YELLOW → ALL_RED → GREEN signal transition enforcement',
      'Priority arbitration across emergency vehicles, trucks, forklifts, and employee vehicles',
      'Idempotent REST event API, controller ACK tracking, and pytest verification',
    ],
  },
  {
    id: 'voltmind',
    number: '05',
    title: 'VoltMind — Office Energy & Discord Monitor',
    shortTitle: 'VoltMind',
    subtitle: 'Live SSE Facility Telemetry, Discord Bot & Automated Energy Alerts',
    category: 'IoT & Real-Time',
    description:
      'Real-time office energy monitoring system tracking 15 simulated devices across 3 rooms over Server-Sent Events alongside an interactive Discord alert bot and optional Gemini phrasing.',
    longDescription:
      'Built for IUT Techathon 2026 using TypeScript, Next.js, React, Tailwind CSS, and discord.js, VoltMind shares a unified simulator for 15 office devices (6 fans and 9 lights across 3 rooms) between a live SSE dashboard and a Discord bot. Supports interactive Discord commands (!status, !room, !usage), proactive after-hours and continuous-usage alerts, optional MongoDB history persistence, and Google GenAI alert phrasing with automatic failover.',
    technologies: [
      'TypeScript',
      'Next.js',
      'React',
      'Tailwind CSS',
      'SSE',
      'discord.js',
      'Google GenAI',
      'MongoDB',
    ],
    role: 'Full-Stack & Automation Engineer',
    year: '2026',
    clientCompany: 'IUT Techathon 2026',
    status: 'completed',
    featured: false,
    githubUrl: 'https://github.com/khaled01-png/Iut-hackathon1',
    liveUrl: 'https://voltmindpr.netlify.app/',
    image: '/assets/aistudio/Screenshot_2026-12-05_214247_1bab00b2.png',
    imageAlt:
      'VoltMind smart office IoT energy dashboard showing live power KPIs, interactive room floor plan, and real-time device alerts',
    architectureLayers: [
      {
        label: 'Live SSE Telemetry UI',
        detail:
          'Next.js, React, and Tailwind CSS dashboard receiving Server-Sent Events across 3 office rooms and 15 simulated devices.',
      },
      {
        label: 'Discord Bot Integration',
        detail:
          'discord.js service handling !status, !room, and !usage queries plus proactive after-hours and continuous-load alerts.',
      },
      {
        label: 'Storage & AI Failover',
        detail:
          'Optional MongoDB operational history paired with Google GenAI phrasing backed by deterministic message failover.',
      },
    ],
    scopeNotes: [
      'Unified device simulator powering both live SSE browser telemetry and Discord alerts',
      'Proactive detection for after-hours power waste and continuous device runtime',
      'Graceful failover when optional MongoDB or Google GenAI credentials are absent',
    ],
  },
  {
    id: 'hikro-ecommerce',
    number: '06',
    title: 'HIKRO — Responsive Fashion E-Commerce Storefront',
    shortTitle: 'HIKRO',
    subtitle: 'Multi-Device Fashion Storefront & Product Showcase',
    category: 'Web & E-Commerce',
    description:
      'Modern responsive fashion e-commerce brand experience designed across desktop, tablet, and mobile viewports with category browsing, product variants, and cart flows.',
    longDescription:
      'HIKRO presents a cohesive fashion storefront across desktop, tablet, and smartphone layouts. Features collection and category navigation across Men’s Wear, Women’s Wear, Streetwear, Accessories, and Bags, alongside detailed product pages with variant selectors, Add-to-Cart controls, and checkout assurance highlights.',
    technologies: [
      'Web Storefront',
      'Responsive Design',
      'Product Catalog',
      'Shopping Cart UI',
    ],
    role: 'Web Developer & UI Designer',
    year: '2026',
    clientCompany: 'HIKRO',
    status: 'completed',
    featured: false,
    githubUrl: null,
    liveUrl: null,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_3.36.22_PM_d32a57eb.jpeg',
    imageAlt:
      'HIKRO responsive fashion e-commerce storefront presented across desktop, tablet, and mobile screens',
    architectureLayers: [
      {
        label: 'Responsive Storefront Layouts',
        detail:
          'Editorial hero sections, announcement bar, and multi-viewport grids tailored for desktop, tablet, and mobile shoppers.',
      },
      {
        label: 'Catalog & Product Detail Flows',
        detail:
          'Category filtering, color/size variant selection, and cart interaction components across apparel collections.',
      },
    ],
    scopeNotes: [
      'Multi-device storefront covering desktop, tablet, and mobile breakpoints',
      'Category navigation spanning apparel, streetwear, accessories, and bags',
      'Product detail cards with variant options and Add-to-Cart workflow',
    ],
  },
  {
    id: 'telegram-gemini-n8n-agent',
    number: '07',
    title: 'Telegram AI Agent — n8n, Gemini & Sheets Workflow',
    shortTitle: 'Telegram AI Agent',
    subtitle: 'Automated Messaging Assistant with Conversation Memory & Sheet Sync',
    category: 'AI & Automation',
    description:
      'Visual n8n AI agent pipeline triggered by incoming Telegram messages, powered by Google Gemini Chat Model, conversation memory, and Google Sheets read/write tools.',
    longDescription:
      'Built in n8n, this automation receives incoming Telegram message updates via a Telegram Trigger node and routes them to an AI Agent configured with the Google Gemini Chat Model and Simple Memory. The agent invokes connected Google Sheets tools (add_row, get_rows) and document lookup tools (get_id_document) before dispatching structured replies back to Telegram.',
    technologies: [
      'n8n',
      'Google Gemini',
      'Telegram Bot API',
      'Google Sheets',
      'Simple Memory',
    ],
    role: 'AI Automation Engineer',
    year: '2026',
    clientCompany: 'AI Workflow Automation',
    status: 'completed',
    featured: false,
    githubUrl: null,
    liveUrl: null,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_3.36.22_PM__1__e24e51f6.jpeg',
    imageAlt:
      'n8n workflow graph connecting Telegram Trigger, AI Agent, Google Gemini Chat Model, Simple Memory, Google Sheets tools, and Telegram message delivery',
    architectureLayers: [
      {
        label: 'Telegram Trigger & Reply Loop',
        detail:
          'Inbound Telegram message listener routing requests into the agent and returning automated responses via Telegram sendMessage.',
      },
      {
        label: 'Gemini Agent & Memory',
        detail:
          'n8n AI Agent node orchestrated with Google Gemini Chat Model and Simple Memory for stateful chat context.',
      },
      {
        label: 'Google Sheets & Document Tools',
        detail:
          'Tool calls supporting structured spreadsheet reads (get_rows), appends (add_row), and document ID lookup (get_id_document).',
      },
    ],
    scopeNotes: [
      'End-to-end Telegram Bot automation orchestrated visually in n8n',
      'Stateful conversational responses powered by Google Gemini Chat Model and Simple Memory',
      'Automated spreadsheet record appending and retrieval via Google Sheets tools',
    ],
  },
  {
    id: 'fuel-route-api',
    number: '08',
    title: 'Fuel Route API — USA Cost-Optimal Routing',
    shortTitle: 'Fuel Route API',
    subtitle: 'OSRM GeoJSON Routing & Dynamic Programming Fuel Optimization',
    category: 'Backend & Algorithms',
    description:
      'Django REST API computing cost-optimal USA trucking fuel stops along OSRM routes within a 10-mile corridor using a 500-mile tank dynamic programming solver.',
    longDescription:
      'Implemented with Python, Django, Django REST Framework, PostgreSQL, NumPy, and SciPy, this routing service caches Nominatim geocoding (rejecting non-US coordinates with HTTP 400) and performs single-call cached OSRM GeoJSON routing. Matches station fuel prices along a 10-mile highway corridor from CSV datasets and runs a dynamic programming cost optimizer calibrated for a 500-mile tank at 10 mpg, complete with an interactive HTML route map and automated tests.',
    technologies: [
      'Python',
      'Django',
      'Django REST Framework',
      'PostgreSQL',
      'NumPy',
      'SciPy',
      'OSRM',
      'Nominatim',
    ],
    role: 'Backend & Algorithms Engineer',
    year: '2026',
    clientCompany: 'Backend Engineering Project',
    status: 'completed',
    featured: false,
    githubUrl: 'https://github.com/khaled01-png/fuel-web-USA',
    liveUrl: 'https://usafuelmngment.vercel.app/',
    image: '/assets/aistudio/Screenshot_2026-12-05_214818_4de53151.png',
    imageAlt:
      'FuelRoute USA fuel planning dashboard showing route overview, trip distance and budget KPIs, and optimized fuel stop workflow',
    architectureLayers: [
      {
        label: 'Geocoding & OSRM Cache',
        detail:
          'PostgreSQL-cached Nominatim US-only coordinate validation (HTTP 400 non-US guard) and single-call OSRM GeoJSON route retrieval.',
      },
      {
        label: 'Corridor DP Optimizer',
        detail:
          'NumPy/SciPy 10-mile route corridor station lookup paired with a 500-mile range (10 mpg) dynamic programming fuel stop optimizer.',
      },
    ],
    scopeNotes: [
      'Single-call cached OSRM GeoJSON routing and Postgres-backed geocoding cache',
      'Dynamic programming optimizer calibrated for 500-mile tank range and 10 mpg consumption',
      'Includes interactive HTML route inspection view and unit test suite',
    ],
  },
  {
    id: 'iman-booking-reminders',
    number: '09',
    title: 'Iman Cleaning — Booking Reminder Automation',
    shortTitle: 'Iman Reminders',
    subtitle: 'Scoped Scheduled Reminder Pipeline on Client Production Stack',
    category: 'AI & Automation',
    description:
      'Scoped booking reminder automation module contributed to the Iman Cleaning Service web repository via GitHub Actions, Vercel Cron, and serverless reminder handlers.',
    longDescription:
      'Targeted internship automation contribution on the upstream Iman Cleaning Service production codebase (www.imancleaningservice.com). Added scheduled booking reminder triggers through .github/workflows/booking-reminders.yml, Vercel Cron configuration, and api/booking/_reminders.js dispatching timely notifications cleanly within the site’s existing Supabase, Stripe, Google, Resend, and Twilio stack.',
    technologies: [
      'JavaScript',
      'Vercel Cron',
      'GitHub Actions',
      'Supabase',
      'Twilio',
      'Resend',
      'Stripe',
    ],
    role: 'AI Automation & Web Developer Intern (Scoped Contribution)',
    year: '2026',
    clientCompany: 'Iman Cleaning Service LLC',
    status: 'completed',
    featured: false,
    githubUrl: 'https://github.com/khaled01-png/newyork-client',
    liveUrl: 'https://www.imancleaningservice.com',
    image: '/assets/aistudio/Screenshot_2026-12-05_220452_2166a1b2.png',
    imageAlt:
      'Iman Cleaning Service LLC web application showing NYC residential and commercial cleaning services and instant price check CTA',
    architectureLayers: [
      {
        label: 'Scheduled Triggers',
        detail:
          'GitHub Actions workflow (.github/workflows/booking-reminders.yml) and Vercel Cron schedule triggering periodic reminder checks.',
      },
      {
        label: 'Serverless Reminder Handler',
        detail:
          'api/booking/_reminders.js querying upcoming Supabase bookings and dispatching customer notifications cleanly.',
      },
    ],
    scopeNotes: [
      'Scoped contribution within an existing client production repository (not a solo build)',
      'Automated reminder pipeline using GitHub Actions, Vercel Cron, and serverless API endpoints',
    ],
  },
  {
    id: 'crm-realm-assessment',
    number: '10',
    title: 'CRM Realm — Multi-Language Technical Assessment',
    shortTitle: 'CRM Realm',
    subtitle: 'Java 17, Node.js & SQL Data Processing Assessment',
    category: 'Backend & Algorithms',
    description:
      'Multi-language technical assessment implementing structured CRM logic, data querying, and backend problem solving across Java 17, Node.js, and SQL.',
    longDescription:
      'Cross-runtime engineering assessment repository demonstrating structured domain modeling, backend processing, and relational SQL queries implemented cleanly across Java 17 and JavaScript/Node.js.',
    technologies: ['Java 17', 'JavaScript', 'Node.js', 'SQL'],
    role: 'Software Engineer',
    year: '2026',
    clientCompany: 'Technical Assessment',
    status: 'completed',
    featured: false,
    githubUrl: 'https://github.com/khaled01-png/CRM-Assessment-',
    liveUrl: null,
    image: '/assets/images/crm_engineer_desk_1796463830201.jpg',
    imageAlt: 'Minimalist software engineer desk with laptop, mechanical keyboard, coffee mug, and notebook in natural daylight',
    architectureLayers: [
      {
        label: 'Application Modules',
        detail:
          'Backend domain logic and data transformation routines implemented across Java 17 and JavaScript / Node.js.',
      },
      {
        label: 'Relational Queries',
        detail:
          'Structured SQL queries and schema definitions supporting CRM data tasks.',
      },
    ],
    scopeNotes: [
      'Cross-language implementation spanning Java 17, Node.js, and SQL',
      'Self-contained technical assessment repository on GitHub',
    ],
  },
];

export const SEED_EXPERIENCE: SeedExperienceItem[] = [
  {
    id: 'iman-cleaning',
    role: 'AI Automation Engineer & Web Developer Intern',
    organization: 'Iman Cleaning Service LLC',
    period: 'May 2026 – Aug 2026',
    location: 'Remote / U.S.-based',
    summary:
      'Contributing to web development, workflow automation, and API integrations in a remote U.S.-based environment with a focus on deployment-ready business solutions.',
    focus: [
      'Web development',
      'Workflow automation',
      'API integrations',
      'Git / GitHub',
      'Deployment-oriented development',
      'Remote collaboration',
      'Practical business solutions',
    ],
  },
  {
    id: 'freelance',
    role: 'Freelance Software Engineer & Full-Stack Developer',
    organization: 'Self-employed / Remote',
    period: '1+ year',
    location: 'Remote',
    summary:
      'Designing and shipping web applications, business websites, backend APIs, databases, and automation pipelines independently for remote clients.',
    focus: [
      'Web applications',
      'Business websites',
      'Automation',
      'APIs',
      'Python',
      'JavaScript / TypeScript',
      'Frontend / backend development',
      'Databases',
      'Deployment',
    ],
  },
];

export const SEED_SKILL_GROUPS: SeedSkillGroup[] = [
  {
    id: 'languages',
    title: 'Languages & Foundations',
    summary:
      'Core programming languages, web standards, and full-stack frameworks powering backend services, interfaces, and databases.',
    items: [
      'Python',
      'JavaScript',
      'TypeScript',
      'C',
      'C++',
      'Node.js',
      'HTML5',
      'CSS3',
      'Next.js',
      'React',
      'Tailwind CSS',
      'MongoDB',
      'Flask',
    ],
  },
  {
    id: 'backend',
    title: 'Backend & API Architecture',
    summary:
      'Server-side engineering focused on structured endpoints, CRUD operations, authentication, and third-party service integration.',
    items: ['Flask', 'Node.js', 'REST APIs', 'CRUD', 'Authentication', 'API Integration'],
  },
  {
    id: 'databases',
    title: 'Databases & Persistence',
    summary:
      'Relational and document data modeling with ORM-backed schema discipline and cloud-hosted persistence.',
    items: ['SQLite', 'PostgreSQL', 'MongoDB Atlas', 'SQLAlchemy'],
  },
  {
    id: 'frontend',
    title: 'Frontend & Interface Systems',
    summary:
      'Component-driven, responsive user interfaces built with modern React, Next.js, semantic markup, and utility-first styling.',
    items: ['React', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3'],
  },
  {
    id: 'automation',
    title: 'AI & Workflow Automation',
    summary:
      'Connecting AI agents, orchestration engines, and messaging platforms to remove repetitive manual tasks.',
    items: ['AI Agents', 'n8n', 'Zapier', 'Telegram', 'Facebook/Instagram'],
  },
  {
    id: 'tooling',
    title: 'Tooling, Containers & Deployment',
    summary:
      'Version control, API verification, containerization, and production hosting across modern cloud platforms.',
    items: [
      'Git',
      'GitHub',
      'VS Code',
      'Postman',
      'Docker',
      'Render',
      'Netlify',
      'Vercel',
    ],
  },
];

export const SEED_ABOUT_JOURNEY = [
  {
    heading: 'Engineering Philosophy',
    body: 'I approach software engineering as systems design: every interface, API endpoint, database schema, and automation node should serve a clear operational purpose without unnecessary complexity.',
  },
  {
    heading: 'Full-Stack & Systems Integration',
    body: 'Across freelance delivery and projects such as Healix, RoboFusion SCS-RG, and Factory Junction, I focus on pairing responsive React and Next.js interfaces with reliable Python, Flask, Django, and Node.js backends.',
  },
  {
    heading: 'Applied AI & Workflow Automation',
    body: 'In both independent builds and remote work with Iman Cleaning Service LLC, I combine custom scripting with n8n, Google Gemini, Telegram bots, and scheduled API integrations to eliminate repetitive manual work.',
  },
];

export const SEED_EDUCATION_RECORD = {
  title: 'Software Engineering & Systems Foundations',
  detail:
    'Focused academic and practical study across C, C++, Python, JavaScript/TypeScript, data structures, relational/document databases, full-stack web architecture, and applied AI automation.',
  note: 'Continuous applied engineering across backend APIs, full-stack web platforms, IoT telemetry, and automation systems.',
};

export const SEED_MILESTONES = [
  'Secured remote U.S.-based AI Automation Engineer & Web Developer Internship at Iman Cleaning Service LLC (May 2026 – Aug 2026).',
  'Completed 1+ year of remote freelance full-stack software engineering, shipping web applications, REST APIs, databases, and cloud deployments.',
  'Built Healix — a role-based healthcare coordination & queue platform backed by Python, SQLite, Docker, and 195 automated unit and Playwright tests.',
  'Engineered RoboFusion SCS-RG and VoltMind — real-time Next.js/TypeScript IoT monitoring dashboards using SSE, WebSockets, MongoDB, and Discord alerts.',
  'Built Factory Junction & Fuel Route API — Python Flask and Django backend systems handling priority signal arbitration and cost-optimal routing.',
];

export const SEED_SITE_SETTINGS = {
  siteTitle: 'Khaled Md Rabbi — Software Engineer & AI Automation',
  siteDescription:
    'Portfolio of Khaled Md Rabbi — Software Engineer, Full-Stack Developer, and AI Automation Engineer building software, automation, and AI-powered systems.',
  email: SEED_PROFILE.email,
  githubUrl: SEED_PROFILE.githubUrl,
  linkedinUrl: SEED_PROFILE.linkedinUrl,
  resumeUrl: null as string | null,
  defaultTheme: 'dark',
  ctaTitle: 'Available for software engineering, full-stack systems & AI automation.',
  ctaDescription:
    'Open to engineering collaborations, remote product teams, and practical workflow automation builds.',
};

export function getSeedApiProjects() {
  return SEED_PROJECTS.map((p, index) => ({
    id: index + 1,
    title: p.title,
    slug: p.id,
    shortTitle: p.shortTitle,
    description: p.description,
    longDescription: p.longDescription,
    projectNumber: p.number,
    category: p.category,
    technologies: p.technologies,
    architectureLayers: p.architectureLayers,
    scopeNotes: p.scopeNotes,
    role: p.role,
    year: p.year,
    clientCompany: p.clientCompany,
    status: p.status,
    featured: p.featured,
    published: true,
    githubUrl: p.githubUrl,
    liveUrl: p.liveUrl,
    caseStudyUrl: null as string | null,
    mainImage: p.image,
    mainImageAlt: p.imageAlt,
    order: index,
    gallery: p.image
      ? [
          {
            id: index + 1,
            projectId: index + 1,
            url: p.image,
            alt: p.imageAlt,
            caption: null as string | null,
            order: 0,
          },
        ]
      : [],
  }));
}

export function getSeedApiAbout() {
  return {
    brandName: SEED_PROFILE.brand,
    shortBrand: SEED_PROFILE.shortBrand,
    fullName: SEED_PROFILE.fullName,
    headlineRole: SEED_PROFILE.role,
    supportingLine: SEED_PROFILE.supportingLine,
    intro:
      'I design and engineer web applications, backend APIs, databases, and workflow automations with a focus on practical clarity and reliability.',
    journey: SEED_ABOUT_JOURNEY,
    educationTitle: SEED_EDUCATION_RECORD.title,
    educationDetail: SEED_EDUCATION_RECORD.detail,
    educationNote: SEED_EDUCATION_RECORD.note,
    milestones: SEED_MILESTONES,
    profileImageUrl: SEED_PROFILE.photoUrl,
    profileImageAlt: `${SEED_PROFILE.fullName} portrait`,
  };
}

export function getSeedApiExperience() {
  return SEED_EXPERIENCE.map((e, index) => ({
    id: index + 1,
    role: e.role,
    organization: e.organization,
    period: e.period,
    location: e.location,
    summary: e.summary,
    focus: e.focus,
    published: true,
    order: index,
  }));
}

export function getSeedApiSkillCategories() {
  return SEED_SKILL_GROUPS.map((group, index) => ({
    id: index + 1,
    slug: group.id,
    title: group.title,
    summary: group.summary,
    published: true,
    order: index,
    items: group.items,
    skills: group.items.map((name, skillIdx) => ({
      id: index * 100 + skillIdx + 1,
      categoryId: index + 1,
      name,
      published: true,
      order: skillIdx,
    })),
  }));
}

