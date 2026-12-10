/**
 * Verified company information and shared site content.
 * Only facts supplied by the client live in `company`. Copy elsewhere is
 * positioning language, not a claim about history, size or results.
 */
export const company = {
  brand: "Biamont",
  legalName: "Biamont Marketing Management L.L.C-FZ",
  type: "Limited Liability Company",
  formationNumber: "2654664",
  address: {
    lines: ["Meydan Grandstand, 6th floor", "Meydan Road, Nad Al Sheba", "Dubai, U.A.E."],
  },
} as const;

/**
 * Primary navigation. Every item is a page of its own.
 * `page` is the route an item belongs to, `section` the homepage anchor
 * (if any) used for active-state tracking on the homepage.
 */
export const navigation = [
  { label: "Home", href: "/", page: "/", section: "top" },
  { label: "Services", href: "/services", page: "/services", section: null },
  { label: "About", href: "/about", page: "/about", section: null },
  { label: "Contact", href: "/contact", page: "/contact", section: null },
] as const;

export type NavKey = (typeof navigation)[number]["label"];

/** Where every "Get in touch" style call to action leads. */
export const CONTACT_HREF = "/contact";

export type ServiceId = "strategy" | "digital" | "advertising" | "relations";

export type Service = {
  id: ServiceId;
  /** Anchor on the Services page. */
  slug: string;
  title: string;
  summary: string;
  covers: string[];
};

export const serviceHref = (s: Pick<Service, "slug">) => `/services#${s.slug}`;

export const services: Service[] = [
  {
    id: "strategy",
    slug: "marketing-strategy",
    title: "Marketing Strategy",
    summary:
      "Research, strategic planning, marketing management and consultancy to help businesses make informed decisions.",
    covers: ["Marketing research", "Strategic planning", "Marketing management", "Marketing consultancy"],
  },
  {
    id: "digital",
    slug: "digital-marketing",
    title: "Digital Marketing",
    summary:
      "Digital marketing strategies designed to strengthen online presence and connect businesses with relevant audiences.",
    covers: ["Digital marketing strategy", "Online presence", "Audience and channel planning"],
  },
  {
    id: "advertising",
    slug: "advertising-media",
    title: "Advertising & Media",
    summary:
      "Advertising consultancy and online advertising services built around business objectives and audience needs.",
    covers: ["Advertising research", "Advertising consultancy", "Online advertising", "Advertising via websites"],
  },
  {
    id: "relations",
    slug: "public-relations",
    title: "Public Relations",
    summary:
      "Strategic communications and public relations management to support reputation and meaningful relationships with audiences.",
    covers: ["Public relations management", "Strategic communications", "Reputation and audience relationships"],
  },
];

export const approach = [
  {
    title: "Understand",
    text: "Research the market, the audience and the objectives of the business before deciding anything else.",
  },
  {
    title: "Define",
    text: "Turn what we learn into a clear strategic direction: who to reach, what to say and where it matters.",
  },
  {
    title: "Activate",
    text: "Translate that direction into marketing, advertising and communications activity that stays consistent.",
  },
] as const;

/**
 * Services page content. Capabilities restate the company's registered
 * activities in plain language; nothing here claims platforms, partners,
 * results or credentials.
 */
export type ServiceDetail = {
  /** One line for indexes and the connected-disciplines diagram. */
  line: string;
  /** The discipline's part in the whole, used in the connected section. */
  role: string;
  lead: string;
  body: string;
  capabilities: string[];
};

