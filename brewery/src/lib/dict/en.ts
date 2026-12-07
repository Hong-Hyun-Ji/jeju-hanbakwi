// English. Keep the same shape as ko.ts (checked by the type `Dict`).
// 영어 글 사전. ko.ts 와 같은 모양이어야 합니다. 고유명사(오메기술 · 고소리 등)는 소리대로 적고 뜻을 풀었습니다.
import type { Dict } from "./ko";

export const en: Dict = {
  meta: {
    title: "Tamna Aragil Brewery - Brewing the Origins of Jeju Spirits Again",
    description: "From Jeju, where Korean distilled soju first took root, we open the road to the revival of Jeju's traditional spirits.",
  },
  brand: {
    full: "Tamna Aragil Brewery",
    company: "Tamna Aragil Agricultural Corporation",
    ceoLabel: "CEO",
    ceo: "Jang Mi-hyeon",
    address: "16, Gimnyeong-ro 8-gil, Gujwa-eup, Jeju-si, Jeju Special Self-Governing Province, Korea",
    heroTitle: ["Brewing Jeju's", "first spirits again"],
    heroSub: "From Jeju, where Korean distilled soju first took root, we open the road to the revival of Jeju's traditional spirits.",
    heroLink: "Read the history of Jeju spirits",
    heroCta: "See experience programs",
    verticalTitle: false,
    notice: "A learning project (not an official notice), based on the company's 2026 brochure.",
    drinkingWarning:
      "Excessive drinking can cause stroke, memory loss or dementia. Drinking during pregnancy increases the risk of birth defects. In Korea, alcohol may be purchased from age 19.",
  },
  // 처음 들어올 때 나이 확인 창
  brew: {
    metaTitle: "Brew Your Own Jeju Spirit - Tamna Aragil Brewery",
    cta: "Try brewing",
    ctaLead: "Choose a grain, steam it, sprinkle nuruk and distil it in a gosori still.",
    back: "Back to the brewery",
    title: "Brew your own Jeju spirit",
    lead: "From choosing the grain to bottling, try all seven steps yourself. Your choices decide the type and strength of your spirit.",
    start: "Start brewing",
    next: "Next",
    restart: "Start over",
    stepNames: ["Grain", "Steam", "Nuruk", "Ferment", "Filter / Distil", "Age", "Done"],
    grain: {
      title: "Which grain will you brew with?",
      hint: "Pick a grain and pour it into the jar.",
      items: {
        rice: { name: "Rice", desc: "Clean and neat. Most mainland spirits are brewed from rice." },
        millet: { name: "Glutinous millet (omegi cakes)", desc: "The old Jeju way: millet flour shaped into ring cakes." },
        barley: { name: "Barley", desc: "Nutty and toasty. A grain once common in Jeju's fields." },
      },
      added: "Into the jar!",
    },
    steam: {
      title: "Let's steam the grain",
      titleMillet: "Let's boil the omegi cakes",
      hint: "Press and hold the button to light the fire. Keep holding until it's cooked.",
      hold: "Hold to steam",
      holdMillet: "Hold to boil",
      done: "Perfectly cooked! Once cooled, it is mixed with nuruk.",
    },
    nuruk: {
      title: "Sprinkle the nuruk",
      hint: "Nuruk is the seed that turns grain into alcohol. Sprinkle it three times to mix well.",
      button: "Sprinkle nuruk",
      done: "Bubble, bubble… the jar is coming alive!",
    },
    ferment: {
      title: "How long, and how warm?",
      hint: "Change the days and temperature — the jar and the strength change too. Too warm or too long, and it turns sour.",
      days: "Days",
      dayUnit: " days",
      temp: "Temperature",
      temps: { cool: "Cool", mild: "Just right", hot: "Warm" },
      abv: "Strength now",
      state: "In the jar",
      states: {
        start: "Just made. Still quiet.",
        bubbling: "Bubbling away, the aroma is blooming.",
        calm: "Calming down, a clear layer rises to the top.",
        sour: "Oops, it smells sour. Too warm or too long.",
      },
    },
    path: {
      title: "What will you make?",
      hint: "From the same jar, how you filter or distil decides the spirit.",
      items: {
        takju: { name: "Strain into takju", desc: "Strain it roughly and cloudy, then add water to make it easy to drink." },
        yakju: { name: "Draw off yakju", desc: "Let it settle and take only the clear top layer." },
        distill: { name: "Distil with a gosori", desc: "Boil it and collect the spirit that beads like dew. Jeju's Gosori-sul." },
      },
    },
    takju: { title: "Strain it through a sieve", hint: "Press the button to stir and strain. Five times!", button: "Stir and strain", done: "A milky takju!" },
    yakju: {
      title: "Settle, then draw off the clear spirit",
      hint: "Hold the button to wait while the lees sink. Then draw off the clear top layer.",
      settle: "Hold to settle",
      scoop: "Draw off the clear layer",
      done: "You drew off a clear yakju!",
    },
    distill: {
      title: "Collect the dew from the gosori",
      hint: "Hold to light the fire and drops start falling. The first drops are strongest, then softer. Press 'Stop' when you have enough.",
      heat: "Hold to light the fire",
      stop: "Stop collecting",
      collected: "Collected",
      drop: "This drop",
      average: "Average",
      tooLittle: "Collect a little more.",
    },
    age: {
      title: "Where will it rest?",
      hint: "Ageing rounds out the taste.",
      items: {
        onggi: { name: "Onggi jar", desc: "Gently, in a breathing clay jar." },
        oak: { name: "Oak cask", desc: "Wood aroma and colour seep in." },
        none: { name: "Straight into the bottle", desc: "Fresh, just as it is." },
      },
    },
    result: {
      title: "Your own Jeju spirit is ready!",
      nameLabel: "Name your spirit",
      defaultName: "My Jeju Spirit",
      type: "Type",
      abv: "Strength",
      grain: "Grain",
      ferment: "Ferment",
      aging: "Aged in",
      volume: "Volume",
      similar: "Similar real Jeju spirits",
      toCatalog: "See them in the collection",
      again: "Brew again",
      sour: "It turned sour, so the strength dropped a little. Next time, try adjusting the temperature and days!",
    },
    disclaimer: "A learning simulation. Times and strengths differ from real brewing. In Korea, alcohol may be purchased from age 19.",
  },
  my: {
    metaTitle: "My Collection - Tamna Aragil Brewery",
    eyebrow: "My Collection",
    title: "My collection",
    lead: "The Jeju spirits you made in the brewing experience, all in one place.",
    note: "Saved only in this browser on this device. It will not appear on other devices and is removed if you clear your browser data.",
    count: (n: number) => `${n} ${n === 1 ? "bottle" : "bottles"} brewed`,
    loading: "Loading your collection…",
    empty: "Nothing here yet. Brew your own spirit in the experience.",
    emptyCta: "Try brewing",
    save: "Add to my collection",
    saved: "Added to your collection",
    saveError: "This browser cannot save it (private mode or no storage space).",
    view: "See my collection",
    viewCount: (n: number) => `My collection (${n})`,
    brewAgain: "Brew another",
    madeOn: "Brewed on",
    remove: "Remove",
    removeAsk: "Remove this spirit?",
    yes: "Remove",
    no: "Keep",
    back: "Back to the brewery",
    noteApp: "Saved only on this phone. It will not appear on other devices and is removed if you delete the app.",
    saveErrorApp: "This device cannot save it.",
  },

  ageGate: {
    title: "Are you 19 or older?",
    body: "This site introduces alcoholic drinks. Only people aged 19 and over may enter.",
    yes: "Yes",
    no: "No",
    deniedTitle: "Sorry, you must be 19 or older",
    deniedBody: "To protect young people, this site about alcoholic drinks is only for visitors aged 19 and over.",
    back: "Choose again",
    note: "If you choose 'Yes', we won't ask again on this device for 30 days. Excessive drinking harms your health.",
  },
  chat: {
    name: "Ara",
    title: "Ask Ara",
    subtitle: "Jeju spirits & Tamna Aragil guide",
    open: "Ask Ara",
    close: "Close",
    imageAlt: "Ara, a brewing-jar character wearing a headset",
    greeting: "Honjeo opseoye! (\"Welcome\" in the Jeju dialect.) I'm Ara. Ask me anything about Jeju traditional spirits and the Tamna Aragil brewery.",
    placeholder: "Type your question",
    send: "Send",
    thinking: "Ara is thinking…",
    suggestions: ["What is Gosori-sul?", "Recommend a sweet spirit", "What experience programs are there?"],
    errors: {
      busy: "That was quick! Please wait a moment and ask again.",
      notReady: "Ara is still resting. See you soon!",
      failed: "I couldn't get an answer just now.",
      tooLong: "Please keep it under 500 characters.",
      consent: "The consent terms have changed. Please review and agree again.",
    },
    retry: "Try again",
    reset: "New chat",
    note: "Answers come from an AI and may be wrong. Please check details through the contact section. Excessive drinking harms your health.",
    consent: {
      "title": "Before you use the chatbot",
      "intro": "When you ask Ara a question, what you type is sent to an external AI (Google Gemini) to write the answer. You can use every other feature without agreeing.",
      "rows": [
        {
          "k": "What we collect",
          "v": "The questions and conversation you type into the chatbot (no name or contact details)"
        },
        {
          "k": "Purpose",
          "v": "To write an answer to your question"
        },
        {
          "k": "Retention",
          "v": "Our server does not store it. The recipient may keep it for a while under its own policy."
        },
        {
          "k": "Recipient",
          "v": "Google LLC (Gemini API) — sent to servers abroad, including the United States"
        },
        {
          "k": "Your right to refuse",
          "v": "If you refuse, everything except the chatbot still works"
        }
      ],
      "readMore": "Read the full privacy policy",
      "agree": "(Required) I have read the above and agree to the collection, use and overseas transfer of my personal information.",
      "start": "Agree and start",
      "decline": "Do not agree",
      "withdraw": "Withdraw consent",
      "policy": "Privacy policy"
    },
  },
  privacy: {
    "metaTitle": "Privacy Policy - Tamna Aragil Brewery",
    "back": "Back to the brewery",
    "title": "Privacy Policy",
    "effective": "Effective 2026-12-04",
    "draftNote": "* This is a draft notice for a learning project. Before real operation it needs review by the company (privacy officer) and legal counsel.",
    "sections": [
      {
        "heading": "1. What we receive and why",
        "items": [
          "The questions and earlier messages (up to 20) you type into the chatbot \"Ara\" — used only to write answers.",
          "Your connection address (IP) — counted in server memory for one minute to block excessive requests, and not stored. (It may remain in the hosting service's access logs.)",
          "We do not receive your name, contact details, email, location or photos. There is no sign-up."
        ]
      },
      {
        "heading": "2. What stays on your device",
        "items": [
          "The age-check record (30 days), My Collection and the chatbot consent record stay on your device (browser or app) and are not sent to our server.",
          "Clearing the browser or app data removes them."
        ]
      },
      {
        "heading": "3. Retention",
        "items": [
          "Our server does not store conversations; nothing remains after the answer is sent.",
          "The recipients in section 4 may keep data for a while under their own policies."
        ]
      },
      {
        "heading": "4. Recipients and overseas transfer",
        "items": [
          "Google LLC (Gemini API): your question and conversation are sent to Google servers, including in the United States, each time you ask, to generate an answer.",
          "Vercel (server hosting) and Supabase (catalog data): no user information is sent."
        ]
      },
      {
        "heading": "5. Your right to refuse",
        "items": [
          "We ask for consent only when you first use the chatbot. If you refuse, every other feature works as usual."
        ]
      },
      {
        "heading": "6. Withdrawing consent",
        "items": [
          "Press \"Withdraw consent\" under the chat window or the button on this page. Your consent record is erased, and you must agree again to use the chatbot."
        ]
      },
      {
        "heading": "7. Please be careful",
        "items": [
          "Do not type personal or sensitive information such as your name, phone number or ID number into the chatbot.",
          "This service is for people aged 19 and over."
        ]
      },
      {
        "heading": "8. Contact",
        "items": [
          "Privacy officer: Tamna Aragil Agricultural Corporation (person in charge not yet decided)",
          "Phone {phone} · Email {email}"
        ]
      },
      {
        "heading": "9. Changes to this policy",
        "items": [
          "If it changes, we update the effective date and ask for consent again when you next use the chatbot."
        ]
      }
    ],
    "withdrawTitle": "Withdraw consent",
    "withdrawBody": "Withdrawing consent erases the consent record on this device.",
    "withdrawButton": "Withdraw consent",
    "withdrawDone": "Your consent record has been erased.",
    "withdrawNone": "There is no saved consent record."
  },
  ui: {
    navLabel: "Sections",
    langLabel: "Language",
    draft: "Draft · to be confirmed",
    plan: "Planned",
  },
  nav: [
    { id: "history", label: "History" },
    { id: "liquors", label: "Collection" },
    { id: "story", label: "Story" },
    { id: "flowers", label: "Products" },
    { id: "process", label: "Process" },
    { id: "experience", label: "Visit" },
    { id: "company", label: "Company" },
    { id: "partner", label: "Contact" },
  ],

  history: {
    title: "From Tamna to today: the road of Jeju spirits",
    lead: "From island wines brewed with field grains, to Mongol distillation that gave rise to Gosori-sul, to near extinction and revival. Here is the big picture of Jeju spirits, era by era.",
    items: [
      { era: "Tamna", title: "An island spirit brewed from field grains", body: "Where rice was precious, glutinous millet and barley were the base of every brew. Each household made its own spirits for ancestral rites and feasts." },
      { era: "13th c.", title: "Distillation from the Mongols: 'arak'", body: "In the late Goryeo period, when the Yuan Mongols kept ranches on Tamna, the art of boiling a fermented brew and collecting its 'dew' is said to have arrived. The word 'arak' for distilled spirit is also said to have come with it." },
      { era: "Joseon", title: "Omegi-sul and Gosori-sul", body: "Omegi-sul is brewed from omegi rice cakes made of millet flour mixed with nuruk (a traditional fermentation starter). Distilling it in a 'gosori' (the Jeju word for a soju still) gives Gosori-sul. One jar yielded both a clear brew and a strong spirit." },
      { era: "1960s", title: "Home brews on the verge of disappearing", body: "When grain was scarce, brewing with grain was strictly restricted, and home-brewed spirits quickly vanished. Only a few families quietly kept their recipes alive." },
      { era: "1990s", title: "Revived as intangible cultural heritage", body: "Omegi-sul and Gosori-sul were designated as Jeju intangible cultural heritage, and their nearly lost methods began to be recorded and passed down." },
      { era: "Today", title: "The rise of small breweries", body: "More and more small breweries are reviving the old ways with Jeju ingredients such as tangerine, green tea and buckwheat. Tamna Aragil walks the same road." },
    ],
  },

  story: {
    title: "From Jeju Boncho to Tamna Aragil",
    lead: "From a single bottle of flower wine to a brewery reviving distilled soju, the root of Jeju's spirits — this is our story.",
    chapters: [
      {
        when: "2017",
        title: "Spirits made to pair with Jeju food",
        body: "Our predecessor, Jeju Boncho, took its first step with traditional spirits made to pair with Jeju dishes such as black pork and seafood.",
        draft: false,
      },
      {
        when: "2019",
        title: "Jeju's flowers in a bottle",
        body: "Three flower wines were born: Camellia, Canola and Buckwheat Flower Jeju. The flowers of each Jeju season became their colour and aroma.",
        draft: false,
      },
      {
        when: "2026",
        title: "Tamna Aragil is founded",
        body: "In April, carrying on Jeju Boncho's spirits and experience, we founded an agricultural corporation. Our name joins 'Tamna' with 'arak', the old word for distilled spirits, to revive the original Jeju soju.",
        draft: false,
      },
      {
        when: "Gimnyeong",
        title: "Between the sea and the lava caves",
        body: "Our home, Gimnyeong village in Gujwa-eup, is where the haenyeo divers' sea meets a land of lava caves. We picture a brewery rooted in the village, where basalt-filtered water, grain from the eastern fields and the sea breeze shape the taste.",
        draft: true,
      },
    ],
  },

  overview: {
    title: "Company Overview",
    rows: [
      ["Company", "Tamna Aragil Agricultural Corporation"],
      ["Brand", "Tamna Aragil Brewery"],
      ["Founded", "28 April 2026"],
      ["CEO", "Jang Mi-hyeon"],
      ["Address", "16, Gimnyeong-ro 8-gil, Gujwa-eup, Jeju-si"],
      ["License", "Liquor manufacturing license in progress"],
      ["Products", "3 flower wines, 4 food-pairing wines (carried on from Jeju Boncho)"],
      ["Business No.", "844-86-03565"],
    ],
  },
  name: {
    title: "Tamna + Arak = Tamna Aragil",
    parts: [
      { word: "Tamna", body: "The old name of Jeju. It carries the island's history, nature and culture." },
      { word: "Arak", body: "Traditional distilled soju. It began when the Mongols brought the alembic still to Gaeseong, Andong and Jeju in the Goryeo period." },
      { word: "Gil", body: "'Road'. From Jeju, where distilled spirits first took root, we open the road to their revival." },
    ],
  },
  mission: {
    title: "Leading the revival of Jeju spirits, the origin of distilled soju",
    lead: "Building on Jeju Boncho's spirits and experience, we are creating a landmark brewery where Jeju's history, culture and nature meet.",
  },

  flowers: {
    title: "Three flower wines, three delights in one glass",
    tabLabel: "Choose a flower wine",
    imageAlt: "bottle and box",
    items: [
      { id: "camellia", name: "Camellia, Jeju", season: "Blooms in winter", story: "Camellias bloom in the cold wind and fall as whole blossoms. We bottled the pink of village stone walls and forest paths." },
      { id: "canola", name: "Canola, Jeju", season: "Blooms in spring", story: "In spring, canola covers the fields below the oreum hills and the coastal roads in yellow. We bottled Jeju's bright spring." },
      { id: "buckwheat", name: "Buckwheat Flower, Jeju", season: "Blooms twice a year", story: "Jeju grows buckwheat twice a year. Like white buckwheat flowers among green leaves, this wine is clear and clean." },
    ],
  },
  business: {
    title: "Areas of business",
    items: [
      { title: "Traditional spirits brand", body: "From flower and food-pairing wines to barley spirits and miniatures, we make spirits that capture Jeju." },
      { title: "Experiences & education", body: "Visitor brewery, one-day brewing classes, oak-cask storage and a brewing academy." },
      { title: "Collaboration & OEM", body: "Content and art collaborations, and commemorative spirits for tourist sites across Korea." },
      { title: "Special orders & gifts", body: "Gift sets for institutions and companies, and spirits for state banquets." },
    ],
  },
  craft: {
    title: "Jeju ingredients and our own techniques",
    items: [
      { step: "Ferment", title: "Red nuruk fermentation", body: "Fermenting with nuruk and glucose gives a distinctive taste and aroma while shortening the process." },
      { step: "Distil", title: "Jeju five-colour barley", body: "Blue, yellow, red, black and white barley, distilled at normal and reduced pressure, then blended." },
      { step: "Age", title: "Onggi × oak stick ageing", body: "Korean-style whisky aged in traditional onggi jars with Korean oak sticks." },
    ],
  },

  process: {
    title: "How one jar becomes three kinds of spirits",
    lead: "Korean traditional spirits are brewed from just three things: grain, nuruk and water. From the same jar, the way you filter or distil decides whether it becomes takju, yakju or a distilled spirit.",
    steps: [
      { title: "Make nuruk", body: "Crushed wheat is kneaded and left somewhere warm. Moulds and yeasts settle in, and the nuruk becomes the seed that turns grain into alcohol.", time: "about 3–4 weeks" },
      { title: "Steam the grain", body: "Rice is steamed firm, while on Jeju millet flour is shaped into ring-shaped 'omegi' rice cakes. Once cooled, it is mixed with nuruk.", time: "1 day" },
      { title: "Base brew & second brew", body: "A small base brew grows the yeast first; days later more grain is added. The flavour deepens and the strength rises.", time: "about 1 week" },
      { title: "Ferment", body: "In a cool place the bubbling brew slowly calms down and its aroma blooms.", time: "about 2–4 weeks" },
      { title: "Filter", body: "Roughly strained and cloudy, it is takju (makgeolli); only the clear layer on top is yakju (cheongju).", time: "1 day" },
      { title: "Distil", body: "The mature brew is boiled in a 'gosori' still; the rising vapour cools and drips like dew. This is distilled spirit — Jeju's Gosori-sul.", time: "half a day" },
      { title: "Age & bottle", body: "Rested in onggi jars or oak casks to round the taste, then bottled.", time: "months to years" },
    ],
    outcomes: [
      { type: "Takju", afterStep: 4, note: "unfiltered and cloudy" },
      { type: "Yakju", afterStep: 4, note: "only the clear top layer" },
      { type: "Distilled", afterStep: 5, note: "dew from the still" },
    ],
    timeLabel: "Time",
    note: "This describes the general traditional method. Times vary with the season and the spirit.",
  },
  gosori: {
    eyebrow: "Gosori",
    title: "Look inside the gosori, Jeju's still",
    lead: "The gosori is Jeju's earthenware still, used to boil omegi-sul and catch its vapour as dew. Follow the vapour as it rises, cools and falls as drops.",
    hint: "Drag to turn it",
    cutaway: "Look inside",
    whole: "Show outside",
    label: "A 3D gosori you can turn",
    fallback: "This device cannot show the 3D model, so here are the three parts of the gosori in words.",
    parts: [
      { name: "Pot", role: "Boil", body: "Omegi-sul is poured into the pot and heated. Alcohol boils at a lower temperature than water, so it turns to vapour first." },
      { name: "Gosori", role: "Cool", body: "The earthenware body with a narrow waist. Rising vapour meets the bottom of the cold-water bowl on top, cools and turns to dew." },
      { name: "Spout", role: "Collect", body: "The dew gathers in an inner groove and runs out of the side spout. What comes out is gosori-sul." },
    ],
  },

  experience: {
    title: "Visitor Brewery",
    more: "See the class",
    imageAlt: "An ageing cellar lined with oak casks on both sides",
    lead: "A Jeju brewery where you drink, make and keep your own spirits. We are preparing to be designated a 'Visitor Brewery' by Korea's Ministry of Agriculture, Food and Rural Affairs.",
    rows: [
      ["Class", "One-day brewing of gin, soju and aged whisky"],
      ["Storage", "Age and keep your own spirit in an oak cask"],
      ["Delivery", "A spirits docent comes to your date and place"],
      ["Academy", "Training for traditional spirits brewers"],
      ["Space", "Bottle shop, souvenir shop and casual bar"],
    ],
  },
  program: {
    eyebrow: "Programs",
    tabLabel: "Choose a program",
    title: "How our experience programs work",
    lead: "A draft plan based on the experiences in our company brochure. Times, group sizes and prices will be updated once confirmed.",
    labels: { duration: "Duration", people: "Group", age: "Who", takeHome: "Take home", flow: "Schedule" },
    items: [
      {
        name: "One-day Brewing Class",
        summary: "Hear the story of Jeju spirits, shape omegi rice cakes and fill your own brewing jar.",
        duration: "about 2.5 hours",
        people: "4–12 people",
        age: "Everyone (tasting 19+)",
        takeHome: "A bottle of your own brew (ready after 2 weeks)",
        flow: ["Welcome drink", "Brewery tour", "Shape omegi cakes · mix nuruk", "Fill your jar", "Flower wine & pairing tasting"],
      },
      {
        name: "Distilling Class (gin · soju · aged whisky)",
        summary: "Watch spirits drip from a gosori still and create your own blend with Jeju herbs.",
        duration: "about 3 hours",
        people: "4–8 people",
        age: "19+",
        takeHome: "Your own blended spirit, 200 ml",
        flow: ["How distilling works", "Gosori still demonstration", "Choose Jeju herbs & citrus", "Blend · bottle · write your label", "Compare aged spirits"],
      },
      {
        name: "Oak Cask Storage",
        summary: "Leave a spirit of your choice to age in our oak casks, and drop by to taste it as it matures.",
        duration: "from 6 months",
        people: "Individuals · families · companies",
        age: "19+",
        takeHome: "Your aged spirit in a bottle with your name",
        flow: ["Choose a spirit · engrave a name", "Into the cask", "Tasting visits while ageing", "Bottling · pick-up"],
      },
      {
        name: "Spirits Docent Delivery",
        summary: "A spirits docent visits your chosen date and place for a talk on Jeju spirits and a tasting.",
        duration: "about 1.5 hours",
        people: "Groups of 10+",
        age: "19+",
        takeHome: "Purchase guide for the spirits you tasted",
        flow: ["Plan the date & place", "Story of Jeju spirits", "Flower wine & spirits tasting", "Q&A and purchase guide"],
      },
    ],
    dayTitle: "A sample day: One-day Brewing Class",
    day: [
      ["10:00", "Arrival · welcome drink"],
      ["10:20", "Brewery tour"],
      ["10:50", "The story of Jeju spirits"],
      ["11:10", "Shape omegi cakes · fill your jar"],
      ["12:10", "Flower wine & pairing tasting"],
      ["12:30", "Wrap-up · photo"],
    ],
    bookTitle: "Booking & enquiries",
    bookBody: "Schedules and prices are available by phone or email. Programs for groups and companies can be tailored.",
    rules: [
      "Tasting is for guests aged 19 and over.",
      "Drivers receive a non-alcoholic drink instead of a tasting.",
      "Tasting is not recommended during pregnancy.",
    ],
  },

  milestones: {
    title: "The road so far, and ahead",
    items: [
      { year: "2017", done: true, title: "Jeju Boncho's first release", body: "Predecessor Jeju Boncho begins selling food-pairing traditional spirits" },
      { year: "2019", done: true, title: "Flower wines released", body: "Jeju Boncho releases Camellia, Canola and Buckwheat Flower Jeju" },
      { year: "2026", done: true, title: "Tamna Aragil founded", body: "April: corporation founded to carry on Jeju Boncho's legacy. Liquor license in progress" },
      { year: "NEXT", done: false, title: "Distilled spirits line", body: "Jeju Starry Night, Wigukheonsin and a new brewery" },
      { year: "NEXT", done: false, title: "Visitor brewery", body: "Experiences, an academy and a local landmark" },
    ],
  },
  partner: {
    title: ["Curious about Jeju spirits?", "Get in touch anytime"],
    fields: ["Experience bookings", "Group programmes", "Corporate gifts", "Distribution", "OEM"],
  },

  liquorStory: {
    eyebrow: "Jeju Sool Story",
    title: "Jeju spirits taste better when you know their story",
    lead: "A six-chapter pamphlet on Jeju's traditional spirits. Pick a chapter, page through, and find the spirits you like in the collection below.",
    tabLabel: "Choose a chapter",
    chapterLabel: "Chapter",
    factLabel: "Did you know?",
    sourceLabel: "Sources",
    explore: (type: string) => `See ${type}`,
    prev: "Previous",
    next: "Next",
    quizTitle: "Jeju Sool Quiz",
    quizLead: "Tap a card to reveal the answer.",
    flipHint: "Tap to flip",
    answerLabel: "Answer",
    chapters: [
      {
        short: "Island of millet",
        mark: "粟",
        title: "Spirits brewed from millet on an island short of rice paddies",
        body: [
          "On volcanic Jeju, rainwater hardly pools on the ground, so paddies were hard to make. Even today, rice paddies are only about 1–2% of Jeju's farmland.",
          "So islanders steamed cakes and brewed spirits from millet, barley and buckwheat grown in dry fields. The 1520 record Jeju Pungtorok notes that rice was so scarce that clear rice wine was very expensive.",
        ],
        fact: "Jeju's rice-growing area peaked at 1,112 ha in 1982; today it is less than 10 ha.",
        type: "전체",
        sources: [
          { name: "Digital Jeju Culture Encyclopedia", url: "http://jeju.grandculture.net/jeju/toc/GC00701420" },
          { name: "Encyclopedia of Korean Culture", url: "http://encykorea.aks.ac.kr/Contents/Item/E0051413" },
          { name: "Financial News", url: "https://www.fnnews.com/news/202611151105154950" },
        ],
      },
      {
        short: "Omegi cakes",
        mark: "餠",
        title: "How a ring-shaped cake becomes a spirit",
        body: [
          "Omegi-tteok is glutinous millet flour kneaded with hot water into a ring about 5 cm wide, with a hole in the middle. The cakes were boiled and coated with red bean or soybean powder.",
          "Mixed with nuruk and left in a jar, these cakes become Omegi-sul. It was usually made between October and January and drunk two or three months later.",
          "The clear top layer of the matured jar went to ancestral rites and honoured guests, while the cloudy lower layer was for everyday drinking or distilling. One jar gave both a clear and a cloudy brew.",
        ],
        fact: "Seongeup Folk Village's Omegi-sul was designated Jeju Intangible Cultural Property No. 3 in 1990. It is now called 'Jeju Intangible Heritage'.",
        type: "약주",
        sources: [
          { name: "Digital Jeju Culture Encyclopedia", url: "https://jeju.grandculture.net/jeju/toc/GC00701419" },
          { name: "Encyclopedia of Korean Culture", url: "https://encykorea.aks.ac.kr/Article/E0029487" },
        ],
      },
      {
        short: "Gosori still",
        mark: "露",
        title: "A still on the cauldron, a spirit drawn like dew",
        body: [
          "'Gosori' is the Jeju word for a soju still. It sits on an iron cauldron of brew, and the gap is sealed with wheat-flour dough.",
          "Cold water is poured into the bowl on top (jangtaengi); the rising vapour cools, beads like dew and runs out through a spout called the 'gosori nose'. The water is changed several times as it warms.",
          "In 1273, at the end of the Goryeo period, the Yuan Mongols began to rule Tamna directly. Distillation is said to have arrived via the Mongols around this time.",
        ],
        fact: "The first spirit to run (chobadi) is about 45–50%, the later run (hubadi) about 35%. Gosori-sul is usually around 40%.",
        type: "증류주",
        sources: [
          { name: "Encyclopedia of Korean Culture", url: "https://encykorea.aks.ac.kr/Article/E0003753" },
          { name: "Digital Jeju Culture Encyclopedia", url: "http://jeju.grandculture.net/jeju/toc/GC00701420" },
          { name: "Encyclopedia of Korean Culture", url: "https://encykorea.aks.ac.kr/Article/E0058823" },
        ],
      },
      {
        short: "Swindari",
        mark: "酸",
        title: "A tangy summer drink made from leftover rice",
        body: [
          "Swindari is a Jeju fermented drink made by adding water and nuruk to barley or rice that has just begun to sour. It was ready in a day or two in summer, five or six days in winter.",
          "It was strained and drunk as it was, or boiled; unboiled, it was tangier. It was a thrifty way not to waste leftover rice in the summer heat.",
        ],
        fact: "Encyclopedias class swindari not as alcohol but as a 'drink' with a little alcohol. It was also called sundari or dansul, and being fermented with nuruk, it shares its roots with makgeolli (takju).",
        type: "탁주",
        sources: [{ name: "Digital Jeju Culture Encyclopedia", url: "https://jeju.grandculture.net/jeju/toc/GC00701207" }],
      },
      {
        short: "Tangerines",
        mark: "橘",
        title: "From tribute for the king to wine in a bottle",
        body: [
          "Jeju tangerines were sent as tribute from the Goryeo period. The History of Goryeo records that in 1052 Tamna's tangerine tribute was raised to 100 bundles.",
          "In the Joseon era they were, with horses, Jeju's most important tribute — sent in order of ripening from September to February. The burden was so heavy that people are recorded cutting down their own trees.",
          "Today, farmers have founded breweries to save unsold fruit, making tangerine wines and tangerine spirits.",
        ],
        fact: "When the tangerines reached the palace, Confucian students sat an exam and were given tangerines. This exam was called 'Hwanggamje'.",
        type: "과실주",
        sources: [
          { name: "Digital Jeju Culture Encyclopedia", url: "https://jeju.grandculture.net/jeju/toc/GC00700046" },
          { name: "Encyclopedia of Korean Culture", url: "https://encykorea.aks.ac.kr/Article/E0000702" },
        ],
      },
      {
        short: "Keepers",
        mark: "人",
        title: "A spirit carried through one family",
        body: [
          "In Seongeup Folk Village, one family passed the craft from Lee Seong-hwa (1888–1989) to her daughter-in-law Kim Eul-jeong, then to Kim's daughter Kang Gyeong-sun (Omegi-sul) and daughter-in-law Kim Hui-suk (Gosori-sul).",
          "Omegi-sul was designated a Jeju intangible cultural property in 1990, and Gosori-sul in 1995.",
          "In 2018 Kim Hui-suk was named Korea's Food Master No. 84 for Gosori-sul.",
        ],
        fact: "When Korea's Basic Act on National Heritage took effect in 2024, 'intangible cultural property' was renamed 'intangible heritage'.",
        type: "증류주",
        sources: [
          { name: "Encyclopedia of Korean Culture", url: "https://encykorea.aks.ac.kr/Article/E0029487" },
          { name: "Encyclopedia of Korean Culture", url: "https://encykorea.aks.ac.kr/Article/E0003753" },
          { name: "Ministry of Agriculture", url: "https://www.mafra.go.kr/bbs/mafra/71/369861/download.do" },
          { name: "Jnuri", url: "https://www.jnuri.net/news/article.html?no=61384" },
        ],
      },
    ],
    quiz: [
      { q: "True or false: about half of Jeju's farmland was rice paddy.", a: "False", why: "Paddies are only about 1–2% of the farmland — which is why spirits were brewed from millet." },
      { q: "What is in the middle of an omegi cake?", a: "A hole", why: "Millet dough is shaped into a ring and boiled; mixed with nuruk, it becomes Omegi-sul." },
      { q: "What was the exam held when Jeju tangerines reached the palace?", a: "Hwanggamje", why: "Jeju tangerines were a precious tribute; students sat an exam and received tangerines." },
    ],
  },

  liquor: {
    eyebrow: "Collection",
    title: "Jeju Traditional Spirits Collection",
    badge: "Real Jeju spirits · illustrated bottles",
    lead: "These are real spirits brewed on Jeju. Names, breweries, strength, volume and ingredients were checked against public sources (linked on each card); the tasting notes are our own words. Product photos are copyrighted, so we drew simple bottles instead.",
    dataNote: "Names and tasting notes are AI-translated drafts. The original Korean name appears beneath each translated name.",
    tabLabel: "Type of spirit",
    loading: "Loading spirits…",
    empty: "No spirits of this type yet.",
    searchLabel: "Search spirits",
    loadMore: "Show more",
    loadingMore: "Loading…",
    searchPlaceholder: "Search by name, brewery, area or taste",
    noResult: "No spirits match '{q}'. Try another word.",
    errorTitle: "Could not load the spirits.",
    errorHelp: "Please check that the server (api) is running and try again.",
    retry: "Try again",
    prev: "Previous spirits",
    next: "Next spirits",
    pairing: "Pairs with",
    source: "Source",
    priceNote: "(reference price when researched)",
    imageAlt: "bottle illustration",
    count: (n: number) => `${n} spirits`,
    types: { 전체: "All", 탁주: "Takju", 약주: "Yakju", 증류주: "Distilled", 과실주: "Fruit wine" },
    stories: {
      전체: { title: "Four branches of Jeju spirits", body: "From the same jar, the way it is filtered makes takju or yakju, and distilling it makes a spirit. Being the island of tangerines, Jeju adds fruit wines too." },
      탁주: { title: "Takju — the unfiltered brew", body: "A cloudy brew, roughly strained through a sieve. It was the snack drink of field workers; on Jeju, millet and barley makgeolli were common. Swindari, a summer drink of fermented barley rice, shares the same roots." },
      약주: { title: "Yakju — the clear top layer", body: "When the brew matures, only the clear layer that rises to the top is drawn off. Prized as 'medicinal spirit', Jeju's Omegi-sul is exactly this clear brew." },
      증류주: { title: "Distilled spirits — collected like dew", body: "The mature brew is boiled in a gosori still and the dew that forms is collected. Said to have come via the Mongols, this method took root on Jeju as Gosori-sul." },
      과실주: { title: "Fruit wine — from the island of tangerines", body: "In the Joseon era, Jeju tangerines were a precious tribute to the king. Today, wines from Jeju fruits such as hallabong, green tangerine and summer orange are becoming a new taste of Jeju." },
    },
  },
};
