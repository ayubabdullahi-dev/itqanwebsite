import {
  AtSign,
  CreditCard,
  Globe,
  LifeBuoy,
  Rocket,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import type { Block } from "@/lib/blog";

/**
 * Help Center content. The /help-center home page, its search and every
 * /help-center/[slug] article read from here.
 *
 * DRAFT CONTENT written from ITQAAN's services. Steps are kept general on
 * purpose: anything only ITQAAN knows (server names, prices, support hours,
 * portal links) is referred to "your welcome email" or "our support team".
 * Review and add the exact details before launch.
 */

export type HelpArticle = {
  slug: string;
  title: string;
  /** One line shown in lists and search results. */
  summary: string;
  body: Block[];
};

export type HelpCollection = {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  articles: HelpArticle[];
};

export const HELP_COLLECTIONS: HelpCollection[] = [
  {
    slug: "getting-started",
    title: "Getting Started",
    description: "Working with ITQAAN for the first time: what to expect and how to reach us.",
    icon: Rocket,
    articles: [
      {
        slug: "how-projects-work",
        title: "How a project with ITQAAN works",
        summary: "From the first conversation to launch and ongoing support.",
        body: [
          {
            type: "p",
            text: "Every project follows the same clear path, so you always know what's happening and what comes next.",
          },
          {
            type: "ol",
            items: [
              "Discovery: we talk about your goals, your users and how your organization works today.",
              "Proposal: you receive a written scope, timeline and quote to review.",
              "Design and build: we work in stages and share progress regularly for your feedback.",
              "Testing and launch: we test everything, go live together and train your team.",
              "Support: we stay available to fix issues and help you improve over time.",
            ],
          },
          {
            type: "p",
            text: "You'll have a named contact at ITQAAN throughout the project, so you always know who to ask.",
          },
        ],
      },
      {
        slug: "contact-support",
        title: "How to contact our support team",
        summary: "The fastest ways to get help, and what to include in your message.",
        body: [
          {
            type: "p",
            text: "You can reach our team by email or through the contact form on our website. Existing clients can also contact their project or account contact directly.",
          },
          { type: "h2", text: "Help us help you faster" },
          {
            type: "ul",
            items: [
              "Your organization's name and the service the issue relates to.",
              "What you were trying to do and what happened instead.",
              "Any error message, copied exactly or as a screenshot.",
              "When the problem started and whether it affects everyone or one person.",
            ],
          },
          {
            type: "p",
            text: "Clear details mean we can often solve the problem on the first reply, without back-and-forth.",
          },
        ],
      },
      {
        slug: "request-a-quote",
        title: "How to request a quote",
        summary: "What we need from you to prepare an accurate proposal.",
        body: [
          {
            type: "p",
            text: "Send us a short description of what you need through our contact page. A few sentences are enough to start; we'll ask follow-up questions if needed.",
          },
          {
            type: "ul",
            items: [
              "What you want to achieve, such as a new website, a business system or better network coverage.",
              "Who will use it and roughly how many people.",
              "Any deadlines or important dates.",
              "Systems or tools you already use that it should work with.",
            ],
          },
          {
            type: "p",
            text: "For larger projects we'll suggest a short discovery meeting first, so the quote reflects exactly what you need.",
          },
        ],
      },
    ],
  },
  {
    slug: "websites-hosting",
    title: "Websites & Hosting",
    description: "Managing your website, hosting, backups and SSL certificates.",
    icon: Globe,
    articles: [
      {
        slug: "update-website-content",
        title: "How to update your website content",
        summary: "Edit pages, images and news yourself using your content management system.",
        body: [
          {
            type: "p",
            text: "If your website includes a content management system, you can update most text and images yourself. Your login address and account were included in your website handover.",
          },
          {
            type: "ol",
            items: [
              "Sign in to your website's admin area with your account.",
              "Open the page or post you want to change.",
              "Edit the text or replace images, then preview your changes.",
              "Publish when you're happy. Changes usually appear immediately.",
            ],
          },
          {
            type: "p",
            text: "Need a new page type, a layout change or a feature that isn't available in the editor? Contact us and we'll take care of it.",
          },
        ],
      },
      {
        slug: "website-down",
        title: "My website is not loading: what to check",
        summary: "Quick checks before contacting support, and what to send us.",
        body: [
          {
            type: "ol",
            items: [
              "Try opening the website on another device or network, such as mobile data.",
              "Check that your domain hasn't expired; renewal reminders are sent by email.",
              "Clear your browser cache or try a private browsing window.",
              "Note any error message shown on the page.",
            ],
          },
          {
            type: "p",
            text: "If the site still doesn't load, contact our support team with the website address, the error message and the time you noticed the problem.",
          },
        ],
      },
      {
        slug: "backups-ssl",
        title: "Backups and SSL certificates explained",
        summary: "How your website is backed up and kept secure.",
        body: [
          {
            type: "p",
            text: "Hosting with ITQAAN includes SSL certificates, which make your website load over a secure https connection and show the padlock in visitors' browsers.",
          },
          {
            type: "p",
            text: "Your website is also backed up regularly. If something goes wrong, such as an accidental deletion, we can restore a recent copy.",
          },
          {
            type: "p",
            text: "To request a restore, contact support with the website address and roughly when the site was last working correctly.",
          },
        ],
      },
    ],
  },
  {
    slug: "domains-email",
    title: "Domains & Email",
    description: "Business email setup, domain renewals and moving to ITQAAN.",
    icon: AtSign,
    articles: [
      {
        slug: "set-up-email-on-phone",
        title: "Set up your business email on a phone or computer",
        summary: "Add your ITQAAN email account to Outlook, Gmail, iPhone or Android.",
        body: [
          {
            type: "p",
            text: "You can use your business email in most email apps. You'll need your full email address, your password and the mail server details from your welcome email.",
          },
          {
            type: "ol",
            items: [
              "Open your email app and choose to add a new account.",
              "Enter your full email address and password.",
              "If the app doesn't find the settings automatically, choose manual setup (IMAP).",
              "Enter the incoming and outgoing server details from your welcome email.",
              "Save, then send yourself a test message to confirm it works.",
            ],
          },
          {
            type: "p",
            text: "Can't find your server details or getting a password error? Contact support and we'll walk you through it.",
          },
        ],
      },
      {
        slug: "reset-email-password",
        title: "Reset an email password",
        summary: "What to do if you or a team member is locked out.",
        body: [
          {
            type: "p",
            text: "For security, email password resets are handled by your organization's account administrator or by our support team.",
          },
          {
            type: "ul",
            items: [
              "If your organization has an administrator, ask them to reset the password.",
              "Otherwise, contact support from an authorized contact at your organization.",
              "After the reset, update the password on every device that uses the account.",
            ],
          },
        ],
      },
      {
        slug: "domain-renewal-transfer",
        title: "Domain renewals and transfers",
        summary: "Keeping your domain active and moving an existing domain to ITQAAN.",
        body: [
          {
            type: "p",
            text: "Domains must be renewed before they expire, or your website and email will stop working. We send renewal reminders by email well before the expiry date.",
          },
          { type: "h2", text: "Moving a domain to ITQAAN" },
          {
            type: "ol",
            items: [
              "Make sure the domain is unlocked at your current provider.",
              "Request the transfer authorization code from your current provider.",
              "Send us the domain name and the code, and we'll handle the rest.",
            ],
          },
          {
            type: "p",
            text: "We'll make sure your website and email keep working during the move.",
          },
        ],
      },
    ],
  },
  {
    slug: "software-systems",
    title: "Software & Systems",
    description: "Using, updating and requesting changes to software we built for you.",
    icon: LifeBuoy,
    articles: [
      {
        slug: "report-a-bug",
        title: "How to report a problem in your software",
        summary: "Give us the details we need to fix it quickly.",
        body: [
          {
            type: "p",
            text: "If something in your system isn't working as expected, report it to our support team with as much detail as possible.",
          },
          {
            type: "ul",
            items: [
              "Which screen or feature the problem is on.",
              "The steps you took just before it happened.",
              "What you expected to happen, and what happened instead.",
              "A screenshot, and the user account affected.",
            ],
          },
          {
            type: "p",
            text: "Urgent problems that stop your team from working are handled first, so let us know if that's the case.",
          },
        ],
      },
      {
        slug: "request-new-feature",
        title: "Requesting a new feature or change",
        summary: "How changes to your software are planned and delivered.",
        body: [
          {
            type: "p",
            text: "Your software can grow with your organization. Send us a description of the change you'd like and why it would help.",
          },
          {
            type: "ol",
            items: [
              "We review the request and ask any questions.",
              "You receive an estimate of the time and cost.",
              "Once approved, we schedule, build and test the change.",
              "We release it and update your team.",
            ],
          },
        ],
      },
      {
        slug: "user-accounts",
        title: "Adding and removing user accounts",
        summary: "Managing who has access to your system.",
        body: [
          {
            type: "p",
            text: "Your system's administrators can usually add and remove users from the settings or users area. Give each person only the access they need for their role.",
          },
          {
            type: "p",
            text: "When someone leaves your organization, remove or disable their account straight away. If you don't have administrator access, contact support from an authorized contact.",
          },
        ],
      },
    ],
  },
  {
    slug: "billing-accounts",
    title: "Billing & Accounts",
    description: "Invoices, payments, renewals and updating your organization's details.",
    icon: CreditCard,
    articles: [
      {
        slug: "invoices-payments",
        title: "Invoices and payments",
        summary: "How you're invoiced and how to pay.",
        body: [
          {
            type: "p",
            text: "Invoices are sent by email to your organization's billing contact. Each invoice shows what it covers, the amount and the payment due date.",
          },
          {
            type: "p",
            text: "Accepted payment methods and account details are listed on your invoice. If you have a question about an invoice, contact us and include the invoice number.",
          },
        ],
      },
      {
        slug: "update-billing-details",
        title: "Update your billing or contact details",
        summary: "Change the billing contact, address or organization name on your account.",
        body: [
          {
            type: "p",
            text: "To keep invoices and renewal reminders reaching the right person, let us know whenever your billing contact or organization details change.",
          },
          {
            type: "p",
            text: "Send the updated details from an authorized contact at your organization, and we'll confirm once your account is updated.",
          },
        ],
      },
    ],
  },
  {
    slug: "security",
    title: "IT Support & Security",
    description: "Keeping your accounts and data safe, and what to do if something goes wrong.",
    icon: ShieldCheck,
    articles: [
      {
        slug: "suspicious-email",
        title: "I received a suspicious email: what should I do?",
        summary: "How to recognize phishing and respond safely.",
        body: [
          {
            type: "ul",
            items: [
              "Don't click links or open attachments in the message.",
              "Check the sender's real address, not just the display name.",
              "Be wary of urgent requests for passwords, payments or personal details.",
              "If you're unsure, contact the sender through a known phone number or address.",
            ],
          },
          {
            type: "p",
            text: "If you already clicked a link or entered your password, change your password immediately and contact our support team.",
          },
        ],
      },
      {
        slug: "two-step-verification",
        title: "Protect your accounts with two-step verification",
        summary: "Add a second layer of security to email and important systems.",
        body: [
          {
            type: "p",
            text: "Two-step verification asks for a code from your phone as well as your password, so a stolen password alone isn't enough to get in.",
          },
          {
            type: "ol",
            items: [
              "Open your account's security settings.",
              "Turn on two-step verification and choose an authenticator app or text messages.",
              "Save your backup codes somewhere safe.",
            ],
          },
          {
            type: "p",
            text: "We can help you roll out two-step verification across your whole organization. Contact us to arrange it.",
          },
        ],
      },
    ],
  },
];

export const ALL_ARTICLES = HELP_COLLECTIONS.flatMap((collection) =>
  collection.articles.map((article) => ({ ...article, collection }))
);

export function getArticle(slug: string) {
  return ALL_ARTICLES.find((a) => a.slug === slug) ?? null;
}

/** Plain data for the client-side search (no icons or components). */
export const SEARCH_INDEX = ALL_ARTICLES.map((a) => ({
  slug: a.slug,
  title: a.title,
  summary: a.summary,
  collection: a.collection.title,
  text: a.body
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : ""))
    .join(" "),
}));

export type SearchEntry = (typeof SEARCH_INDEX)[number];

/** Shown under "Popular articles" on the home page. */
export const POPULAR = [
  "set-up-email-on-phone",
  "website-down",
  "contact-support",
  "reset-email-password",
  "domain-renewal-transfer",
  "suspicious-email",
];
