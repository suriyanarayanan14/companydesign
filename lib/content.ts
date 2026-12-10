export const services = [
  {
    slug: "web-development",
    name: "Web development",
    eyebrow: "BUILT TO CONVERT",
    description:
      "Websites that turn first impressions into your next opportunity. Fast, accessible and easy to manage.",
    deliverables: [
      "Business websites & landing pages",
      "Customer portals & web applications",
      "CMS integration & technical SEO",
      "Performance, accessibility & analytics",
    ],
    stack: "React · Next.js · Laravel · Node.js",
  },
  {
    slug: "mobile-app-development",
    name: "Mobile applications",
    eyebrow: "IDEAS, IN YOUR HAND",
    description:
      "Thoughtful iOS and Android experiences that make everyday tasks feel effortless.",
    deliverables: [
      "Product discovery & app prototyping",
      "Cross-platform iOS & Android apps",
      "Payments, notifications & API integration",
      "Release planning & ongoing maintenance",
    ],
    stack: "Flutter · React Native · Expo",
  },
  {
    slug: "custom-software",
    name: "Custom software",
    eyebrow: "MAKE COMPLEX FEEL SIMPLE",
    description:
      "Software shaped around your business, from the first MVP to the systems your team uses every day.",
    deliverables: [
      "SaaS & MVP development",
      "CRM, ERP & business dashboards",
      "Backend APIs & database engineering",
      "Legacy application modernization",
    ],
    stack: "Node.js · Laravel · PostgreSQL · MySQL",
  },
  {
    slug: "ecommerce",
    name: "E-commerce",
    eyebrow: "FROM BROWSING TO BUYING",
    description:
      "Online stores with clear product discovery, a smoother checkout and operations that keep pace.",
    deliverables: [
      "Storefront design & development",
      "Payment & shipping integrations",
      "Inventory, orders & customer accounts",
      "Conversion tracking & store maintenance",
    ],
    stack: "Shopify · WooCommerce · Custom commerce",
  },
  {
    slug: "ai-automation",
    name: "AI & automation",
    eyebrow: "LESS REPETITION. MORE POSSIBILITY.",
    description:
      "Connect your tools, streamline repetitive work and put practical AI into the hands of your team.",
    deliverables: [
      "Workflow discovery & automation",
      "AI assistants & knowledge search",
      "Document processing & OCR",
      "Third-party integrations & human review",
    ],
    stack: "AI APIs · Node.js · Workflow integrations",
  },
  {
    slug: "digital-marketing",
    name: "Digital marketing & SEO",
    eyebrow: "BUILT TO BE FOUND",
    description:
      "Connect technical quality with content and campaigns that bring relevant visitors.",
    deliverables: [
      "Technical & on-page SEO",
      "Local & e-commerce SEO",
      "Content & paid campaign planning",
      "Conversion measurement & optimisation",
    ],
    stack: "Search Console \u00b7 Analytics \u00b7 Content strategy",
  },
];
export const projects = [
  {
    slug: "gogoldo",
    name: "GoGoldo",
    category: "FINTECH · MOBILE + BACKEND",
    filter: "Mobile",
    tag: "Digital gold · Mobile applications",
    headline: "One connected experience for customers and shop owners.",
    description:
      "A digital gold and gold-scheme platform with separate applications for customers and shop owners.",
    challenge:
      "The product needed to connect purchases, gold schemes, payments and account activity across two different user experiences.",
    solution:
      "Customer and shop-owner applications were connected to Laravel REST APIs, payment and OTP gateways, with production release support.",
    stack: ["React Native", "Laravel", "MySQL", "REST APIs"],
    scope: [
      "Digital gold purchase flows",
      "Gold scheme management",
      "Payment and OTP integration",
      "Testing and production releases",
    ],
    cover: "/projects/gogoldo/website.png",
    images: [
      "/projects/gogoldo/website.png",
      "/projects/gogoldo/shop-dashboard.jpeg",
      "/projects/gogoldo/customer-activity.jpeg",
    ],
    links: [
      { label: "Website", url: "https://gogoldo.com/" },
      {
        label: "Shop-owner Android app",
        url: "https://play.google.com/store/apps/details?id=gogoldo.admin.app",
      },
      {
        label: "Customer Android app",
        url: "https://play.google.com/store/apps/details?id=gogoldo.customer.app",
      },
    ],
    note: "Screens from the customer and shop-owner apps, with the website.",
  },
  {
    slug: "urban-rider",
    name: "Urban Rider",
    category: "MOBILITY · REAL-TIME SYSTEMS",
    filter: "Mobile",
    tag: "Ride booking · Mobile applications",
    headline:
      "Connecting riders and captains across the complete trip journey.",
    description:
      "A ride-booking platform with dedicated captain and customer applications.",
    challenge:
      "The platform needed to coordinate authentication, ride booking, captain operations, payments and real-time trip communication.",
    solution:
      "Captain and customer workflows were developed with Laravel services, Socket.IO communication, payment gateways and push notifications.",
    stack: ["React Native", "Laravel", "Socket.IO", "Push notifications"],
    scope: [
      "Captain KYC and ride readiness",
      "Ride booking and trip management",
      "Cash settlement and withdrawals",
      "Payments, OTP and real-time communication",
    ],
    cover: "/projects/urban-rider/earnings.jpeg",
    images: [
      "/projects/urban-rider/captain-home.jpeg",
      "/projects/urban-rider/earnings.jpeg",
      "/projects/urban-rider/wallet.jpeg",
    ],
    links: [],
    note: "Screens from the captain app. This product is in development.",
  },
  {
    slug: "boothmaven",
    name: "BoothMaven",
    category: "B2B NETWORKING · MOBILE",
    filter: "Mobile",
    tag: "Professional networking · Mobile",
    headline: "Turning introductions into organised professional connections.",
    description:
      "A B2B networking application for managing contacts, meetings, notes and business interactions.",
    challenge:
      "Professional contact information and event follow-ups needed to become structured, searchable and useful after an introduction.",
    solution:
      "Mobile contact management, NFC exchange and business-card scanning were connected to Laravel REST APIs.",
    stack: ["React Native", "Laravel", "NFC", "Business-card scanning"],
    scope: [
      "Contact and meeting management",
      "Notes and business interactions",
      "NFC contact exchange",
      "Scanning, API integration and testing",
    ],
    cover: "/projects/boothmaven/dashboard.jpeg",
    images: [
      "/projects/boothmaven/dashboard.jpeg",
      "/projects/boothmaven/contacts.jpeg",
      "/projects/boothmaven/business-card-scanner.jpeg",
    ],
    links: [
      {
        label: "Android app",
        url: "https://play.google.com/store/apps/details?id=com.boothmaven",
      },
      {
        label: "iOS app",
        url: "https://apps.apple.com/in/app/boothmaven/id6760689070",
      },
    ],
    note: "Contact management, networking and card scanning screens.",
  },
  {
    slug: "sparewares",
    name: "Sparewares",
    category: "AUTOMOTIVE COMMERCE · WEB + MOBILE",
    filter: "Commerce",
    tag: "E-commerce · Web and mobile",
    headline: "One commerce experience across responsive web and mobile.",
    description:
      "A web and mobile product for automotive parts discovery and ordering.",
    challenge:
      "The experience needed consistent product discovery and functionality across browser and mobile interfaces.",
    solution:
      "Responsive React interfaces and a Flutter mobile application were connected through shared backend REST APIs.",
    stack: ["React.js", "Flutter", "REST APIs", "Responsive UI"],
    scope: [
      "Responsive web interfaces",
      "Flutter mobile application",
      "Backend API integration",
      "Testing and feature enhancements",
    ],
    cover: "/projects/sparewares/website.png",
    images: [
      "/projects/sparewares/website.png",
      "/projects/sparewares/premium-auto-parts.jpeg",
      "/projects/sparewares/delivery.jpeg",
    ],
    links: [
      { label: "Website", url: "https://sparewares.com/" },
      {
        label: "Android app",
        url: "https://play.google.com/store/apps/details?id=com.vcw.sparewares",
      },
    ],
    note: "The website and mobile app visuals.",
  },
  {
    slug: "coffer",
    name: "Coffer",
    category: "CORPORATE COMMERCE · WEB",
    filter: "Web",
    tag: "WordPress · Corporate website",
    headline:
      "A responsive company website organised around products and content.",
    description:
      "A corporate and e-commerce website built with WordPress for a product-led business.",
    challenge:
      "Business information, product categories and company content needed a clear, responsive web presentation.",
    solution:
      "Customised WordPress layouts, navigation and content functionality were delivered with ongoing maintenance and UI improvements.",
    stack: ["WordPress", "PHP", "JavaScript", "Responsive design"],
    scope: [
      "Page and product-section development",
      "Navigation and content functionality",
      "Responsive implementation",
      "Maintenance and issue resolution",
    ],
    cover: "/projects/coffer/homepage.png",
    images: [
      "/projects/coffer/homepage.png",
      "/projects/coffer/product-categories.png",
      "/projects/coffer/about-coffer.png",
    ],
    links: [{ label: "Website", url: "https://cofferapl.com/" }],
    note: "Homepage, product categories and company pages.",
  },
];

export const team = [
  {
    name: "Mathan Kumar",
    role: "Full Stack Developer",
    initials: "MK",
    focus: "Web platforms, APIs and end-to-end product delivery.",
  },
  {
    name: "Jawahar Sriram",
    role: "Java Backend Developer",
    initials: "JS",
    focus: "Java services, backend systems and database-driven applications.",
  },
  {
    name: "Aravindh",
    role: "QA & Business Development Executive",
    initials: "AR",
    focus: "Product quality, client requirements and business development.",
  },
  {
    name: "Arunachalam",
    role: "SEO & Business Analyst",
    initials: "AU",
    focus: "Search visibility, requirements analysis and business insights.",
  },
  {
    name: "Suriya Narayanan",
    role: "Full Stack & Mobile App Developer",
    initials: "SN",
    focus: "Connected web and mobile products, APIs and production releases.",
  },
];
