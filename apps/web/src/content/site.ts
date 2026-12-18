export type StatusTone = "received" | "progress" | "ready" | "completed";

export interface ProductContent {
  slug: "web" | "track" | "book" | "menu";
  chip: string;
  tone: StatusTone;
  title: string;
  summary: string;
  eyebrow: string;
  headline: string;
  problemTitle: string;
  problemBody: string;
  solutionTitle: string;
  solutionBody: string;
  benefits: readonly [
    { title: string; body: string },
    { title: string; body: string },
    { title: string; body: string },
  ];
  screenshotLabel: string;
  faq: ReadonlyArray<{ question: string; answer: string }>;
}

export const SITE = {
  brand: {
    name: "Qevyra",
    tagline: "Digitalization, made simple. Made in Nepal.",
    copyright: "© 2026 Qevyra",
  },
  nav: {
    links: [
      { label: "Products", href: "/#products" },
      { label: "How it works", href: "/how-it-works" },
      { label: "FAQ", href: "/#faq" },
      { label: "Contact", href: "/contact" },
    ],
    ctaLabel: "Book a free demo",
  },
  hero: {
    eyebrow: "Digitalization, made simple",
    headline: "No more “is it ready?” calls.",
    subline:
      "We build your website, then add simple tools for tracking, booking and QR menus. Your customers get answers. Your team gets its day back.",
    primaryCta: "Book a free demo",
    secondaryCta: "See how it works",
    secondaryHref: "/#how-it-works",
    note: "No app to download. Works on any phone.",
    mockup: {
      businessName: "Sharma Auto Care",
      ticketCode: "TK-482910",
      states: [
        {
          tone: "progress" as StatusTone,
          chip: "In progress",
          title: "We are working on your bike.",
          note: "We will update this page as soon as it is ready.",
          activeSteps: 2,
        },
        {
          tone: "ready" as StatusTone,
          chip: "Ready for pickup",
          title: "Your bike is ready.",
          note: "Come by any time before 6 pm.",
          activeSteps: 3,
        },
      ],
      steps: ["Received", "In progress", "Ready"] as const,
    },
  },
  problem: {
    eyebrow: "The problem",
    headline: "Same call, ten times a day.",
    cards: [
      {
        title: "“Is it ready yet?”",
        body: "Garages, tailors and laundries stop work to answer the phone.",
      },
      {
        title: "Bookings in notebooks",
        body: "Tables and rooms are lost between messages, calls and paper.",
      },
      {
        title: "Waiters running back and forth",
        body: "Orders take longer than they should, and guests wait.",
      },
    ],
  },
  productsSection: {
    eyebrow: "Products",
    headline: "One partner. Start with a website, add tools when you need them.",
  },
  products: [
    {
      slug: "web",
      chip: "Web",
      tone: "received",
      title: "Qevyra Web",
      summary: "A clear website that makes your business look as good as it is.",
      eyebrow: "Qevyra Web",
      headline: "A fast, clear website built for your business.",
      problemTitle: "Customers search for you and find an old Facebook page.",
      problemBody:
        "Hours, location, services and phone numbers get buried in posts. People call just to ask if you are open.",
      solutionTitle: "One clean link with everything customers look for.",
      solutionBody:
        "We set up your mobile-friendly site with your hours, services, map link and direct call or WhatsApp buttons.",
      benefits: [
        {
          title: "Built for phones first",
          body: "Loads quickly on mobile data and reads clearly on any screen.",
        },
        {
          title: "Easy to update",
          body: "Change hours, prices or photos without waiting on an agency.",
        },
        {
          title: "Ready for tools later",
          body: "Add Track, Book or Menu whenever your shop is ready.",
        },
      ],
      screenshotLabel: "[PLACEHOLDER: Qevyra Web screenshot (1200×750 WebP)]",
      faq: [
        {
          question: "Do I need to write all the text myself?",
          answer: "No. We help structure your services, hours and contact details during setup.",
        },
        {
          question: "Can it work in Nepali and English?",
          answer: "Yes. We can set up both English and Nepali on your pages.",
        },
      ],
    },
    {
      slug: "track",
      chip: "Track",
      tone: "progress",
      title: "Qevyra Track",
      summary: "Customers follow their order by link or QR. No more status calls.",
      eyebrow: "Qevyra Track",
      headline: "Every repair and order, visible on the customer's phone.",
      problemTitle: "Your team stops work to answer status calls.",
      problemBody:
        "Garages, repair shops, tailors and dry cleaners spend hours checking where an item is and calling customers back.",
      solutionTitle: "Share one link or QR code on the receipt.",
      solutionBody:
        "Customers enter their ticket code or phone number to see the live step—Received, In progress, or Ready for pickup.",
      benefits: [
        {
          title: "Your own stage names",
          body: "Use the exact steps your shop already follows, from 2 stages up to 10.",
        },
        {
          title: "Fewer interruptions",
          body: "Customers check their phone instead of calling the counter.",
        },
        {
          title: "Bill ready at pickup",
          body: "Show the final total only when the job is marked ready or completed.",
        },
      ],
      screenshotLabel: "[PLACEHOLDER: Qevyra Track screenshot (1200×750 WebP)]",
      faq: [
        {
          question: "Do customers need to install an app?",
          answer: "No. They open the link or scan the QR code in their phone browser.",
        },
        {
          question: "Can I customize the status steps?",
          answer: "Yes. Name each stage to match how your workshop or store runs.",
        },
      ],
    },
    {
      slug: "book",
      chip: "Book",
      tone: "ready",
      title: "Qevyra Book",
      summary: "Tables and rooms booked in one place, for restaurants and hotels.",
      eyebrow: "Qevyra Book",
      headline: "Simple bookings without messy notebooks.",
      problemTitle: "Bookings arrive across calls, WhatsApp and paper.",
      problemBody:
        "Double-booked tables, missed room requests and no clear view of who is arriving today.",
      solutionTitle: "One organized booking flow on your website.",
      solutionBody:
        "Guests request a table or room from your site, and your team sees every booking in one place.",
      benefits: [
        {
          title: "Clear daily schedule",
          body: "See upcoming table and room requests without flipping through pages.",
        },
        {
          title: "Works on any phone",
          body: "Guests book from your link in seconds without creating an account.",
        },
        {
          title: "Fewer missed requests",
          body: "Every inquiry lands in one place instead of getting lost in chat.",
        },
      ],
      screenshotLabel: "[PLACEHOLDER: Qevyra Book screenshot (1200×750 WebP)]",
      faq: [
        {
          question: "Is this for restaurants, hotels, or both?",
          answer: "Both. You can use it for table reservations, room inquiries, or appointments.",
        },
        {
          question: "Do guests need to pay online?",
          answer: "No. Confirm bookings directly with your guest the way you already do.",
        },
      ],
    },
    {
      slug: "menu",
      chip: "Menu",
      tone: "completed",
      title: "Qevyra Menu",
      summary: "Guests scan, browse and order at the table. Dine-in only.",
      eyebrow: "Qevyra Menu",
      headline: "QR menu ordering for dine-in tables.",
      problemTitle: "Waiters run back and forth just to take simple orders.",
      problemBody:
        "Paper menus tear, prices change, and busy tables wait too long for someone to bring a menu or take an add-on order.",
      solutionTitle: "A QR code on every table, built for dine-in.",
      solutionBody:
        "Guests scan at the table, browse your menu with clear prices, and send their dine-in order straight to your team.",
      benefits: [
        {
          title: "Instant price updates",
          body: "Update dishes, availability and prices without reprinting menus.",
        },
        {
          title: "Table-tagged orders",
          body: "Know which table ordered what so food reaches the right guests fast.",
        },
        {
          title: "Dine-in focused",
          body: "Built for tables at your restaurant or cafe—simple and fast.",
        },
      ],
      screenshotLabel: "[PLACEHOLDER: Qevyra Menu screenshot (1200×750 WebP)]",
      faq: [
        {
          question: "Does Qevyra Menu handle delivery?",
          answer: "No. It is designed specifically for dine-in table browsing and ordering.",
        },
        {
          question: "How do guests open the menu?",
          answer: "They scan the QR code on their table with any phone camera.",
        },
      ],
    },
  ] satisfies readonly ProductContent[],
  howItWorks: {
    eyebrow: "How it works",
    headline: "Three steps. No training.",
    steps: [
      {
        number: "1",
        title: "We build and set up",
        body: "Your website and the tools you choose, ready in days.",
      },
      {
        number: "2",
        title: "You share a link or QR",
        body: "On the receipt, at the counter, on the table.",
      },
      {
        number: "3",
        title: "Customers help themselves",
        body: "They see the status or book on their phone, without calling.",
      },
    ],
    industries: [
      "Garages",
      "Repair shops",
      "Tailors",
      "Dry cleaners",
      "Salons",
      "Restaurants",
      "Hotels and resorts",
    ],
  },
  faq: {
    eyebrow: "FAQ",
    headline: "Common questions",
    items: [
      {
        question: "Do customers need an app?",
        answer: "No. They open a link or scan a QR code on any phone.",
      },
      {
        question: "Can I use my own stage names?",
        answer: "Yes. You define the steps that match how your shop works.",
      },
      {
        question: "Is it too big for a small shop?",
        answer: "No. Start with a website or just Track, and add tools later.",
      },
      {
        question: "How long does setup take?",
        answer: "[YOUR TIMELINE]",
      },
    ],
  },
  finalCta: {
    headline: "Ready to stop answering the same call?",
    subline: "Book a free demo and see it with your own business.",
    buttonLabel: "Book a free demo",
  },
  about: {
    eyebrow: "About Qevyra",
    headline: "Practical digital tools for local businesses in Nepal.",
    intro:
      "Qevyra builds clean websites and everyday tools—Track, Book and Menu—for shops, workshops, restaurants and hotels.",
    storyTitle: "Why we built Qevyra",
    storyBody:
      "[PLACEHOLDER: Add a short paragraph about your team, why you started Qevyra in Nepal, and how you work with local business owners.]",
    values: [
      {
        title: "No app required",
        body: "Your customers only need a browser and a link or QR code.",
      },
      {
        title: "Start small",
        body: "Begin with a website or a single tool and add more as you grow.",
      },
      {
        title: "Built for phones",
        body: "Designed for owners and customers using mobile phones every day.",
      },
    ],
  },
  contactPage: {
    eyebrow: "Contact",
    headline: "Book a free demo",
    subline:
      "See how Qevyra works for your shop, garage, salon, restaurant or hotel. Reach out directly using the details below.",
  },
} as const;
