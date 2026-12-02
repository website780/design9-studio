// All copy below is taken from the current design9studio.in website.
// Images and the logo still come from the existing site, proxied through /img (see
// next.config.ts) so WebGL can use them. Once the files are copied into /public/assets,
// change ASSET_ROOT to "/assets/" and remove the rewrite.

export const ASSET_ROOT = "/img/";
export const asset = (path: string) => encodeURI(ASSET_ROOT + path);

// The studio's own project photographs, resized into /public/assets/work
// (<slug>-lg.webp: long side ≤ 2200px for full-screen use, <slug>-sm.webp: ≤ 960px for cards).
export const work = (slug: string, size: "lg" | "sm" = "lg") => `/assets/work/${slug}-${size}.webp`;

/** Which photograph goes where. */
export const photos = {
  hero: work("living-room-01"),
  aboutBox: [
    work("living-dining-01"),
    work("bedroom-01"),
    work("living-room-08"),
    work("bedroom-04"),
    work("reception-01"),
  ],
  aboutTiles: [
    work("living-room-02", "sm"),
    work("dining-01", "sm"),
    work("kids-bedroom-01", "sm"),
    work("bedroom-12", "sm"),
    work("kitchen-02", "sm"),
    work("bedroom-02", "sm"),
  ],
  story: [work("living-room-04"), work("bedroom-03"), work("kitchen-01")],
  why: [
    { src: work("living-room-03"), tags: "Living Room · Residence" },
    { src: work("mandir-01"), tags: "Mandir · Residence" },
    { src: work("dining-01"), tags: "Dining & Crockery · Residence" },
    { src: work("directors-cabin-01"), tags: "Director’s Cabin · Office, Vapi" },
  ],
  studio: work("entrance-01"),
  cta: work("living-dining-02"),
};


export const brand = {
  // the mark + wordmark as true vector outlines, traced from the studio's logo artwork (black on
  // transparent; turned white with a CSS filter over dark photographs)
  logo: "/assets/logo.svg",
  favicon: asset("design9/favicon.png"),
};

export const studio = {
  name: "Design 9 Studio",
  address:
    "C-703. Shubham avenue Shree Gurudatta Mandir Marg, Pant Nagar, Ghatkopar E, Mumbai- 400075",
  phone: "+91 98204 34743",
  phoneHref: "tel:+919820434743",
  email: "design9studio.website@gmail.com",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/design_9_studio/" },
    { label: "Facebook", href: "https://www.facebook.com/design9studio" },
    { label: "Pinterest", href: "https://in.pinterest.com/Design9_Studio/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/design-9-studio/" },
  ],
};

// The site's pages, as on design9studio.in (its "Portfolio" link leads nowhere; projects cover it).
export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];

export const hero = {
  taglines: [
    ["Details Defined,", "Comfort Refined"],
    ["Refining Personal Spaces,", "Built With Care"],
    ["Rooted In Clarity,", "Built For Living"],
  ],
  // full-screen hero slideshow
  photos: [work("living-room-01"), work("living-dining-01"), work("living-room-04")],
  intro:
    "At Design 9 Studio, we craft spaces grounded in research, refined by detail, and made personal by commitment. Each project is a dialogue—between you and design that lasts.",
};

export const about = {
  eyebrow: "About Us",
  title: "More Than Design, It’s a Mindset",
  lead:
    "Rooted in a deep respect for design fundamentals, our approach is shaped by nine essential elements that guide every line we draw and every space we shape.",
  body: [
    "These elements aren't just rules — they’re tools for crafting spaces that feel intelligent, intentional, and deeply personal. While we begin with the classic pillars of design — from line and form to texture and scale — what sets us apart is the ninth and most defining element: commitment. A quiet, unwavering dedication to craft, detail, and the people we create for.",
    "We bring a research-driven, curious, and fearless spirit to every project. Whether it’s a compact residence or a layered interior landscape, we design with discipline and deliver with purpose. At Design 9, design isn’t a trend — it’s a dialogue. A collaboration between clarity, emotion, and environment.",
  ],
  images: [work("living-room-02", "sm"), work("bedroom-02", "sm")],
  stats: [
    { value: 200, suffix: "+", label: "Projects Crafted" },
    { value: 200, suffix: "+", label: "Expert Designers" },
    { value: 20, suffix: "+", label: "Years of Experience" },
  ],
};

