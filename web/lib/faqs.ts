/**
 * FAQs shown on /faqs (and in its search-engine structured data).
 *
 * DRAFT CONTENT written from ITQAAN's services. No prices, timelines or
 * guarantees are stated; answers point to a quote or to support instead.
 * Review and adjust before launch.
 */

export type Faq = { question: string; answer: string };
export type FaqGroup = { slug: string; title: string; faqs: Faq[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    slug: "general",
    title: "General",
    faqs: [
      {
        question: "What does ITQAAN Technology Solutions do?",
        answer:
          "We design, develop and support technology for businesses, institutions and organizations: custom software, websites and mobile apps, ICT and network infrastructure, cloud hosting, domains and email, and IT consultancy and support.",
      },
      {
        question: "Where are you based?",
        answer:
          "Our head office is at Reef Tower, Shangaani, Mogadishu, Somalia. We work with clients in person and remotely.",
      },
      {
        question: "What kinds of organizations do you work with?",
        answer:
          "Businesses of every size, schools and universities, healthcare providers, NGOs and public institutions. If your organization uses technology, we can help.",
      },
      {
        question: "How do I get started?",
        answer:
          "Send us a short message through our contact page describing what you need. We'll reply to arrange a conversation and, if it's a good fit, prepare a proposal.",
      },
    ],
  },
  {
    slug: "services",
    title: "Services & Projects",
    faqs: [
      {
        question: "Can you build software tailored to our processes?",
        answer:
          "Yes. Custom software is one of our core services. We start by understanding how your organization works, then design and build a system around it, rather than forcing you to change how you work.",
      },
      {
        question: "Do you build mobile apps for Android and iOS?",
        answer:
          "Yes. We build apps for both platforms and can publish them to Google Play and the Apple App Store for you.",
      },
      {
        question: "Can you redesign our existing website?",
        answer:
          "Yes. We can refresh the design, improve speed and structure, and move your existing content across to the new site.",
      },
      {
        question: "Can new systems work with the tools we already use?",
        answer:
          "Usually, yes. We regularly connect new software to existing databases, accounting tools and other systems so information flows without double entry.",
      },
      {
        question: "How long does a project take?",
        answer:
          "It depends on the scope. After an initial discovery conversation, we give you a written plan with milestones, so you know what will be delivered and when.",
      },
    ],
  },
  {
    slug: "pricing",
    title: "Pricing & Payments",
    faqs: [
      {
        question: "How much does a project cost?",
        answer:
          "Every project is different, so we quote based on what you need. Tell us about your project and we'll send a clear quote with no hidden costs.",
      },
      {
        question: "Do you offer hosting plans?",
        answer:
          "Yes. We offer hosting for websites and applications, including SSL certificates and regular backups. Contact us and we'll recommend the right plan for your site and traffic.",
      },
      {
        question: "How do I pay?",
        answer:
          "Invoices are sent by email and include the accepted payment methods and account details. If you have a question about an invoice, contact us with the invoice number.",
      },
      {
        question: "Are there ongoing costs after a project is finished?",
        answer:
          "Some services, such as hosting, domains, email and support plans, are renewed regularly. We explain any ongoing costs clearly in your proposal before you commit.",
      },
    ],
  },
  {
    slug: "support",
    title: "Support & Maintenance",
    faqs: [
      {
        question: "Do you provide support after launch?",
        answer:
          "Yes. We stay available after launch to fix issues, keep your systems secure and up to date, and help you add improvements over time.",
      },
      {
        question: "How do I report a problem?",
        answer:
          "Contact our support team with the service affected, what happened, any error message and when it started. Clear details help us solve the problem quickly.",
      },
      {
        question: "Can you support us remotely?",
        answer:
          "Yes. Most issues are solved remotely, and our team can come on-site when needed.",
      },
      {
        question: "Do you train our staff?",
        answer:
          "Yes. Training is part of every launch, so your team is confident using the new system from day one.",
      },
    ],
  },
  {
    slug: "security",
    title: "Security & Data",
    faqs: [
      {
        question: "How do you keep our data secure?",
        answer:
          "We build security in from the start: secure connections, controlled access, regular updates and backups. We can also review your current setup and recommend improvements.",
      },
      {
        question: "Who owns the software and data?",
        answer:
          "Your data belongs to you. Ownership of custom software is set out clearly in your agreement before the project begins.",
      },
      {
        question: "Can you help us recover from a security incident?",
        answer:
          "Yes. Contact us straight away. We'll help contain the problem, restore your systems from backups where possible, and put measures in place to prevent it happening again.",
      },
    ],
  },
];

export const FAQ_COUNT = FAQ_GROUPS.reduce((n, g) => n + g.faqs.length, 0);