export const serviceDetails: Record<ServiceId, ServiceDetail> = {
  strategy: {
    line: "Research, planning and consultancy that set a clear direction.",
    role: "Sets the direction: who to reach, what to say and where it matters.",
    lead: "Effective marketing begins with understanding the business, its market and the people it needs to reach.",
    body: "We provide research, strategic planning and marketing consultancy so that decisions about channels, messages and budgets are made with a clear purpose, and then manage the marketing that follows.",
    capabilities: [
      "Marketing research",
      "Market and audience understanding",
      "Strategic marketing planning",
      "Marketing management",
      "Marketing consultancy",
    ],
  },
  digital: {
    line: "A coherent online direction, coordinated across channels.",
    role: "Carries that direction online, with every channel saying the same thing.",
    lead: "Digital marketing connects businesses with their audiences across an online environment that keeps growing more complex.",
    body: "We help you set a coherent digital direction and coordinate online activity around your communication and business objectives, so each channel supports the same message instead of competing for attention.",
    capabilities: [
      "Digital marketing strategy",
      "Online audience engagement",
      "Digital communication planning",
      "Digital marketing management",
      "Coordinated online activity",
    ],
  },
  advertising: {
    line: "Advertising research, consultancy and online advertising.",
    role: "Places the message where the intended audience will actually see it.",
    lead: "Advertising works best when creative communication is backed by a clear understanding of the audience and the objective behind the campaign.",
    body: "We bring advertising research, advertising consultancy and online advertising together within one considered marketing direction, including advertising delivered through websites.",
    capabilities: [
      "Advertising research",
      "Advertising consultancy",
      "Online advertising",
      "Advertising via websites",
      "Advertising strategy and planning",
    ],
  },
  relations: {
    line: "Public relations management and consistent communication.",
    role: "Shapes how the business is understood and the relationships it builds.",
    lead: "Clear communication helps a business build meaningful relationships with the audiences that matter to it.",
    body: "We provide public relations management and communication-focused marketing support, helping you speak with more consistency and purpose wherever your business is seen and discussed.",
    capabilities: [
      "Public relations management",
      "Communication planning",
      "Reputation-focused communication",
      "Audience relationships",
      "Coordinated brand communication",
    ],
  },
};

/** Three questions a marketing strategy should be able to answer. */
export const strategyQuestions = [
  { q: "Who are we trying to reach?", a: "The audiences that matter most to the business, and what they need." },
  { q: "What should we say?", a: "A clear position and message that the business can stand behind." },
  { q: "Where will it matter?", a: "The channels and moments where that message will be noticed." },
] as const;

/* ------------------------------------------------------------------
   About page content. Registered activities are verified; everything
   else is positioning and proposed brand messaging, written as intent
   rather than as history, size or results.
------------------------------------------------------------------- */

/** Registered business activities, as listed on the trade licence. */
export const registeredActivities: { name: string; discipline: ServiceId }[] = [
  { name: "Marketing Research & Consultancies", discipline: "strategy" },
  { name: "Marketing Management", discipline: "strategy" },
  { name: "Digital Marketing", discipline: "digital" },
  { name: "Online Advertising", discipline: "advertising" },
  { name: "Advertising Services via Websites", discipline: "advertising" },
  { name: "Advertising Researches & Consultancies", discipline: "advertising" },
  { name: "Public Relations Management", discipline: "relations" },
];

/** What good marketing needs to understand first. */
export const perspectiveLenses = [
  { title: "The business", text: "What it offers, how it works and what sets it apart." },
  { title: "Its audience", text: "Who it needs to reach, and what matters to them." },
  { title: "Its objectives", text: "What it is trying to achieve, and on what timescale." },
  { title: "Its environment", text: "The competitors, channels and conversations around it." },
] as const;

export type PrincipleId = "clarity" | "connection" | "purpose";

/** Proposed brand principles (messaging, not an established methodology). */
export const principles: { id: PrincipleId; title: string; text: string }[] = [
  {
    id: "clarity",
    title: "Clarity",
    text: "Marketing decisions should start from a clear understanding of the business, its audience and its objectives. When that picture is sharp, the choices that follow become easier to make and to explain.",
  },
  {
    id: "connection",
    title: "Connection",
    text: "Strategy, digital marketing, advertising and communication work best when they are considered together. Each one should strengthen the others rather than pull in its own direction.",
  },
  {
    id: "purpose",
    title: "Purpose",
    text: "Every activity should have a defined reason behind it and a clear link to what the business is trying to achieve. Doing less, with intent, is often worth more than doing everything.",
  },
];