// The nine elements named in the site's own copy.
export const elements = [
  "Line",
  "Shape",
  "Form",
  "Space",
  "Texture",
  "Light",
  "Colour",
  "Scale",
  "Commitment",
];

export const commitmentLine =
  "A quiet, unwavering dedication to craft, detail, and the people we create for.";

export const services = {
  eyebrow: "Services",
  title: "Intelligent Design, Crafted for Living",
  intro:
    "Discover our full range of services—tailored interiors, smart space planning, styling, and seamless project management. We create spaces that inspire and work beautifully every day.",
  items: [
    {
      title: "Interior Design",
      image: work("living-room-06"),
      body: [
        "At Design 9 Studio, interior design is never just about how a space looks — it’s about how it works and feels every day. We begin with your lifestyle, studying how you move through your rooms and what makes you feel at home.",
        "From conceptual layouts to material palettes, lighting, custom furniture, and curated finishes, every detail is planned with precision and care. Our goal is to deliver spaces that feel timeless, elegant, and deeply personal — places you’re proud to live in and call your own.",
      ],
    },
    {
      title: "Space Planning",
      image: work("office-layout-01"),
      body: [
        "A well-designed space starts with a plan that makes sense — no wasted corners, awkward gaps, or underused areas. Our team looks at every square foot through a functional and aesthetic lens, balancing flow, natural light, and the emotional feel of a space.",
        "We thoughtfully arrange zones so that open spaces feel warm, private corners feel inviting, and your home adapts seamlessly to your daily needs. Good space planning means your home will live well today — and evolve beautifully with you tomorrow.",
      ],
    },
    {
      title: "Interior Styling",
      image: work("kids-bedroom-02"),
      body: [
        "Styling is the final, magical layer that transforms a finished interior into a story. We carefully select furniture, decor, lighting, soft furnishings, art, and even scent — all the elements that bring character and warmth to your space.",
        "Whether you prefer modern minimalism or cultural richness, we style every room to reflect your personality and taste, ensuring that every shelf, cushion, and accessory feels intentional. It’s how your space goes from ‘nice’ to ‘unforgettable’.",
      ],
    },
    {
      title: "Project Management",
      image: work("directors-cabin-02"),
      body: [
        "Great design needs great execution. Our project management ensures your vision stays on track from the first sketch to the final handover.",
        "We coordinate with trusted contractors, suppliers, and artisans; manage timelines and budgets; and keep communication clear so you always know what’s happening next. By managing the chaos behind the scenes, we let you focus on the excitement of seeing your dream space take shape — exactly as it should.",
      ],
    },
    {
      title: "Client Relationship Management",
      image: work("main-cabin-01"),
      body: [
        "To us, every project is a collaboration. We start by listening closely to understand your ideas, goals, and non-negotiables. Throughout the process, we believe in honest, open conversations — sharing regular updates, addressing your questions, and fine-tuning decisions together.",
        "It’s not just about delivering beautiful spaces — it’s about building trust and making sure you feel supported and confident at every step.",
      ],
    },
    {
      title: "Sustainable Design",
      image: work("bedroom-07"),
      body: [
        "We believe good design is not just for now, but for years to come. Our sustainable design approach blends aesthetic luxury with mindful choices — from using natural, locally sourced materials and energy-efficient layouts to recommending finishes that age gracefully.",
        "We help you invest in spaces that are as kind to the environment as they are to your daily life. Beautiful design shouldn’t cost the earth — and with us, it won’t.",
      ],
    },
  ],
};

// Frequently asked questions: not on the page for now. They are to go on the About Us page
// when it is built (styles are ready as .faq in globals.css).
export const faq = [
  {
    q: "Can you design for any budget?",
    a: "Absolutely! We create custom solutions to fit your style and budget—without compromising on quality or creativity.",
  },
  {
    q: "Do you handle project management?",
    a: "Yes, we oversee every step—from concept to completion. Our team manages timelines, vendors, and quality, so you enjoy a stress-free process.",
  },
  {
    q: "Can you help with interior styling?",
    a: "Definitely! From furnishings to artwork, we curate every detail—ensuring your space is beautiful, inviting, and uniquely yours.",
  },
  {
    q: "Is sustainable design available?",
    a: "Yes, we prioritise eco-friendly materials and energy-smart solutions—helping you build spaces that last and tread lightly on the planet.",
  },
];

