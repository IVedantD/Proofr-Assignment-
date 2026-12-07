export type EmailConfidence = "verified" | "likely" | "unverified";

export interface Experience {
  title: string;
  org: string;
  period: string;
}

export interface Founder {
  id: string;
  name: string;
  role: string;
  company: string;
  oneLiner: string;
  sector: string;
  stage: string;
  city: string;
  raised: string;
  teamSize: string;
  founded: number;
  email: string;
  emailConfidence: EmailConfidence;
  website: string;
  bio: string;
  education: Array<string>;
  pastCompanies: Array<string>;
  skills: Array<string>;
  interests: Array<string>;
  experience: Array<Experience>;
}

export interface UserProfile {
  name: string;
  headline: string;
  email: string;
  education: Array<string>;
  pastCompanies: Array<string>;
  skills: Array<string>;
  interests: Array<string>;
  goal: string;
  cities: Array<string>;
}

/** Empty profile for a fresh session — fill via CV upload or manual edit. */
export const blankProfile: UserProfile = {
  name: "",
  headline: "",
  email: "",
  education: [],
  pastCompanies: [],
  skills: [],
  interests: [],
  goal: "",
  cities: [],
};

/** Sample profile for landing preview + match unit tests only. */
export const defaultProfile: UserProfile = {
  name: "Vedant Damedhar",
  headline: "Full-stack engineer · ships AI products",
  email: "vedant@example.com",
  education: ["IIT Bombay"],
  pastCompanies: ["Razorpay"],
  skills: ["TypeScript", "React", "Python", "LLMs", "Postgres"],
  interests: ["Fintech", "AI", "Developer tools"],
  goal: "Founding engineer role at an early-stage startup",
  cities: ["Bengaluru", "Remote"],
};

