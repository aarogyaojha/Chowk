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
    headline: "Digitalization, made simple.",
    intro:
      "Qevyra builds clean websites and everyday tools—Track, Book and Menu—for shops, workshops, restaurants and hotels.",
    primaryCta: "Book a free demo",
    storyTitle: "Our story",
    storyBody:
      "[PLACEHOLDER: Add a short paragraph about your team, why you started Qevyra in Nepal, and how you work with local business owners.]",
    valuesEyebrow: "Our values",
    valuesHeadline: "How we work with you",
    values: [
      {
        title: "Simple first",
        body: "No training manuals or crowded screens. Everything is clear on the first tap.",
      },
      {
        title: "Reliable",
        body: "Built to work every day on mobile data, so your counter never slows down.",
      },
      {
        title: "Honest",
        body: "Clear scope, clear pricing and tools that solve real daily problems.",
      },
      {
        title: "Grows with you",
        body: "Start with a website or a single tool, and add more when your shop is ready.",
      },
    ],
    teamEyebrow: "Team",
    teamHeadline: "People behind Qevyra",
    team: [
      { name: "[NAME]", role: "[ROLE]" },
      { name: "[NAME]", role: "[ROLE]" },
      { name: "[NAME]", role: "[ROLE]" },
    ],
    locationLabel: "Based in",
  },
  contactPage: {
    eyebrow: "Contact",
    headline: "Let's talk.",
    subline:
      "Tell us about your shop, garage, salon, restaurant or hotel. We will reply with a simple plan and a free demo.",
    formTitle: "Send a message",
    formSuccessTitle: "Thanks — we received your note.",
    formSuccessBody: "We will reach out on your phone or WhatsApp soon.",
    directTitle: "Talk to us directly",
    whatsappCta: "Chat on WhatsApp",
    needOptions: [
      { value: "website", label: "Website" },
      { value: "track", label: "Track" },
      { value: "book", label: "Book" },
      { value: "menu", label: "Menu" },
      { value: "not_sure", label: "Not sure" },
    ],
  },
  privacyPage: {
    eyebrow: "Legal",
    headline: "Privacy Policy",
    lead: "[PLACEHOLDER: Summary of how Qevyra handles contact details and customer service data.]",
    sections: [
      {
        title: "Information we collect",
        body: "[PLACEHOLDER: Describe what details are collected when a business or customer uses Qevyra.]",
      },
      {
        title: "How we use information",
        body: "[PLACEHOLDER: Explain that data is used to provide websites, order tracking, bookings and support.]",
      },
      {
        title: "Contact",
        body: "[PLACEHOLDER: Explain how to reach Qevyra for privacy questions or data removal requests.]",
      },
    ],
  },
  termsPage: {
    eyebrow: "Legal",
    headline: "Terms of Service",
    lead: "[PLACEHOLDER: Plain-language terms for using Qevyra websites and tools.]",
    sections: [
      {
        title: "Using Qevyra",
        body: "[PLACEHOLDER: Outline service scope, business account responsibilities and acceptable use.]",
      },
      {
        title: "Content and availability",
        body: "[PLACEHOLDER: Clarify ownership of business content and service uptime expectations.]",
      },
      {
        title: "Changes and support",
        body: "[PLACEHOLDER: Note how updates to these terms are communicated.]",
      },
    ],
  },
  webPage: {
    eyebrow: "Qevyra Web",
    headline: "A website that makes your business look as good as it is.",
    lead: "We build a fast, mobile-friendly site with your services, hours, map link and direct WhatsApp button.",
    primaryCta: "Book a free demo",
    secondaryCta: "See how it works",
    whatYouGet: {
      eyebrow: "What you get",
      headline: "Everything customers look for, in one clean link.",
      cards: [
        {
          title: "Mobile-first design",
          body: "Loads quickly on mobile data and reads clearly on any phone screen.",
        },
        {
          title: "Your info, always clear",
          body: "Opening hours, services, prices, map link and direct call or WhatsApp buttons.",
        },
        {
          title: "Ready to grow",
          body: "Add Track, Book or Menu later without rebuilding your website from scratch.",
        },
      ],
    },
    process: {
      eyebrow: "How we build it",
      headline: "From first call to live site, handled for you.",
      steps: [
        {
          number: "1",
          title: "Talk",
          body: "Tell us about your business, services and customers in a short call or chat.",
        },
        {
          number: "2",
          title: "Build",
          body: "We write, design and set up your pages in English, Nepali or both.",
        },
        {
          number: "3",
          title: "Launch",
          body: "Review your site, share the link and start sending customers to one place.",
        },
      ],
    },
    work: {
      eyebrow: "Work",
      headline: "Recent websites",
      cards: [
        {
          tag: "[PLACEHOLDER]",
          title: "[PLACEHOLDER: Service workshop]",
          body: "[PLACEHOLDER: Short summary of the website built for a local repair or service shop.]",
        },
        {
          tag: "[PLACEHOLDER]",
          title: "[PLACEHOLDER: Restaurant & cafe]",
          body: "[PLACEHOLDER: Short summary of the website built for a restaurant or cafe.]",
        },
        {
          tag: "[PLACEHOLDER]",
          title: "[PLACEHOLDER: Retail & tailoring]",
          body: "[PLACEHOLDER: Short summary of the website built for a local store or tailor.]",
        },
      ],
    },
    faq: [
      {
        question: "Do I need to write all the text myself?",
        answer: "No. We help structure your services, hours and contact details during setup.",
      },
      {
        question: "Can it work in Nepali and English?",
        answer: "Yes. We can set up both English and Nepali on your pages.",
      },
      {
        question: "Can I add tracking or menus later?",
        answer:
          "Yes. Your website is built to connect with Qevyra Track, Book or Menu whenever you are ready.",
      },
    ],
  },
  trackPage: {
    eyebrow: "Qevyra Track",
    headline: "No more “is it ready?” calls.",
    lead: "Customers follow their repair or order from their phone using a link or QR code. Your team works without interruptions.",
    primaryCta: "Book a free demo",
    secondaryCta: "See a live example",
    problem: {
      eyebrow: "The problem",
      headline: "Your counter spends half the day answering status calls.",
      body: "Garages, repair shops, tailors and dry cleaners stop work every few minutes to check where an item is and call customers back.",
    },
    showcase: {
      customerEyebrow: "How customers see it",
      customerHeadline: "Live progress on any phone.",
      teamEyebrow: "How your team uses it",
      teamHeadline: "Three simple habits at the counter.",
      teamSteps: [
        {
          number: "1",
          title: "Create a ticket",
          body: "Enter the customer name, phone and item in seconds.",
        },
        {
          number: "2",
          title: "Update in one tap",
          body: "Move the job to the next stage as your team works on it.",
        },
        {
          number: "3",
          title: "Share a link or QR",
          body: "Hand over a receipt link or counter QR so customers check progress anytime.",
        },
      ],
    },
    benefits: {
      eyebrow: "Benefits",
      headline: "Built for busy counters.",
      cards: [
        {
          title: "Fewer calls",
          body: "Customers check their phone instead of calling your counter ten times a day.",
        },
        {
          title: "Your own stage names",
          body: "Use the exact steps your shop already follows, from 2 stages up to 10.",
        },
        {
          title: "No app needed",
          body: "Works in any phone browser. Nothing for your customers to download.",
        },
      ],
    },
    whoItIsFor: {
      eyebrow: "Who it's for",
      headline: "Made for service businesses.",
      chips: [
        "Garages & auto care",
        "Phone & laptop repair",
        "Tailors & boutiques",
        "Dry cleaners & laundry",
        "Watch & appliance service",
      ],
    },
    faq: [
      {
        question: "Do customers need to install an app?",
        answer: "No. They open the link or scan the QR code in their phone browser.",
      },
      {
        question: "Can I customize the status steps?",
        answer: "Yes. Name each stage to match how your workshop or store runs.",
      },
      {
        question: "How do customers look up their ticket?",
        answer: "By scanning the QR code or entering their ticket code on your tracking page.",
      },
      {
        question: "Can we show the final bill when it is ready?",
        answer: "Yes. You can reveal the final amount once the job is marked ready or completed.",
      },
    ],
  },
  howItWorksPage: {
    eyebrow: "How it works",
    headline: "Three steps. No training.",
    lead: "We handle the setup so your team can start using your website and tools right away.",
    primaryCta: "Book a free demo",
    steps: [
      {
        number: "1",
        title: "We build and set up",
        body: "Your website and the tools you choose, ready for your business.",
      },
      {
        number: "2",
        title: "You share a link or QR",
        body: "On the receipt, at the counter, or on the table.",
      },
      {
        number: "3",
        title: "Customers help themselves",
        body: "They see the status or find your details on their phone without calling.",
      },
    ],
    timeline: {
      eyebrow: "Timeline",
      headline: "From first chat to live",
      items: [
        {
          stage: "Talk",
          timing: "[PLACEHOLDER: Timing]",
          body: "We learn how your shop works and what your customers ask most.",
        },
        {
          stage: "Set up",
          timing: "[PLACEHOLDER: Timing]",
          body: "We build your site, configure your stages or menu, and test everything.",
        },
        {
          stage: "Go live",
          timing: "[PLACEHOLDER: Timing]",
          body: "You get your live link, QR codes and a quick walkthrough for your team.",
        },
        {
          stage: "Support",
          timing: "[PLACEHOLDER: Timing]",
          body: "Need an update to hours, prices or stages? Reach out anytime.",
        },
      ],
    },
  },
  bookPage: {
    eyebrow: "Qevyra Book",
    badge: "Coming soon",
    headline: "Every booking, in one place.",
    lead: "Simple table and room requests for restaurants, hotels and resorts—without messy notebooks or lost chats.",
    primaryCta: "Join the waitlist",
    problem: {
      eyebrow: "The problem",
      headline: "Bookings arrive across calls, WhatsApp and paper.",
      body: "Double-booked tables, missed room inquiries and no clear view of who is arriving today.",
    },
    steps: {
      eyebrow: "How guests book",
      headline: "Three steps from link to confirmed table or room.",
      items: [
        {
          number: "1",
          title: "Open your booking link",
          body: "Guests tap Book from your website, Google Maps or Instagram bio.",
        },
        {
          number: "2",
          title: "Pick date, time and party",
          body: "They choose a table or room type and share their phone number.",
        },
        {
          number: "3",
          title: "Your team confirms",
          body: "Every request lands in one organized list so nothing slips through.",
        },
      ],
    },
    benefits: {
      eyebrow: "Benefits",
      headline: "Built for hospitality teams.",
      cards: [
        {
          title: "Clear daily schedule",
          body: "See upcoming table and room requests without flipping through notebooks.",
        },
        {
          title: "Works on any phone",
          body: "Guests send a request in seconds without creating an account.",
        },
        {
          title: "Fewer missed requests",
          body: "Keep every booking in one place instead of buried in chat threads.",
        },
      ],
    },
    chips: ["Restaurants", "Hotels", "Resorts", "Cafes"],
    faq: [
      {
        question: "Is this for restaurants, hotels, or both?",
        answer: "Both. You can use it for table reservations, room inquiries, or appointments.",
      },
      {
        question: "Do guests need to pay online?",
        answer: "No. Confirm bookings directly with your guest the way you already do.",
      },
      {
        question: "When will Qevyra Book be ready?",
        answer:
          "It is coming soon. Join the waitlist on our contact page and we will notify you first.",
      },
    ],
  },
  menuPage: {
    eyebrow: "Qevyra Menu",
    badge: "Coming soon",
    headline: "Scan, order, enjoy.",
    lead: "QR dine-in menus and table ordering built for restaurants, cafes and resorts.",
    primaryCta: "Join the waitlist",
    steps: {
      eyebrow: "How it works",
      headline: "Built for dine-in tables.",
      items: [
        {
          number: "1",
          title: "Scan",
          body: "Guests scan the QR code on their table with any phone camera.",
        },
        {
          number: "2",
          title: "Browse",
          body: "They see your dishes, categories and clear prices in English or Nepali.",
        },
        {
          number: "3",
          title: "Order",
          body: "Dine-in orders arrive tagged with the table number for your kitchen and staff.",
        },
      ],
    },
    qrMockup: {
      eyebrow: "At the table",
      headline: "A clean QR card on every table.",
      tableLabel: "Table 04",
      shopName: "Himalayan Roast Cafe",
      hint: "Scan to browse menu & order at your table",
    },
    benefits: {
      eyebrow: "Benefits",
      headline: "Faster service, happier tables.",
      cards: [
        {
          title: "Instant price updates",
          body: "Update dishes, specials and prices without reprinting paper menus.",
        },
        {
          title: "Table-tagged orders",
          body: "Know which table ordered what so food reaches the right guests fast.",
        },
        {
          title: "Dine-in focused",
          body: "Designed specifically for guests seated at your restaurant, cafe or resort.",
        },
      ],
    },
    chips: ["Restaurants", "Cafes", "Resorts"],
    faq: [
      {
        question: "How do guests open the menu?",
        answer: "They scan the QR code on their table using any phone camera—no app needed.",
      },
      {
        question: "Can we update out-of-stock items?",
        answer: "Yes. Hide or mark dishes unavailable in seconds so guests only see what is ready.",
      },
      {
        question: "When will Qevyra Menu be ready?",
        answer: "It is coming soon. Join the waitlist on our contact page for early access.",
      },
    ],
  },
} as const;