export const whyUs = {
  eyebrow: "Why Choose Us",
  title: "Thoughtful Design, Real Impact",
  intro:
    "At Design 9 Studio, design is about more than looks — it’s about creating spaces that improve how you live, work, and feel every day. Here’s what sets us apart:",
  image: work("living-room-03"),
  items: [
    { title: "Personalized Approach", body: "Every design feels like it’s made just for you." },
    { title: "Attention to Detail", body: "We obsess over the details so you don’t have to." },
    { title: "Enduring Design", body: "Spaces built to stand the test of time." },
    { title: "Commitment & Care", body: "We listen, collaborate, and deliver with heart." },
  ],
};

export const projects = {
  eyebrow: "Our Project",
  title: "Explore our Amazing Interior Designs",
  intro:
    "Our interior design project revolves around transforming a residential space into a modern and inviting oasis. With a focus on functionality and aesthetics, our team of talented designers will collaborate closely.",
  items: [
    { slug: "living-room-01", title: "Living Room", category: "Residence", w: 2443, h: 1373 },
    { slug: "mandir-01", title: "Mandir", category: "Residence", w: 2443, h: 3844 },
    { slug: "kids-bedroom-01", title: "Kids’ Bedroom", category: "Residence", w: 1600, h: 900 },
    { slug: "directors-cabin-01", title: "Director’s Cabin", category: "Office, Vapi", w: 2221, h: 1777 },
    { slug: "bedroom-01", title: "Bedroom", category: "Residence, Vapi", w: 1600, h: 900 },
    { slug: "kitchen-01", title: "Kitchen", category: "Residence", w: 2222, h: 1778 },
    { slug: "living-room-02", title: "Living Room", category: "Residence", w: 1600, h: 900 },
    { slug: "reception-01", title: "Reception", category: "Corporate Office", w: 2222, h: 1778 },
    { slug: "bedroom-02", title: "Master Bedroom", category: "Residence", w: 1600, h: 899 },
    { slug: "dining-01", title: "Dining & Crockery", category: "Residence", w: 1600, h: 1280 },
    { slug: "office-layout-01", title: "3D Office Layout", category: "Office, Vapi", w: 2221, h: 1777 },
    { slug: "living-dining-01", title: "Living & Dining", category: "Residence", w: 2443, h: 1373 },
    { slug: "bedroom-03", title: "Master Bedroom", category: "Residence", w: 2222, h: 1250 },
    { slug: "dining-02", title: "Dining", category: "Completed Residence", w: 1280, h: 960 },
    { slug: "living-room-03", title: "Living Room", category: "Residence", w: 2221, h: 1249 },
    { slug: "bedroom-04", title: "Bedroom", category: "Residence", w: 1600, h: 899 },
    { slug: "reception-02", title: "Reception", category: "Office, Vapi", w: 2560, h: 1440 },
    { slug: "living-dining-02", title: "Living & Dining", category: "Residence, Vapi", w: 1600, h: 899 },
    { slug: "bathroom-01", title: "Master Bathroom", category: "Residence", w: 1600, h: 1333 },
    { slug: "directors-cabin-02", title: "Director’s Cabin", category: "Office, Vapi", w: 2221, h: 1777 },
    { slug: "kids-bedroom-02", title: "Kids’ Bedroom", category: "Residence, Vapi", w: 2222, h: 1250 },
    { slug: "entrance-01", title: "Main Entrance", category: "Residence", w: 2221, h: 1777 },
    { slug: "main-cabin-01", title: "Main Cabin", category: "Corporate Office", w: 2221, h: 1249 },
    { slug: "living-room-04", title: "Living Room", category: "Residence", w: 2221, h: 1249 },
    { slug: "living-room-05", title: "Living Room", category: "Completed Residence", w: 960, h: 1280 },
    { slug: "vanity-01", title: "Powder Vanity", category: "Completed Residence", w: 960, h: 1280 },
    { slug: "bathroom-02", title: "Bathroom", category: "Completed Residence", w: 960, h: 1280 },
    { slug: "bedroom-05", title: "Bedroom", category: "Residence", w: 2221, h: 1249 },
    { slug: "kitchen-02", title: "Kitchen", category: "Residence", w: 2222, h: 1778 },
    { slug: "bedroom-06", title: "Bedroom", category: "Residence", w: 1280, h: 719 },
    { slug: "office-layout-02", title: "3D Office Layout", category: "Office, Vapi", w: 2221, h: 1777 },
    { slug: "workstations-01", title: "Workstations", category: "Corporate Office", w: 2222, h: 1250 },
    { slug: "living-room-06", title: "Living Room", category: "Residence, Vapi", w: 1600, h: 899 },
    { slug: "bedroom-07", title: "Bedroom", category: "Residence", w: 1600, h: 899 },
    { slug: "bedroom-08", title: "Bedroom & Study", category: "Residence", w: 2221, h: 1249 },
    { slug: "living-room-07", title: "Living Room", category: "Residence", w: 1600, h: 899 },
    { slug: "bedroom-09", title: "Bedroom Lounge", category: "Completed Residence", w: 720, h: 1280 },
    { slug: "vanity-02", title: "Vanity", category: "Completed Residence", w: 1200, h: 1600 },
    { slug: "bedroom-10", title: "Bedroom", category: "Residence", w: 1280, h: 720 },
    { slug: "bedroom-11", title: "Guest Bedroom", category: "Residence, Vapi", w: 1600, h: 900 },
  ].map((p) => ({ ...p, image: work(p.slug, "sm"), full: work(p.slug) })),
};