export const founders: Array<Founder> = [
  {
    id: "aarav-mehta",
    name: "Aarav Mehta",
    role: "Co-founder & CEO",
    company: "Ledgerline",
    oneLiner: "AI bookkeeping for Indian SMBs, built on UPI rails",
    sector: "Fintech",
    stage: "Seed",
    city: "Bengaluru",
    raised: "$3.2M",
    teamSize: "11–25",
    founded: 2023,
    email: "aarav@ledgerline.in",
    emailConfidence: "verified",
    website: "ledgerline.in",
    bio: "Previously led payments infra at Razorpay. Building the finance back-office for 60M Indian small businesses.",
    education: ["IIT Bombay"],
    pastCompanies: ["Razorpay", "Goldman Sachs"],
    skills: ["Python", "Postgres", "LLMs"],
    interests: ["Fintech", "AI"],
    experience: [
      { title: "Co-founder & CEO", org: "Ledgerline", period: "2023 – now" },
      { title: "Engineering Manager, Payments", org: "Razorpay", period: "2019 – 2023" },
      { title: "Analyst", org: "Goldman Sachs", period: "2017 – 2019" },
    ],
  },
  {
    id: "ishita-rao",
    name: "Ishita Rao",
    role: "Founder & CTO",
    company: "Stackpilot",
    oneLiner: "Copilot for on-call: debugs production incidents with LLMs",
    sector: "Developer tools",
    stage: "Pre-seed",
    city: "Bengaluru",
    raised: "$1.1M",
    teamSize: "1–10",
    founded: 2024,
    email: "ishita@stackpilot.dev",
    emailConfidence: "verified",
    website: "stackpilot.dev",
    bio: "Ex-SRE at Postman. Obsessed with making incidents boring.",
    education: ["IIT Bombay"],
    pastCompanies: ["Postman"],
    skills: ["TypeScript", "React", "LLMs"],
    interests: ["Developer tools", "AI"],
    experience: [
      { title: "Founder & CTO", org: "Stackpilot", period: "2024 – now" },
      { title: "Senior SRE", org: "Postman", period: "2020 – 2024" },
    ],
  },
  {
    id: "kabir-singh",
    name: "Kabir Singh",
    role: "Co-founder",
    company: "Krishiq",
    oneLiner: "Satellite crop intelligence for farmer co-operatives",
    sector: "Agritech",
    stage: "Series A",
    city: "Pune",
    raised: "$9M",
    teamSize: "26–50",
    founded: 2021,
    email: "kabir@krishiq.com",
    emailConfidence: "likely",
    website: "krishiq.com",
    bio: "Third-generation farmer turned ML engineer. Bringing remote sensing to 2M acres.",
    education: ["IIT Delhi"],
    pastCompanies: ["ISRO", "Microsoft"],
    skills: ["Python", "Computer vision"],
    interests: ["Climate", "AI"],
    experience: [
      { title: "Co-founder", org: "Krishiq", period: "2021 – now" },
      { title: "Research Engineer", org: "Microsoft Research", period: "2018 – 2021" },
    ],
  },
  {
    id: "neha-kapoor",
    name: "Neha Kapoor",
    role: "Co-founder & CEO",
    company: "Paysplit",
    oneLiner: "Embedded credit for D2C checkouts",
    sector: "Fintech",
    stage: "Seed",
    city: "Mumbai",
    raised: "$4.5M",
    teamSize: "11–25",
    founded: 2022,
    email: "neha@paysplit.co",
    emailConfidence: "verified",
    website: "paysplit.co",
    bio: "Ex-product lead at Cred and Razorpay Capital. Making BNPL honest.",
    education: ["IIM Ahmedabad"],
    pastCompanies: ["Razorpay", "CRED"],
    skills: ["Product", "Postgres"],
    interests: ["Fintech"],
    experience: [
      { title: "Co-founder & CEO", org: "Paysplit", period: "2022 – now" },
      { title: "Product Lead", org: "CRED", period: "2020 – 2022" },
      { title: "PM, Capital", org: "Razorpay", period: "2018 – 2020" },
    ],
  },
  {
    id: "rohan-iyer",
    name: "Rohan Iyer",
    role: "Founder",
    company: "Vaani AI",
    oneLiner: "Voice agents that speak 11 Indian languages",
    sector: "AI",
    stage: "Seed",
    city: "Bengaluru",
    raised: "$5M",
    teamSize: "11–25",
    founded: 2023,
    email: "rohan@vaani.ai",
    emailConfidence: "likely",
    website: "vaani.ai",
    bio: "Built speech models at Google. Now shipping voice AI for Bharat.",
    education: ["IISc Bangalore"],
    pastCompanies: ["Google"],
    skills: ["Python", "LLMs", "TypeScript"],
    interests: ["AI"],
    experience: [
      { title: "Founder", org: "Vaani AI", period: "2023 – now" },
      { title: "Research Scientist", org: "Google", period: "2017 – 2023" },
    ],
  },
  {
    id: "ananya-das",
    name: "Ananya Das",
    role: "Co-founder & COO",
    company: "Clinicly",
    oneLiner: "Operating system for India's 1M+ small clinics",
    sector: "Healthtech",
    stage: "Series A",
    city: "Gurugram",
    raised: "$12M",
    teamSize: "51–100",
    founded: 2020,
    email: "ananya@clinicly.health",
    emailConfidence: "verified",
    website: "clinicly.health",
    bio: "Former McKinsey. Scaling clinic software across tier-2 cities.",
    education: ["IIT Kharagpur"],
    pastCompanies: ["McKinsey"],
    skills: ["Operations", "React"],
    interests: ["Healthcare"],
    experience: [
      { title: "Co-founder & COO", org: "Clinicly", period: "2020 – now" },
      { title: "Associate", org: "McKinsey & Co.", period: "2016 – 2020" },
    ],
  },
  {
    id: "dev-malhotra",
    name: "Dev Malhotra",
    role: "Co-founder & CTO",
    company: "Shipwise",
    oneLiner: "Logistics APIs for D2C brands shipping across India",
    sector: "Logistics",
    stage: "Seed",
    city: "Delhi",
    raised: "$2.8M",
    teamSize: "11–25",
    founded: 2022,
    email: "dev@shipwise.in",
    emailConfidence: "unverified",
    website: "shipwise.in",
    bio: "Previously early engineer at Delhivery. Loves boring, reliable infra.",
    education: ["BITS Pilani"],
    pastCompanies: ["Delhivery"],
    skills: ["TypeScript", "Postgres"],
    interests: ["Developer tools"],
    experience: [
      { title: "Co-founder & CTO", org: "Shipwise", period: "2022 – now" },
      { title: "Staff Engineer", org: "Delhivery", period: "2016 – 2022" },
    ],
  },
  {
    id: "meera-pillai",
    name: "Meera Pillai",
    role: "Founder & CEO",
    company: "Tutorloop",
    oneLiner: "AI tutors for JEE & NEET aspirants in vernacular",
    sector: "Edtech",
    stage: "Pre-seed",
    city: "Remote",
    raised: "$800K",
    teamSize: "1–10",
    founded: 2024,
    email: "meera@tutorloop.app",
    emailConfidence: "likely",
    website: "tutorloop.app",
    bio: "IIT Bombay alum and ex-Unacademy educator. Building the tutor she never had.",
    education: ["IIT Bombay"],
    pastCompanies: ["Unacademy"],
    skills: ["React", "LLMs"],
    interests: ["AI", "Education"],
    experience: [
      { title: "Founder & CEO", org: "Tutorloop", period: "2024 – now" },
      { title: "Head of Content", org: "Unacademy", period: "2019 – 2024" },
    ],
  },
];

