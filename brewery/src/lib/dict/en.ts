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
    verticalTitle: false,
    notice: "A learning project, based on the company's 2026 brochure.",
    drinkingWarning:
      "Excessive drinking can cause stroke, memory loss or dementia. Drinking during pregnancy increases the risk of birth defects. In Korea, alcohol may be purchased from age 19.",
  },
  ui: {
    navLabel: "Sections",
    langLabel: "Language",
    draft: "Draft · to be confirmed",
    done: "Done",
    plan: "Planned",
  },
  nav: [
    { id: "history", label: "History" },
    { id: "story", label: "Story" },
    { id: "overview", label: "Company" },
    { id: "flowers", label: "Flowers" },
    { id: "lineup", label: "Products" },
    { id: "liquors", label: "Collection" },
    { id: "process", label: "Process" },
    { id: "experience", label: "Visit" },
    { id: "milestones", label: "Timeline" },
    { id: "partner", label: "Contact" },
  ],

  history: {
    title: "On an island short of rice paddies, spirits brewed from millet",
    lead: "On volcanic Jeju, water sinks into the porous ground, so rice paddies were rare. Instead of rice, islanders steamed cakes and brewed spirits from millet and barley grown in dry fields. The story of Jeju's spirits begins with this hardship.",
    items: [
      { era: "Tamna", title: "An island spirit brewed from field grains", body: "Where rice was precious, glutinous millet and barley were the base of every brew. Each household made its own spirits for ancestral rites and feasts." },
      { era: "13th c.", title: "Distillation from the Mongols: 'arak'", body: "In the late Goryeo period, when the Yuan Mongols kept ranches on Tamna, the art of boiling a fermented brew and collecting its 'dew' is said to have arrived. The word 'arak', meaning distilled spirit, came with it." },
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
    eyebrow: "About",
    title: "Company Overview",
    imageAlt: "Three boxes of Camellia, Canola and Buckwheat Flower Jeju in front of the Jeju sea",
    rows: [
      ["Company", "Tamna Aragil Agricultural Corporation"],
      ["Brand", "Tamna Aragil Brewery"],
      ["Founded", "28 April 2026"],
      ["CEO", "Jang Mi-hyeon"],
      ["Address", "16, Gimnyeong-ro 8-gil, Gujwa-eup, Jeju-si"],
      ["Business", "Traditional spirits (making & sales), brewing experiences & education, collaboration & OEM"],
      ["License", "Liquor manufacturing license in progress"],
      ["Products", "3 flower wines, 4 food-pairing wines (carried on from Jeju Boncho)"],
      ["Business No.", "844-86-03565"],
      ["Contact", "+82 1588-9910 · j92cap@naver.com"],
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
    cards: [
      { label: "EYES", title: "A joy to the eyes", body: "Bright colours and bottles inspired by Jeju win you over at first sight." },
      { label: "NOSE", title: "A joy to the nose", body: "Aromas from Jeju's flowers, herbs and nuruk." },
      { label: "PALATE", title: "A joy to the palate", body: "Good water and good ingredients for a smooth finish." },
    ],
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
    title: "Four areas of business",
    items: [
      { title: "Traditional spirits brand", body: "From flower and food-pairing wines to barley spirits and miniatures, we make spirits that capture Jeju." },
      { title: "Experiences & education", body: "Visitor brewery, one-day brewing classes, oak-cask storage and a brewing academy." },
      { title: "Collaboration & OEM", body: "Content and art collaborations, and commemorative spirits for tourist sites across Korea." },
      { title: "Special orders & gifts", body: "Gift sets for institutions and companies, and spirits for state banquets." },
    ],
  },
  lineup: {
    title: "Product line-up",
    items: [
      { badge: "From Jeju Boncho", title: "3 Flower Wines", body: "Camellia, Canola and Buckwheat Flower Jeju. Three delights in one glass." },
      { badge: "From Jeju Boncho", title: "4 Food-Pairing Wines", body: "Heukdonju, Eouya, Jujak and Badayu — each made to pair with Jeju food." },
      { badge: "Coming soon", title: "Jeju Starry Night", body: "A 35% barley distilled soju with Jeju's starry night in the bottle." },
      { badge: "Coming soon", title: "Yeongju 10 Views", body: "Miniatures capturing Jeju's ten famous views and ten native herbs." },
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
    title: ["Looking for partners", "to brew Jeju's spirits with us"],
    fields: ["Distribution", "Collaboration", "OEM", "Corporate gifts", "Experience tourism"],
  },

  liquor: {
    eyebrow: "Collection",
    title: "Jeju Traditional Spirits Collection",
    badge: "Real Jeju spirits · illustrated bottles",
    lead: "These are real spirits brewed on Jeju. Names, breweries, strength, volume and ingredients were checked against public sources (linked on each card); the tasting notes are our own words. Product photos are copyrighted, so we drew simple bottles instead.",
    dataNote: "Spirit names and tasting notes are shown in Korean.",
    tabLabel: "Type of spirit",
    loading: "Loading spirits…",
    empty: "No spirits of this type yet.",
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
      증류주: { title: "Distilled spirits — collected like dew", body: "The mature brew is boiled in a gosori still and the dew that forms is collected. Called 'arak' by the Mongols, this method took root on Jeju as Gosori-sul." },
      과실주: { title: "Fruit wine — from the island of tangerines", body: "In the Joseon era, Jeju tangerines were a precious tribute to the king. Today, wines from Jeju fruits such as hallabong, green tangerine and summer orange are becoming a new taste of Jeju." },
    },
  },
};