/** a project photograph by its name, with its title and category (for captions) */
export const shot = (slug: string, size: "lg" | "sm" = "lg") => {
  const p = projects.items.find((x) => x.slug === slug);
  return { src: work(slug, size), title: p?.title ?? "", tag: p?.category ?? "" };
};

/** the kinds of space, for filtering the projects page */
export const spaceOf = (title: string) =>
  /bedroom|lounge/i.test(title)
    ? "Bedrooms"
    : /kitchen|dining/i.test(title)
      ? "Kitchen & Dining"
      : /bath|vanity/i.test(title)
        ? "Bath & Vanity"
        : /cabin|reception|office|workstation/i.test(title)
          ? "Workspaces"
          : "Living";
export const spaces = ["All", "Living", "Bedrooms", "Kitchen & Dining", "Bath & Vanity", "Workspaces"];

export const process = {
  eyebrow: "Our Work Process",
  steps: [
    {
      title: "Planning & Concept Development",
      body: "Every project starts with understanding your vision. We collaborate closely to define goals, gather requirements, and develop unique design concepts that set the foundation.",
    },
    {
      title: "Design & Visualization",
      body: "Our team transforms ideas into detailed designs and 3D visualizations. This stage helps you see the bigger picture and ensures every element aligns with your lifestyle and aspirations.",
    },
    {
      title: "Material Selection & Detailing",
      body: "From textures to finishes, we carefully curate materials that bring depth and character to your space. We refine technical details, ensuring functionality meets aesthetics seamlessly.",
    },
    {
      title: "Execution & Handover",
      body: "Our skilled team brings the designs to life with precision and efficiency. From site supervision to final touches, we ensure flawless execution before handing over a space you’ll love.",
    },
  ],
};

export const story = {
  eyebrow: "Our Story",
  body: [
    "At Design 9 Studio, we create spaces that are not just beautiful — but meaningful. We’re an interior design studio that believes every home or space should reflect the people who use it. Our approach combines design basics like line, shape, texture, and space with real-life needs like comfort, function, and flow.",
    "The name \"Design 9\" comes from the nine core design elements that shape every project we work on. But the most important one — and what sets us apart — is our commitment. We’re committed to understanding your lifestyle, your vision, and turning it into a space that truly feels like yours.",
    "We take pride in thoughtful details, clean lines, warm materials, and timeless design. Whether it’s a home, office, or a single corner — we work with clarity, creativity, and care. At Design 9, design isn’t just what we do. It’s how we help people live better.",
  ],
};