export interface Match {
  score: number;
  reasons: Array<string>;
}

const overlap = (a: Array<string>, b: Array<string>): Array<string> => {
  const lower = new Set(b.map((x) => x.toLowerCase()));
  return a.filter((x) => lower.has(x.toLowerCase()));
};

/**
 * Weighted overlap: school 30, past company 25, skills 8 each, interests 7 each, city 10. Capped at 99.
 * @param profile The user's background.
 * @param founder The founder to compare against.
 * @returns The score and the shared facts behind it.
 */
export function scoreMatch(profile: UserProfile, founder: Founder): Match {
  const reasons: Array<string> = [];
  let score = 0;
  const school = overlap(profile.education, founder.education);
  if (school.length > 0) {
    score += 30;
    reasons.push(`Both studied at ${school.join(", ")}`);
  }
  const companies = overlap(profile.pastCompanies, founder.pastCompanies);
  if (companies.length > 0) {
    score += 25;
    reasons.push(`Both worked at ${companies.join(", ")}`);
  }
  const skills = overlap(profile.skills, founder.skills);
  if (skills.length > 0) {
    score += skills.length * 8;
    reasons.push(`Shared stack: ${skills.join(", ")}`);
  }
  const interests = overlap(profile.interests, [founder.sector, ...founder.interests]);
  if (interests.length > 0) {
    score += interests.length * 7;
    reasons.push(`You're into ${interests.join(", ")}`);
  }
  if (overlap(profile.cities, [founder.city]).length > 0) {
    score += 10;
    reasons.push(`Based in ${founder.city}`);
  }
  return { score: Math.min(score, 99), reasons };
}

export function rankFounders(profile: UserProfile): Array<{ founder: Founder; match: Match }> {
  return founders
    .map((founder) => ({ founder, match: scoreMatch(profile, founder) }))
    .toSorted((a, b) => b.match.score - a.match.score);
}

export function findFounder(id: string): Founder | undefined {
  return founders.find((f) => f.id === id);
}

export interface Draft {
  subject: string;
  body: string;
}

export function draftEmail(profile: UserProfile, founder: Founder, match: Match): Draft {
  // Offline fallback only — prefer backend Groq drafts when the API is up.
  const first = founder.name.split(" ")[0] ?? founder.name;
  const sender = profile.name.trim() || "there";
  const skills = profile.skills.map((s) => s.trim()).filter(Boolean).slice(0, 5);
  const shared = overlap(profile.skills, founder.skills);
  const companies = profile.pastCompanies.map((c) => c.trim()).filter(Boolean).slice(0, 2);
  const goal = profile.goal.trim() || "a founding / early engineer role";
  const hook =
    match.reasons[0] ??
    `your work on ${founder.oneLiner.replace(/\.$/u, "")} at ${founder.company}`;

  const proofBits: Array<string> = [];
  if (shared.length > 0) {
    proofBits.push(`I build with ${shared.join(", ")}`);
  } else if (skills.length > 0) {
    proofBits.push(`I ship with ${skills.join(", ")}`);
  } else {
    proofBits.push("I ship full-stack and AI features end to end");
  }
  if (companies.length > 0) {
    proofBits.push(`recently at ${companies.join(", ")}`);
  }

  const subjectSkill = shared[0] ?? skills[0] ?? "Engineer";
  return {
    subject: `${subjectSkill} → ${founder.company}`,
    body: [
      `Hi ${first},`,
      "",
      `I'm reaching out because of ${hook}. ${founder.company}'s focus in ${founder.sector.toLowerCase()} is the kind of product work I want to do next.`,
      "",
      `I'm ${sender} — ${proofBits.join("; ")}. Would you be open to a quick 15-minute chat next week? I'd love a chance to learn what you're hiring for and whether I could help as ${goal.toLowerCase()}.`,
      "",
      "Best,",
      sender,
    ].join("\n"),
  };
}

export type OutreachStatus = "draft" | "sent" | "opened" | "replied" | "bounced";

export const statusLabel: Record<OutreachStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  opened: "Opened",
  replied: "Replied",
  bounced: "Bounced",
};

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
