import {
  AtSign,
  Cloud,
  CloudUpload,
  CodeXml,
  Cpu,
  Globe,
  Headset,
  LayoutDashboard,
  LifeBuoy,
  Lightbulb,
  Network,
  Rocket,
  Server,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

/**
 * All ITQAAN services in one place. The homepage section, the /services
 * overview and every /services/[slug] detail page read from this file.
 *
 * DRAFT CONTENT: written as a starting point. Review and edit the wording to
 * match exactly what ITQAAN offers. No prices or statistics are included on
 * purpose; add them only when they're confirmed.
 */

export type Step = { title: string; text: string };
export type Faq = { question: string; answer: string };

export type Service = {
  slug: string;
  title: string;
  icon: LucideIcon;
  /** 3–6 words for the navbar mega menu. */
  tagline: string;
  /** One line for cards. */
  summary: string;
  /** Opening paragraphs on the detail page. */
  intro: string[];
  /** "What's included" checklist. */
  includes: string[];
  benefits: Step[];
  faqs: Faq[];
};

export type ServiceCategory = {
  slug: string;
  title: string;
  icon: LucideIcon;
  /** One line for the homepage card. */
  summary: string;
  /** Paragraph above the category's cards on /services. */
  description: string;
  /** How ITQAAN works for every service in this category. */
  process: Step[];
  services: Service[];
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    slug: "software-development",
    title: "Software Development",
    icon: CodeXml,
    summary:
      "Custom web, mobile and business applications built around how your organization actually works.",
    description:
      "From a company website to a full business system, we design and build software that fits your processes instead of forcing you to change them.",
    process: [
      {
        title: "Discover",
        text: "We learn how your organization works, who will use the software and what success looks like.",
      },
      {
        title: "Design",
        text: "We map the features, plan the architecture and design screens you can review before any code is written.",
      },
      {
        title: "Build & test",
        text: "We develop in short cycles, share progress regularly and test every feature before it reaches you.",
      },
      {
        title: "Launch & support",
        text: "We deploy, train your team and stay on hand to fix issues and add improvements.",
      },
    ],
    services: [
      {
        slug: "custom-software",
        tagline: "Built around your workflows",
        title: "Custom Software",
        icon: CodeXml,
        summary:
          "Software tailored to your workflows, from internal tools to complete platforms.",
        intro: [
          "Off-the-shelf software rarely fits the way your organization really works. We build custom applications around your processes, so your team spends less time on workarounds and more time on the work that matters.",
          "Whether you need a small internal tool or a complete platform, we take care of the whole journey: planning, design, development, deployment and ongoing support.",
        ],
        includes: [
          "Requirements workshops and a clear project scope",
          "User interface and experience design",
          "Secure, scalable back-end development",
          "Integration with the systems you already use",
          "Testing, deployment and staff training",
        ],
        benefits: [
          {
            title: "Fits how you work",
            text: "Built around your processes, not the other way round.",
          },
          {
            title: "Grows with you",
            text: "Architecture planned so new features and users don't mean a rebuild.",
          },
          {
            title: "You own it",
            text: "No per-seat licences for features you never use.",
          },
        ],
        faqs: [
          {
            question: "How long does a custom software project take?",
            answer:
              "It depends on scope. After the discovery stage we give you a written plan with milestones, so you know what will be delivered and when.",
          },
          {
            question: "Can you work with our existing systems?",
            answer:
              "Yes. We regularly connect new software to existing databases, accounting tools and other systems so information flows without double entry.",
          },
          {
            question: "Do you provide support after launch?",
            answer:
              "Yes. We offer ongoing support and maintenance so your software stays secure, up to date and keeps improving.",
          },
        ],
      },
      {
        slug: "web-development",
        tagline: "Fast, responsive websites",
        title: "Websites & Web Apps",
        icon: Globe,
        summary:
          "Fast, modern and responsive websites and web applications that work on every device.",
        intro: [
          "Your website is often the first impression people have of your organization. We design and build fast, modern websites that look great on every screen and make it easy for visitors to take the next step.",
          "For more complex needs, such as portals, booking systems or dashboards, we build full web applications with secure user accounts and real-time data.",
        ],
        includes: [
          "Custom design that reflects your brand",
          "Responsive layouts for phones, tablets and desktops",
          "Content management so your team can update pages",
          "Search engine and performance optimization",
          "Analytics and contact or enquiry forms",
        ],
        benefits: [
          {
            title: "Built for every screen",
            text: "Most visitors browse on their phones, so every page is designed mobile-first.",
          },
          {
            title: "Easy to find",
            text: "Clean structure and fast loading help your site rank in search results.",
          },
          {
            title: "Easy to update",
            text: "Edit content yourself without needing a developer for every change.",
          },
        ],
        faqs: [
          {
            question: "Will my website work on mobile phones?",
            answer:
              "Yes. Every site we build is fully responsive and tested on phones, tablets and desktops.",
          },
          {
            question: "Can I update the website myself?",
            answer:
              "Yes. We can include a content management system and show your team how to use it.",
          },
          {
            question: "Can you redesign our existing website?",
            answer:
              "Yes. We can refresh the design, improve speed and structure, and move your existing content across.",
          },
        ],
      },
      {
        slug: "mobile-apps",
        tagline: "Android and iOS apps",
        title: "Mobile App Development",
        icon: Smartphone,
        summary:
          "Reliable Android and iOS apps that put your services in your customers' pockets.",
        intro: [
          "Mobile apps let your customers and staff reach your services wherever they are. We build reliable, easy-to-use apps for Android and iOS, designed around the people who will use them every day.",
          "We handle everything from the first sketch to publishing in the app stores, and we keep your app updated as platforms change.",
        ],
        includes: [
          "App design focused on simple, clear user journeys",
          "Android and iOS development",
          "Secure sign-in, notifications and payments where needed",
          "Connection to your back-end systems",
          "App store publishing and ongoing updates",
        ],
        benefits: [
          {
            title: "Closer to your customers",
            text: "Give people an easy way to use your services from their phones.",
          },
          {
            title: "Works where they are",
            text: "Designed with real network conditions and everyday devices in mind.",
          },
          {
            title: "Kept up to date",
            text: "We maintain your app as Android and iOS evolve.",
          },
        ],
        faqs: [
          {
            question: "Do you build for both Android and iOS?",
            answer:
              "Yes. We can build for both platforms, often from a single shared codebase to save time and cost.",
          },
          {
            question: "Will you publish the app for us?",
            answer:
              "Yes. We prepare the store listings and handle submission to Google Play and the Apple App Store.",
          },
        ],
      },
      {
        slug: "business-systems",
        tagline: "Run operations in one place",
        title: "ERP & Business Systems",
        icon: LayoutDashboard,
        summary:
          "Systems that bring finance, inventory, HR and operations together in one place.",
        intro: [
          "When information lives in spreadsheets and separate tools, mistakes and delays follow. We implement and build business systems that bring finance, inventory, HR and operations together, so everyone works from the same accurate data.",
          "We configure the system around your organization, move your existing data across and train your team to use it with confidence.",
        ],
        includes: [
          "Process review and system planning",
          "Modules for finance, inventory, HR, sales and more",
          "Data migration from spreadsheets or older systems",
          "Role-based access and reporting dashboards",
          "Staff training and ongoing support",
        ],
        benefits: [
          {
            title: "One source of truth",
            text: "Every department works from the same up-to-date information.",
          },
          {
            title: "Better decisions",
            text: "Clear reports and dashboards show what's happening across the organization.",
          },
          {
            title: "Less manual work",
            text: "Automate routine tasks and reduce errors from re-typing data.",
          },
        ],
        faqs: [
          {
            question: "Can you move our data from spreadsheets?",
            answer:
              "Yes. We clean and import your existing data so you start the new system with accurate records.",
          },
          {
            question: "Can the system grow as we grow?",
            answer:
              "Yes. Modules and users can be added over time as your needs change.",
          },
        ],
      },
    ],
  },
  {
    slug: "ict-solutions",
    title: "ICT Solutions",
    icon: Network,
    summary:
      "Networks, systems and IT infrastructure that keep your teams connected, secure and productive.",
    description:
      "Reliable connectivity and well-run systems are the foundation of every modern organization. We design, install and secure the infrastructure your teams depend on.",
    process: [
      {
        title: "Assess",
        text: "We survey your site and current setup to understand your needs and any weak points.",
      },
      {
        title: "Plan",
        text: "We recommend the right design and equipment and agree on a clear plan and timeline.",
      },
      {
        title: "Install",
        text: "Our team installs and configures everything with minimal disruption to your work.",
      },
      {
        title: "Maintain",
        text: "We document the setup and keep it running smoothly with ongoing support.",
      },
    ],
    services: [
      {
        slug: "network-infrastructure",
        tagline: "Cabling, Wi-Fi and networking",
        title: "Network Infrastructure",
        icon: Network,
        summary:
          "Structured cabling, Wi-Fi and network design for fast, dependable connectivity.",
        intro: [
          "Slow or unreliable networks hold your whole team back. We design and install wired and wireless networks that keep everyone connected, from a single office to multiple sites.",
          "Every installation is planned for your building and usage, properly labelled and documented, so it's easy to manage and expand.",
        ],
        includes: [
          "Site survey and network design",
          "Structured cabling and rack installation",
          "Business-grade Wi-Fi coverage",
          "Router, switch and firewall configuration",
          "Documentation and handover",
        ],
        benefits: [
          {
            title: "Dependable connectivity",
            text: "A network planned for how many people and devices you really have.",
          },
          {
            title: "Ready to expand",
            text: "Clean, documented installations that are easy to grow.",
          },
          {
            title: "Fewer interruptions",
            text: "Quality equipment and setup reduce downtime.",
          },
        ],
        faqs: [
          {
            question: "Can you cover multiple floors or buildings?",
            answer:
              "Yes. We design coverage for your whole site and can link multiple locations securely.",
          },
          {
            question: "Do you supply the equipment?",
            answer:
              "We can recommend and supply suitable equipment, or work with hardware you already own.",
          },
        ],
      },
      {
        slug: "it-security",
        tagline: "Protect your systems and data",
        title: "IT Security",
        icon: ShieldCheck,
        summary:
          "Protection for your systems and data, from firewalls and backups to staff awareness.",
        intro: [
          "Cyber threats affect organizations of every size. We help you protect your systems, data and reputation with practical security measures that fit your organization.",
          "We start by finding the gaps, then put the right protections in place and help your team recognize risks.",
        ],
        includes: [
          "Security assessment of systems and networks",
          "Firewall and endpoint protection setup",
          "Secure backups and recovery planning",
          "Access control and account security",
          "Staff security awareness guidance",
        ],
        benefits: [
          {
            title: "Know your risks",
            text: "A clear picture of where you're exposed and what to fix first.",
          },
          {
            title: "Protect your data",
            text: "Backups and access controls keep important information safe.",
          },
          {
            title: "Recover quickly",
            text: "A plan for getting back up and running if something goes wrong.",
          },
        ],
        faqs: [
          {
            question: "Where should we start with security?",
            answer:
              "With an assessment. It shows your biggest risks so you can fix the most important things first.",
          },
          {
            question: "Do you help train our staff?",
            answer:
              "Yes. Many incidents start with a simple mistake, so we include practical awareness guidance for your team.",
          },
        ],
      },
      {
        slug: "systems-integration",
        tagline: "Devices that work together",
        title: "Hardware & Systems Integration",
        icon: Cpu,
        summary:
          "Computers, servers, printers and devices set up and connected to work together.",
        intro: [
          "Getting computers, servers, printers and other devices to work together smoothly takes careful setup. We supply, install and configure hardware so your systems work as one.",
          "From equipping a new office to upgrading existing machines, we make sure everything is set up correctly and ready to use.",
        ],
        includes: [
          "Hardware recommendations for your needs and budget",
          "Computer, server and peripheral setup",
          "Operating system and software installation",
          "User accounts and shared resources",
          "Asset documentation",
        ],
        benefits: [
          {
            title: "Ready to work",
            text: "Equipment arrives configured, so your team can start straight away.",
          },
          {
            title: "Right-sized spending",
            text: "Recommendations based on what you need, not the most expensive option.",
          },
          {
            title: "Everything connected",
            text: "Devices, users and shared resources set up to work together.",
          },
        ],
        faqs: [
          {
            question: "Can you equip a new office from scratch?",
            answer:
              "Yes. We can plan, supply and set up everything a new office needs, from computers to printers and networking.",
          },
        ],
      },
    ],
  },
  {
    slug: "cloud-infrastructure",
    title: "Cloud & Infrastructure",
    icon: Cloud,
    summary:
      "Reliable hosting, domains, servers and cloud migration designed for uptime and room to grow.",
    description:
      "Keep your website, email and applications online and secure. We provide and manage the hosting, domains and cloud services your organization runs on.",
    process: [
      {
        title: "Understand",
        text: "We look at your sites, applications and traffic to recommend the right setup.",
      },
      {
        title: "Set up",
        text: "We configure hosting, domains or servers with security and backups from day one.",
      },
      {
        title: "Move",
        text: "Where needed, we migrate your existing sites, email or data with minimal downtime.",
      },
      {
        title: "Monitor",
        text: "We keep watch, apply updates and help whenever you need changes.",
      },
    ],
    services: [
      {
        slug: "web-hosting",
        tagline: "Secure, fast hosting",
        title: "Web Hosting",
        icon: Server,
        summary:
          "Secure, fast hosting for websites and applications, with backups and support.",
        intro: [
          "A slow or unavailable website costs you visitors and trust. Our hosting keeps your website and applications fast, secure and online.",
          "Every plan includes security certificates and regular backups, and our team is available to help when you need it.",
        ],
        includes: [
          "Fast, secure hosting for websites and applications",
          "Free SSL certificates for secure connections",
          "Regular automatic backups",
          "Email accounts on your domain",
          "Help with setup and migration",
        ],
        benefits: [
          {
            title: "Fast and secure",
            text: "Modern infrastructure with SSL and security updates included.",
          },
          {
            title: "Backed up",
            text: "Regular backups so your site can be restored if anything goes wrong.",
          },
          {
            title: "Local support",
            text: "Talk to a team that understands your business.",
          },
        ],
        faqs: [
          {
            question: "Can you move my existing website to your hosting?",
            answer:
              "Yes. We handle the migration and keep downtime to a minimum.",
          },
          {
            question: "Which plan is right for me?",
            answer:
              "Contact us with a little about your website and traffic, and we'll recommend the right plan and send a quote.",
          },
        ],
      },
      {
        slug: "domains-email",
        tagline: "Your domain, your email",
        title: "Domains & Business Email",
        icon: AtSign,
        summary:
          "Professional domain names and email addresses that build trust in your brand.",
        intro: [
          "A professional domain and email address show customers they're dealing with an established organization. We register and manage your domain and set up reliable business email for your whole team.",
          "We take care of renewals and technical settings so your website and email keep working.",
        ],
        includes: [
          "Domain search and registration",
          "Renewals and DNS management",
          "Business email for your team on your domain",
          "Email security and spam filtering",
          "Setup on phones and computers",
        ],
        benefits: [
          {
            title: "Look professional",
            text: "Email from your own domain builds trust with customers.",
          },
          {
            title: "Nothing expires by accident",
            text: "We track renewals so your domain stays yours.",
          },
          {
            title: "Works everywhere",
            text: "Access your email on any device.",
          },
        ],
        faqs: [
          {
            question: "Can you transfer a domain we already own?",
            answer:
              "Yes. We can transfer your existing domain and manage it from now on.",
          },
          {
            question: "Can we keep our existing emails when switching?",
            answer:
              "Yes. We can migrate existing mailboxes so nothing is lost.",
          },
        ],
      },
      {
        slug: "cloud-servers",
        tagline: "Move to the cloud safely",
        title: "Cloud Servers & Migration",
        icon: CloudUpload,
        summary:
          "Move your systems to the cloud for flexibility, security and easier management.",
        intro: [
          "Cloud servers let you scale up when you need more power and avoid the cost and risk of maintaining hardware on-site. We help you choose the right cloud setup and move your systems safely.",
          "We plan each migration carefully, test thoroughly and manage the servers afterwards so they stay secure and up to date.",
        ],
        includes: [
          "Cloud readiness assessment",
          "Server setup and configuration",
          "Careful migration of applications and data",
          "Security, monitoring and backups",
          "Ongoing server management",
        ],
        benefits: [
          {
            title: "Scale when you need to",
            text: "Add capacity without buying new hardware.",
          },
          {
            title: "Access from anywhere",
            text: "Your team can securely reach systems wherever they work.",
          },
          {
            title: "Less to maintain",
            text: "No server room to power, cool and repair.",
          },
        ],
        faqs: [
          {
            question: "Will moving to the cloud disrupt our work?",
            answer:
              "We plan migrations to minimize disruption, often scheduling the final switch outside working hours.",
          },
        ],
      },
    ],
  },
  {
    slug: "consultancy-support",
    title: "Consultancy & Support",
    icon: Headset,
    summary:
      "Expert IT guidance and responsive support to plan, implement and maintain your technology.",
    description:
      "Technology works best with the right advice and dependable support behind it. We help you plan wisely and keep everything running day to day.",
    process: [
      {
        title: "Listen",
        text: "We start by understanding your goals, challenges and current technology.",
      },
      {
        title: "Advise",
        text: "We give clear, practical recommendations in plain language.",
      },
      {
        title: "Implement",
        text: "We help put the plan into action, alongside your team.",
      },
      {
        title: "Support",
        text: "We stay available to solve problems and keep improving.",
      },
    ],
    services: [
      {
        slug: "it-consultancy",
        tagline: "Plan the right technology",
        title: "IT Consultancy",
        icon: Lightbulb,
        summary:
          "Independent advice to help you plan, choose and invest in the right technology.",
        intro: [
          "Choosing the right technology is a big decision. We give you clear, independent advice so you invest in solutions that genuinely fit your goals and budget.",
          "From a one-off review to an ongoing advisory relationship, we explain options in plain language and help you plan with confidence.",
        ],
        includes: [
          "Review of your current IT setup",
          "Technology roadmaps and planning",
          "Help choosing software and vendors",
          "Budget and priority recommendations",
          "Project oversight on request",
        ],
        benefits: [
          {
            title: "Spend wisely",
            text: "Invest in what matters most and avoid costly mistakes.",
          },
          {
            title: "Plain language",
            text: "Advice your whole leadership team can understand.",
          },
          {
            title: "A clear plan",
            text: "Know what to do next, and why.",
          },
        ],
        faqs: [
          {
            question: "Do you only recommend your own services?",
            answer:
              "No. We recommend what's right for you, even if that means using another provider's product.",
          },
        ],
      },
      {
        slug: "managed-support",
        tagline: "IT help when you need it",
        title: "Managed IT Support",
        icon: LifeBuoy,
        summary:
          "Responsive help desk and proactive maintenance that keep your systems running.",
        intro: [
          "When technology stops working, your team stops too. Our support team responds quickly to problems and works behind the scenes to stop issues before they happen.",
          "Think of us as your IT department, without the cost of building one in-house.",
        ],
        includes: [
          "Help desk for your staff",
          "Remote and on-site support",
          "Updates, patches and preventive maintenance",
          "Monitoring of key systems",
          "Regular reports and recommendations",
        ],
        benefits: [
          {
            title: "Quick help",
            text: "A team that responds when your staff need support.",
          },
          {
            title: "Fewer problems",
            text: "Preventive maintenance catches issues early.",
          },
          {
            title: "Predictable costs",
            text: "Support arrangements you can plan around.",
          },
        ],
        faqs: [
          {
            question: "Can you support us remotely?",
            answer:
              "Yes. Most issues are solved remotely, and we come on-site when needed.",
          },
        ],
      },
      {
        slug: "digital-transformation",
        tagline: "From paper to digital",
        title: "Digital Transformation",
        icon: Rocket,
        summary:
          "Move from paper and manual processes to efficient digital ways of working.",
        intro: [
          "Paper forms, manual records and disconnected tools slow organizations down. We help you move to digital ways of working that save time, reduce errors and give you better information.",
          "We take it step by step, starting with the changes that make the biggest difference, and support your team through every stage.",
        ],
        includes: [
          "Review of current processes",
          "A step-by-step digital roadmap",
          "Selection and setup of the right tools",
          "Data and document digitization",
          "Training and change support for staff",
        ],
        benefits: [
          {
            title: "Work faster",
            text: "Replace slow manual steps with simple digital ones.",
          },
          {
            title: "Better information",
            text: "Accurate data you can use to make decisions.",
          },
          {
            title: "Bring people along",
            text: "Training and support so the change really sticks.",
          },
        ],
        faqs: [
          {
            question: "Where should we start?",
            answer:
              "With a short review of your processes. We'll identify the changes that bring the quickest, biggest benefit.",
          },
        ],
      },
    ],
  },
];

export const ALL_SERVICES = SERVICE_CATEGORIES.flatMap((category) =>
  category.services.map((service) => ({ ...service, category }))
);

export function getService(slug: string) {
  return ALL_SERVICES.find((s) => s.slug === slug) ?? null;
}
