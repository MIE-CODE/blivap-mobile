export type LearnSection = { title: string; body: string };

export type LearnPage = {
  slug: string;
  title: string;
  intro: string;
  sections: LearnSection[];
};

export const LEARN_PAGES: LearnPage[] = [
  {
    slug: "what-we-do",
    title: "What we do",
    intro:
      "Blivap connects people who need a donation with willing donors. Blood, plasma, platelets, organs, tissue, and reproductive donation all live on one platform, with screening and matching for each pathway.",
    sections: [
      {
        title: "Blood, plasma, and platelets",
        body: "Match whole blood, plasma, and platelet donors with people who need them, through verified facilities.",
      },
      {
        title: "Organs and tissue",
        body: "Coordinate kidney, liver, cornea, skin, bone, and other organ or tissue donations with the right screening.",
      },
      {
        title: "Reproductive and other gifts",
        body: "Sperm, eggs, surrogacy, milk, cord blood, and research participation, each with its own eligibility check.",
      },
    ],
  },
  {
    slug: "about-blood",
    title: "About blood",
    intro:
      "This page is about blood. Blivap also matches plasma, organs, tissue, and other donations.",
    sections: [
      {
        title: "Understanding blood",
        body: "Blood circulates through our bodies, delivering nutrients and oxygen and removing waste. It consists of plasma, red and white blood cells, and platelets. Understanding types, compatibility, and the donation process matters for donors and recipients.",
      },
      {
        title: "Rh factor",
        body: "Rh+ or Rh− is determined by the presence or absence of the Rh antigen. Rh+ is most common. Rh− can receive Rh− or Rh+.",
      },
      {
        title: "Why donation matters",
        body: "Donations save lives every day in surgery, trauma, cancer treatment, and chronic conditions. One donation can help up to three people.",
      },
    ],
  },
  {
    slug: "about-donating",
    title: "About donating",
    intro:
      "You can give blood, plasma, platelets, an organ, tissue, or a reproductive donation. Register, complete screening for that pathway, and book when you are eligible.",
    sections: [
      {
        title: "Step 1: Register",
        body: "Create your account and complete your donor profile. Your data is protected.",
      },
      {
        title: "Step 2: Book",
        body: "Schedule at a convenient time and location. Choose from centers across Nigeria.",
      },
      {
        title: "Step 3: Donate",
        body: "Visit the center, donate with trained staff, and help save lives.",
      },
    ],
  },
  {
    slug: "about-sperm",
    title: "About sperm donation",
    intro:
      "Sperm donation is one reproductive pathway. Blivap also covers eggs, blood, organs, tissue, and more.",
    sections: [
      {
        title: "Helping families grow",
        body: "Sperm donation helps individuals and couples start a family. Our platform connects donors with those in need, with privacy, safety, and quality throughout.",
      },
      {
        title: "For donors",
        body: "Help others while earning fair compensation. Confidential, safe process with screening and support.",
      },
      {
        title: "For recipients",
        body: "Find compatible donors. Quality, safety, and compatibility matching with detailed profiles.",
      },
    ],
  },
  {
    slug: "giving-blood",
    title: "Giving blood",
    intro:
      "Blood is one donation on Blivap. The same platform also coordinates plasma, platelets, organs, tissue, and reproductive donation.",
    sections: [
      {
        title: "The gift of life",
        body: "Giving blood is one of the most selfless acts you can do. Your donation can save up to three lives. Every donation matters.",
      },
      {
        title: "Frequency",
        body: "Whole blood: every 56 days. Platelets: every 7 days. Plasma: every 28 days.",
      },
      {
        title: "Ready to give?",
        body: "Join thousands of donors making a difference. The process takes less than an hour.",
      },
    ],
  },
  {
    slug: "education",
    title: "Education",
    intro:
      "Blivap covers more than one kind of gift. Learn how blood, plasma, organs, tissue, and reproductive donation work, and how you can take part.",
    sections: [
      {
        title: "For donors",
        body: "Pre-donation preparation and requirements, what to expect during donation, post-donation care and recovery, and health benefits of regular donation.",
      },
      {
        title: "For recipients",
        body: "How matching works for blood, organs, tissue, and more. How to find compatible donors, the donation process and timeline, and safety and quality assurance.",
      },
      {
        title: "Resources",
        body: "Access guides, FAQs, research articles, and educational materials to expand your knowledge about donation.",
      },
    ],
  },
  {
    slug: "healthcare",
    title: "Healthcare",
    intro:
      "Healthcare professionals play a crucial role. Blivap gives you tools to connect with donors, manage appointments, and ensure safe donations.",
    sections: [
      {
        title: "Donor management",
        body: "Access verified donors and manage appointments through our platform. Streamline your workflow.",
      },
      {
        title: "Patient matching",
        body: "Find compatible donors with our matching system. Instant notifications when matches are found.",
      },
      {
        title: "Resources",
        body: "Educational materials, research data, and best practices. Stay updated with medical guidelines.",
      },
    ],
  },
  {
    slug: "healthcare-professionals",
    title: "Healthcare professionals",
    intro:
      "Healthcare professionals are essential to our mission. Blivap gives you tools to connect with donors, manage donation processes, and improve outcomes for your patients.",
    sections: [
      {
        title: "Donor network",
        body: "Access verified donors and find compatible matches. Real-time availability so you can find donors when needed.",
      },
      {
        title: "Appointment management",
        body: "Schedule and manage donation appointments in one place. Automated reminders keep everyone informed.",
      },
      {
        title: "Patient records",
        body: "Secure records of donations and outcomes. Easy access to patient history and donation tracking.",
      },
      {
        title: "Why partner with us",
        body: "Streamlined workflow, 24/7 access to the donor network, automated matching, reporting, dedicated account management, training, technical support, and regular updates. Contact us to register your facility.",
      },
    ],
  },
  {
    slug: "our-expertise",
    title: "Our expertise",
    intro:
      "Blivap combines healthcare, technology, and community building to make donation services accessible, safe, and effective.",
    sections: [
      {
        title: "Safety first",
        body: "Highest standards of safety and quality. Partner facilities are certified and regularly audited.",
      },
      {
        title: "Quality assurance",
        body: "Rigorous screening and matching. We follow international best practices and local regulations.",
      },
      {
        title: "Community focus",
        body: "We understand community needs and work to improve access to life-saving donations.",
      },
    ],
  },
  {
    slug: "research",
    title: "Research",
    intro:
      "Blivap supports research across donation pathways — blood products, organs, tissue, therapeutics, diagnostics, and healthcare knowledge.",
    sections: [
      {
        title: "Donation science",
        body: "Storage, matching, and safety across blood, organs, tissue, and other donations.",
      },
      {
        title: "Diagnostics",
        body: "New diagnostic tools and methods. Early detection and precision medicine.",
      },
      {
        title: "Healthcare knowledge",
        body: "Best practices to improve delivery and patient care. Evidence-based practices.",
      },
    ],
  },
  {
    slug: "researchers",
    title: "For researchers",
    intro:
      "Blivap gives researchers access to data, tools, and resources. Join our community and contribute to discoveries that improve healthcare outcomes.",
    sections: [
      {
        title: "Data access",
        body: "Anonymized, aggregated data with privacy standards. Analytics to identify patterns and trends.",
      },
      {
        title: "Research tools",
        body: "Platform tools and APIs for studies and donation patterns. Analytics and visualization.",
      },
      {
        title: "Collaboration",
        body: "Connect with researchers and institutions. Share findings and build on each other's work.",
      },
    ],
  },
  {
    slug: "working-at",
    title: "Working at Blivap",
    intro:
      "We're building a team of people dedicated to saving lives and improving healthcare access.",
    sections: [
      {
        title: "Our mission",
        body: "We make every kind of donation easier to give and receive. Every team member plays a part.",
      },
      {
        title: "Our culture",
        body: "Collaboration, innovation, and impact. We keep an inclusive, supportive work environment.",
      },
      {
        title: "Open positions",
        body: "We're always looking for talented people in engineering, healthcare, marketing, and operations.",
      },
    ],
  },
];

export function learnPageBySlug(slug: string | undefined) {
  return LEARN_PAGES.find((page) => page.slug === slug) ?? null;
}