export const founder = {
  role: "Founder & Principal Designer, Design 9 Studio",
  name: "Hardik Sheth",
  image: asset("design9/hardik.png"),
  body: [
    "At the core of Design 9 Studio is Hardik Sheth — an architect by training, and a problem-solver by instinct. With a deep respect for proportion, light, and material nuance, Hardik approaches every project with clarity and purpose. His design journey begins not with a concept, but with a question: how should this space feel, function, and evolve with the people who use it?",
    "What defines Hardik isn’t just his eye for detail — it’s his mindset. He brings a ‘can-do’ attitude to every brief, diving into the known and researching the unknown until the solution reveals itself. For him, design is never decorative. It’s deliberate — shaped by context, behavior, and intent.",
    "His work is recognized for its warm restraint, tactile richness, and the quiet confidence of well-executed simplicity. Across residences, commercial spaces, and creative interventions, his belief remains constant: great design is built on understanding.",
  ],
};

export const testimonials = {
  eyebrow: "Testimonials",
  title: "Amazing feedback from our valued clients",
  // the testimonials page intro (written in the studio's own words: "each project is a dialogue")
  intro:
    "Amazing feedback from our valued clients. Every project is a dialogue — between you and design that lasts. Here, in their own words, the people we have designed homes and offices for share what working with Design 9 Studio was like.",
  items: [
    {
      name: "Parul Mehta",
      quote:
        "Hardik Sheth is a wonderful person and so is his work. He has lots of patience and is a perfectionist. He did the interior of our office in such a way that it looks big and spacious and more functional too.",
    },
    {
      name: "Binal",
      quote:
        "You always have the most wonderful ideas. You are always up the latest trends and know just the look to achieve to transform a plain room into a beautiful make statement room.",
    },
    {
      name: "Shreyansh Vora",
      quote:
        "My place is perfect and he really listened and made my place more perfect. Easy to work with. plus great taste with ability to stay on budget. His team and staff helped me find the perfect look for my new modern house. I am absolutely THRILLED with his work and would recommend him to anybody.",
    },
    {
      name: "Mansi Mehta",
      quote:
        "Hardik Sheth is a thorough professional. He has a good taste and is aware of the current trends in the market. His team is also equally efficient and hardworking. A suggestion from my side-Do go by his advice and recommendations. you will appreciate it later.",
    },
    {
      name: "Markin Tex Company",
      quote:
        "My office at Ghatkopar East is entirely made by Mr. Hardik Sheth. Right from conceptualizing to finishing it.... all was executed by his team. The cabins, conference room, workstations, kitchenette, ....are all technically very nicely made. Again, no corners remain unused. Our clients and visitors compliment us for the superb work done by your team. Thanks, Hardikbhai, for the design vision and your Design 9 Studio team for the good work.",
    },
    {
      name: "Bela Fenil Mehta",
      quote:
        "We were really impressed by the interior. The space instantly made us feel relaxed and at ease. The way the colors, lighting, and furniture come together shows a lot of thought and care. It feels both stylish and homely at the same time, which is not easy to achieve. We truly enjoy being here and would love to spend more time in such a beautiful setting.",
    },
    {
      name: "Komal Mehta",
      quote:
        "Our home is designed and made by Mr. Hardik Sheth in 2019. All our requirements are met with a simple yet classic and modern design. A very well planned design makes our house look beautiful and cozy. Thank you, Hardikbhai. Thank you, team Design 9 Studio.",
    },
    {
      name: "Amit Khandhar",
      quote:
        "The work I had seen so far is always innovative, designing and colour combinations are at its best.",
    },
  ],
};

export const contact = {
  eyebrow: "Work With Us",
  title: ["We are excited to learn", "more about your project"],
  body:
    "We bring a research-driven, curious, and fearless spirit to every project. Whether it’s a compact residence or a layered interior landscape, we design with discipline and deliver with purpose.",
};

// The 3D structure walk-through: the kitchen from the last story photograph, modelled in code
// (src/lib/three/structure.ts) and taken apart one element at a time.
export const structure = {
  eyebrow: "Structure · The Kitchen",
  marquee: "Design 9 Studio",
  stages: [
    { title: "Full View", body: "The kitchen, as designed" },
    { title: "Walls", body: "Shell, column and marble cladding" },
    { title: "Floor", body: "Statuario marble flooring" },
    { title: "Ceiling", body: "False ceiling with linear lights" },
    { title: "Cabinetry", body: "Loft, frosted wall units and drawers" },
    { title: "Counters", body: "Marble counters and backsplash" },
    { title: "Windows & Appliances", body: "Window, blinds, hob, sink and fridge" },
  ],
};
