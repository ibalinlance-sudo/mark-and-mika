import { DEFAULT_ORDER } from "./sections";
import type { CustomFont, FontRole, Sizes } from "./theme";
// ─────────────────────────────────────────────────────────────
//  ALL INVITATION CONTENT LIVES HERE — edit this file per client.
// ─────────────────────────────────────────────────────────────

export const defaultWedding = {
  // The couple's lettering reads "Mark and Mika": the site shows the groom first.
  groom: "Mark",
  bride: "Mika",
  groomFull: "Engr. Arnold Mark C. Tumbaga",
  brideFull: "Dr. Rosabel Mikaela V. Orlino",
  monogram: ["M", "M"] as [string, string],
  monogramImage: "/monogram/monogram-web.png", // shape-only PNG used as a CSS mask (made from monogram.png)
  // the couple's names as lettering (loader, envelope card, hero); "" = typed names instead (made from couplename.png)
  nameImage: "/monogram/couple-name.webp",
  // white lettering for the dark loading screen and the hero photo (made from couplename.png); "" = nameImage
  nameImageLight: "/monogram/couple-name-light.webp",
  hashtag: "#MarkAndMika2027", // the couple's wedding hashtag ("" hides it)

  // ISO date with Philippine timezone offset (+08:00) — ceremony at 1:30 PM, reception from 4:00 PM
  dateISO: "2027-01-08T13:30:00+08:00",
  dateLabel: "January 8, 2027",
  endISO: "2027-01-08T21:00:00+08:00", // after the send-off (for search engines' event listing)

  meta: {
    title: "Mark & Mika · January 8, 2027 · Wedding Invitation",
    description: "Together with their families, Mark & Mika joyfully invite you to celebrate their wedding on Friday, January 8, 2027 — ceremony at 1:30 PM at St. William the Hermit Cathedral, San Fernando City, La Union, and reception at 4:00 PM at Solara Resort and Events Place, Biday, San Fernando City. Open your invitation and kindly RSVP.",
    // link preview shown in Messenger, Viber, WhatsApp, iMessage… (og/LinkPreview.png)
    image: "/og/LinkPreview.png",
    imageWidth: 1732, // the real size of the picture above, sent with the preview so apps can lay it out before loading it
    imageHeight: 908,
  },

  // Background music (loops after the envelope opens)
  music: "/audio/Jolianne%2C%20Arthur%20Nery%20-%20Palayo%20Sa%20Mundo%20(Lyrics).mp3",

  // Ceremony at the cathedral, reception at Solara (components/Venues.tsx shows them as two venues).
  ceremony: {
    label: "Ceremony",
    name: "St. William the Hermit Cathedral",
    address: "Gomez St., San Fernando, San Fernando City, La Union",
    time: "1:30 PM",
    image: "ceremony",
    images: ["/images/details/ceremony-1.webp", "/images/details/ceremony-2.webp", "/images/details/ceremony-3.webp"] as string[],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=St.+William+the+Hermit+Cathedral+San+Fernando+La+Union",
  },
  reception: {
    label: "Reception",
    name: "Solara Resort and Events Place",
    address: "Sitio 1, Biday, San Fernando City, La Union",
    time: "4:00 PM",
    image: "reception",
    images: ["/images/details/reception-1.webp", "/images/details/reception-2.webp"] as string[],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Solara+Resort+and+Events+Place+Biday+San+Fernando+La+Union",
  },

  // Save the Date film (YouTube), shown right after the calendar. Paste any YouTube link in the dashboard.
  // thumbnail: picture shown before playing (empty = YouTube's own thumbnail)
  video: {
    url: "", // "" hides the section — paste the couple's film link in the dashboard
    thumbnail: "/images/landscape/couples%20(4).webp",
    eyebrow: "A little film for you",
    title: "Save the Date",
  },

  // Love story timeline (after the video). Each chapter: when, title, text and a photo. Edit in the dashboard.
  loveStory: {
    eyebrow: "Our love story",
    title: "Two Hearts, One Story",
    intro: "“Love is patient, love is kind… It always protects, always trusts, always hopes, always perseveres.” — 1 Corinthians 13:4, 7",
    chapters: [
      { when: "The beginning", title: "Two Paths", image: "/images/portrait/couples%20(9).webp",
        text: "He was an engineer who loved building things that last; she was a doctor with a heart for caring for others. Two busy lives, two different callings — each walking a path that, unknown to them, was quietly leading toward the other." },
      { when: "The first hello", title: "A Simple Introduction", image: "/images/portrait/couples%20(10).webp",
        text: "It started the way the best stories often do — with a simple hello. A friendly conversation turned into easy laughter, and somewhere between the small talk and the shared smiles, Mark knew he wanted to know Mika a little more." },
      { when: "Getting to know you", title: "Endless Conversations", image: "/images/portrait/couples%20(8).webp",
        text: "Messages after long shifts, calls that ran past midnight, and coffee dates that always ended too soon. Between his blueprints and her hospital rounds, they always found time for each other — and slowly, a friendship became something more." },
      { when: "Officially us", title: "Saying Yes to Us", image: "/images/portrait/couples%20(2).webp",
        text: "With nervous hearts and a whole lot of courage, they decided to make it official. From that day on, it was no longer just Mark and Mika — it was us." },
      { when: "Growing together", title: "Through Every Season", image: "/images/portrait/couples%20(3).webp",
        text: "There were busy seasons, long distances and days that tested their patience. But through every challenge, they learned to pray together, to listen, and to choose each other again and again — growing stronger with every season." },
      { when: "Little adventures", title: "Memories Made Together", image: "/images/portrait/couples%20(5).webp",
        text: "Road trips up north, sunsets by the La Union shore, family gatherings and quiet weekends at home. Every little adventure added a new page to their story, and every memory made home feel more like each other." },
      { when: "The question", title: "Forever Starts with Yes", image: "/images/portrait/couples%20(7).webp",
        text: "One unforgettable moment, one ring and one heartfelt question. Mark asked Mika to spend the rest of her life with him — and with happy tears and the biggest smile, she said yes." },
      { when: "January 8, 2027", title: "Our Forever Begins", image: "/images/portrait/couples%20(1).webp",
        text: "“So they are no longer two, but one.” — Matthew 19:6. On January 8, 2027, before God, our families and our dearest friends, we will say “I do” at St. William the Hermit Cathedral — and we would love for you to be there." },
    ] as StoryChapter[],
  },

  // Order of the day (edit times in the dashboard)
  schedule: [
    { time: "1:00 PM", label: "Entourage Arrival", place: "St. William the Hermit Cathedral" },
    { time: "1:00 PM", label: "Guest Arrival", place: "St. William the Hermit Cathedral", note: "Kindly be seated 30 minutes before the ceremony" },
    { time: "1:30 PM", label: "Wedding Ceremony", place: "St. William the Hermit Cathedral" },
    { time: "4:00 PM", label: "Cocktail Hour", place: "Solara Resort and Events Place" },
    { time: "5:00 PM", label: "Dinner", place: "Solara Resort and Events Place" },
    { time: "6:00 PM", label: "Cake Cutting" },
    { time: "6:30 PM", label: "First Dance & Party" },
    { time: "8:00 PM", label: "Send-Off" },
  ] as { time: string; label: string; place?: string; note?: string; icon?: string }[], // place = location; icon: picked from the label (lib/timeline.ts), or name one

  // Where to Stay: recommended hotels for out-of-town guests (the section hides itself when the list is empty)
  accommodation: {
    eyebrow: "For Our Out-of-Town Guests",
    title: "Where to Stay",
    intro:
      "Travelling from afar to celebrate with us? We are so grateful, and we want you to rest well.",
    note: "Rooms may fill up around the wedding date, so we suggest booking early. If you need any help planning your stay, don’t hesitate to reach out to us.",
    hotels: [] as Hotel[],
  },

  // "Explore": sights near the ceremony and reception, for guests staying a day or two.
  explore: {
    eyebrow: "While You’re in Town",
    title: "Explore La Union",
    intro: "Staying a little longer? Here are a few places we love near the cathedral and the reception.",
    spots: [] as Spot[],
  },

  // Color motif: brown shades (godfathers) and pink shades (godmothers)
  motif: [
    { name: "Copper Rust", hex: "#A86141" },
    { name: "Hickory Brown", hex: "#6B4429" },
    { name: "Barnwood", hex: "#402A1B" },
    { name: "Bright Magenta", hex: "#FF007F" },
    { name: "Magenta Glow", hex: "#FF1199" },
    { name: "Deep Fuchsia", hex: "#C71585" },
    { name: "Cerise", hex: "#DE3163" },
    { name: "Hot Raspberry", hex: "#E30B5C" },
  ],

  dressCode: {
    subtitle: "Brown Shades · Pink Shades", // under the title (the motif's name); "" = none
    guideImage: "/images/details/attireguide.webp", // attire illustration under the banner; "" = none
    showGuide: true,
    kind: "Formal or Semi-Formal Attire", // heading above the color circles; "" = none
    showMotif: true, // the color circles
    // one item per line = a bulleted list; a line in CAPITALS = its heading. "" = none
    intro: "DRESS CODE PROTOCOLS\nStrictly NO white (reserved for the bride).\nStrictly NO pinks (reserved for entourage & sponsors).\nStrictly NO khaki, cream, or beige (reserved for the groom).\nNo multi-colored prints, black, denim, t-shirts, shorts, or casual footwear.",
    showGroups: true, // the dress groups (all start closed; tap to open)
    groups: [
      {
        title: "Principal Sponsors",
        gentlemen: "Ninong: Barong Tagalog",
        ladies: "Ninang: Formal gown",
        colors: ["#A86141", "#6B4429", "#402A1B", "#FF007F", "#FF1199", "#C71585", "#DE3163", "#E30B5C"],
        note: "Brown shades for our Ninongs · pink shades for our Ninangs",
        image: "/images/details/attire-sponsors.webp",
        hidden: false,
      },
      {
        title: "Entourage",
        gentlemen: "Wine suit with a wine necktie",
        ladies: "Floor-length gown in wine or pink shades",
        colors: ["#7A1538", "#8A1A42", "#C71585", "#E39AB0"],
        image: "/images/details/attire-entourage.webp",
        hidden: false,
      },
      {
        title: "Guests",
        gentlemen: "Button-down shirt with formal trousers",
        ladies: "Long gown or formal dress",
        colors: ["#9CAF88", "#B2C2A6", "#8FA9BE", "#A7BCCF", "#D4A537", "#D98E5A", "#B9A3D0", "#8E4585"],
        note: "Sage green and dusty blue shades, or mustard yellow, muted orange, lavender and plum shades.",
        image: "/images/details/attire-guest.webp",
        hidden: false,
      },
    ] as DressGroup[],
  },

  // Personal letter shown when the link has ?to=<slug> (slug = full name, lowercased, dashes).
  // See /invites for every guest's personal link. The Entourage section is built from the invites
  // (role → group) and shows only Approved people.
  letter: {
    lines: [
      "Yes, you read that right!",
      "As we count down the days to saying “I do,” we keep thinking about the people who have loved us, guided us and cheered us on — the ones we want closest to us when that moment comes.",
      "You are one of them.",
    ],
    // a short paragraph for each kind of role, shown just before the question ({nickname} works here too)
    notes: {
      sponsors: "Our day would not be complete without you walking down the aisle with us.",
      honor: "You have been there through every chapter of our story. There is no one we would rather have standing right beside us when we say “I do.”",
      squad: "You have filled our lives with laughter, support and so many memories. Our day would not be complete without you walking down the aisle with us.",
      little: "We have a very special job for you on our wedding day, and we can’t wait to see you walk down the aisle!",
      special: "You hold a special place in our hearts, and we would be honored to have you play a part in our ceremony.",
    },
    signoff: "With love,",
    // message the dashboard pre-fills when you share someone's link. {nickname} {name} {role} {couple} {link}
    shareMessage:
      "Hi {nickname}! 💌\n\n{couple} have a special question for you. Open your personal invitation here:\n{link}",
  },
  // Roles you add in the dashboard (Personal Invites → Roles), each with its own heading in the Entourage.
  // label = heading on the site, ask = the "Will you be …?" text. e.g. { label: "Candle Sponsors", ask: "our candle sponsor" }
  customRoles: [] as CustomRole[],
  // the line under "The Entourage" heading: the two families' surnames ("" = none)
  entourageFamilies: "Tumbaga & Orlino Families",
  // The approved Entourage. The "Invites" tab of the Google Sheet (lib/content.ts) wins as soon as it has anyone in it;
  // while it is empty, this list is shown. Principal Sponsors: one person per line, Ninong (gentlemen, left) and Ninang (ladies, right); a Ninong followed
  // by a Ninang share a row as a couple, anyone else sits alone on their own side. Order = the printed entourage.
  invites: [
    { name: "Mr. Arnulfo P. Tumbaga", nickname: "", role: "Parent of the Groom", status: "approved" },
    { name: "Mrs. Annie C. Tumbaga", nickname: "", role: "Parent of the Groom", status: "approved" },
    { name: "Dr. Rodolfo E. Orlino (†)", nickname: "", role: "Parent of the Bride", status: "approved" },
    { name: "Dr. Maria Teresa V. Orlino", nickname: "", role: "Parent of the Bride", status: "approved" },
    { name: "Mr. Russel Marzan", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Maricris Marzan", nickname: "", role: "Ninang", status: "approved" },
    { name: "Hon. Francisco Paolo Ortega", nickname: "", role: "Ninong", status: "approved" },
    { name: "Hon. Maria Rosario Eufrosina Nisce", nickname: "", role: "Ninang", status: "approved" },
    { name: "Hon. Eulogio Clarence Martin De Guzman III", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Jeisela Gaerlan", nickname: "", role: "Ninang", status: "approved" },
    { name: "Hon. Hermenegildo Gualberto", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Jan Paulette Velasco", nickname: "", role: "Ninang", status: "approved" },
    { name: "Dr. Mario Bautista", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Vicky Ann Bautista", nickname: "", role: "Ninang", status: "approved" },
    { name: "Dr. Manuel Monis", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Richelle Villar", nickname: "", role: "Ninang", status: "approved" },
    { name: "Dr. Gerry Tolentino", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Maria Anna Tolentino", nickname: "", role: "Ninang", status: "approved" },
    { name: "Dr. Nelson Gundran", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Maricris Tejano", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Noel Orlino", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Elena Orlino", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Mauro Marzan", nickname: "", role: "Ninong", status: "approved" },
    { name: "Dr. Rosemarie Marzan", nickname: "", role: "Ninang", status: "approved" },
    { name: "Arch. Joseph Rapsing", nickname: "", role: "Ninong", status: "approved" },
    { name: "Arch. Clarita Rapsing", nickname: "", role: "Ninang", status: "approved" },
    { name: "Engr. Fernando Verzosa", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Tricia Verzosa", nickname: "", role: "Ninang", status: "approved" },
    { name: "Engr. Feliciano Padua III", nickname: "", role: "Ninong", status: "approved" },
    { name: "Engr. Jane Rodriguez", nickname: "", role: "Ninang", status: "approved" },
    { name: "Engr. Ramil Abando", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Lucilyn Abando", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Ferdinand Verzosa", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Virgina Verzosa", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Jomar Lee", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Irene Lee", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Rodolfo Marquez Jr.", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Lanie Marquez", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Arturo Flores", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Matet Ancheta", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Eric Ostrea", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Elizabeth Ostrea", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Kristoffer Ian Verzosa", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Romina Verzosa", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Edward Jucutan", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Elizabeth Paredes", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Darwin Tumbaga", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Genalyn Tumbaga", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Horacio Carillo", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Mary Ann Carillo", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Cresente Agtarap", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Soledad Agtarap", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Carlos Bien Reyes", nickname: "", role: "Ninong", status: "approved" },
    { name: "Mrs. Angelica Reyes", nickname: "", role: "Ninang", status: "approved" },
    { name: "Mr. Sam Donarc Ramos", nickname: "", role: "Candle Sponsor", status: "approved" },
    { name: "Mrs. Fairy Joy Ramos", nickname: "", role: "Candle Sponsor", status: "approved" },
    { name: "Mr. Jindrei Verzosa", nickname: "", role: "Veil Sponsor", status: "approved" },
    { name: "Mrs. Nicole Verzosa", nickname: "", role: "Veil Sponsor", status: "approved" },
    { name: "Atty. Al Duque", nickname: "", role: "Cord Sponsor", status: "approved" },
    { name: "Dr. Paula Duque", nickname: "", role: "Cord Sponsor", status: "approved" },
    { name: "Mr. Rodrigo Marco V. Orlino", nickname: "", role: "Best Man", status: "approved" },
    { name: "Ms. Arnie C. Tumbaga", nickname: "", role: "Maid of Honor", status: "approved" },
    { name: "Mr. Raphael Matthew Orlino", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mr. Christopher Ryan Verzosa", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mr. Zdref Rendolf Verzosa", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mr. Lawrence Padua", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mr. Zyrll Jerikko Jiniell Verzosa", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mr. Cres Bernard Agtarap", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mr. Zrone Jinrx Jbryl Verzosa", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Mr. Marc Louie Malig", nickname: "", role: "Groomsman", status: "approved" },
    { name: "Alonah Padua", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Ms. Lean Galera", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Ms. Sheila Jaca Ramirez", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Ms. Zyrill Joy Abad", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Arch. Jericca Shan Cala-or", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Dr. Feonna Dale Sagoco", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Ms. Chelsea Rafanan", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Ms. Nga Tu Ta", nickname: "", role: "Bridesmaid", status: "approved" },
    { name: "Kyrie Jasp Rosal", nickname: "", role: "Bible Bearer", status: "approved" },
    { name: "Aidan Louie Padua", nickname: "", role: "Coin Bearer", status: "approved" },
    { name: "Raizen Chant Verzosa", nickname: "", role: "Ring Bearer", status: "approved" },
    { name: "Zara Anna Blaire Verzosa", nickname: "", role: "Flower Girl", status: "approved" },
    { name: "Morrin Johanne Tumbaga", nickname: "", role: "Flower Girl", status: "approved" },
    { name: "Zhalia Reignae Jaze Verzosa", nickname: "", role: "Flower Girl", status: "approved" },
  ] as Invite[],
  // Shown under the Entourage, each person with their part (not personal invites: some also have a role above).
  crew: [] as CrewGroup[],

  invitation:
    "We invite you to join us as we receive the blessing of God on our marriage and share the joy of this beautiful beginning of our life together.",

  rsvp: {
    deadline: "December 20, 2026",
    // "A note on guests"
    message:
      "Our wedding is strictly by invitation, and a plus one is by invitation only. Kindly confirm your attendance through this website on or before December 20, 2026. For questions, please reach out to Mark or Mika.",
    maxGuests: 1,
    // "input": guests type their own name. "search": guests find their name in the guest list below
    // (encoded in the dashboard) and confirm pax, phone number and message. The list never reaches the browser.
    mode: "input" as RsvpMode,
    guestList: [] as GuestEntry[],
    // wishes wall below the RSVP: guests' messages, newest first
    showWishes: true,
    hiddenWishes: [] as string[], // submittedAt of messages hidden from the dashboard
  },

  // Reception seating, set in the dashboard (RSVP Responses). Guests look themselves up at /table
  // (the QR code at the venue door). Keyed by the guest's name, slugified, so a re-sent RSVP keeps its table.
  seating: {
    tables: {} as Record<string, string>,
    note: "Our ushers will be happy to help you find your seat.",
  },

  // "Wedding Reminders" (the reminders section): a row of small photos, then short titled notes. Add, edit and reorder them in the dashboard (Reminders).
  reminders: {
    title: "Wedding Reminders",
    intro: "A few notes to help everyone enjoy our celebration.",
    photos: [
      "/images/portrait/couples%20(6).webp", "/images/portrait/couples%20(4).webp",
      "/images/portrait/couples%20(8).webp", "/images/portrait/couples%20(9).webp",
    ] as string[],
    items: [
      { title: "Unplugged Ceremony", text: "We kindly ask for minimal photography during the ceremony, and please avoid blocking our official photographers. Feel free to take pictures after the vows and share them with #MarkAndMika2027." },
      { title: "Formal or Semi-Formal", text: "Please come in formal or semi-formal attire. Kindly avoid white, pink, khaki, cream and beige, multi-colored prints, denim, T-shirts, shorts and casual footwear." },
      { title: "Arrival", text: "Kindly arrive at St. William the Hermit Cathedral by 1:00 PM. The wedding ceremony begins at 1:30 PM." },
      { title: "Reception", text: "After the ceremony, join us at Solara Resort and Events Place at 4:00 PM for dinner, laughter and dancing." },
      { title: "Seating", text: "All guests will have assigned seats. Kindly follow your assigned seat — our ushers will be happy to help you." },
      { title: "Plus One", text: "Our wedding is strictly by invitation. A plus one is by invitation only." },
      { title: "Parking", text: "Parking is available at both the cathedral and the reception venue." },
      { title: "RSVP", text: "Kindly confirm your attendance through our website on or before December 20, 2026." },
    ] as { title: string; text: string }[],
  },

  thanks: {
    title: ["Thank You,", "from the bottom of our hearts."],
    body:
      "Thank you for being part of our special day and for celebrating this beautiful milestone with us. Your presence and love mean so much to us and are truly the greatest gifts we could ask for.",
  },

  gifts: {
    intro:
      "Your presence at our wedding is already the greatest gift we could ask for. However, should you wish to give us something more, a monetary gift would be greatly appreciated as we begin this new chapter of our lives together.\n\nThank you for being part of our love story. Your love and generosity mean so much to us.",
    // accountNumber may be masked ("****7060"): it is then shown as is, without a "Copy number" button
    accounts: [] as { bank: string; accountName: string; accountNumber: string; qr: string }[], // the section hides itself until an account is added
  },

  // Wedding playlist: a few favourite songs (YouTube links). Playing one pauses the background song; pausing or
  // stopping the playlist lets the background song carry on. The section hides itself until a valid link is added.
  playlist: {
    intro: "A few of the songs that carried us here. Press play — the background music will wait for you.",
    songs: [] as { title: string; artist: string; url: string }[],
  },

  // Snap & Share: page QR, share buttons and guest photo uploads (saved privately to a "Guest Photos" Drive folder).
  // albumUrl (optional): a shared album link (Google Photos / Drive) shown as "Open the shared album".
  // Snap & Share section. Each part can be switched off in the dashboard (Photos & Video → Snap & Share).
  snap: {
    eyebrow: "Snap & Share",
    title: "Capture the Moments",
    intro: "Scan to open our invitation, share it with family and friends, and send us the photos you take on our day.",
    albumUrl: "",
    scan: true, // QR code + "Save QR"
    share: true, // share buttons, copy link, hashtag
    uploads: true, // guests send their photos
  },

  // "Shared Moments": photos guests sent from Snap & Share, shown on the site (dashboard → Snap & Share).
  // The section appears on its own as soon as there is a guest photo to show (and stays away while there is none).
  moments: {
    enabled: true, // false = never on the site
    approval: false, // true = only photos marked "Show" appear; false = every upload appears unless marked "Hide"
    eyebrow: "From our guests",
    title: "Shared Moments",
    intro: "Our day through your eyes — thank you for every photo you sent us.",
    count: "{n} photos shared", // the little badge under the intro ({n} = number of photos; empty = hidden)
    byLabel: "Shared by", // above the guest's name on each print (empty = just the name)
    cta: "Share your photos", // button under the wall, to Snap & Share's upload (empty = no button)
  },

  // Page layout: order of the sections between the hero and the footer, and which are switched off.
  layout: {
    order: [...DEFAULT_ORDER] as string[],
    hidden: ["stay", "explore"] as string[], // Where to Stay / Explore: no hotels or places listed for this wedding
    // sections left out on personal invite links (?to=…). RSVP by default: their Yes/No on the letter is their reply.
    inviteHidden: ["rsvp"] as string[],
  },

  // Fonts & colours (dashboard → Fonts & Colors). Empty = the original design. See lib/theme.ts.
  theme: {
    fonts: { display: "", body: "", script: "" } as Partial<Record<FontRole, string>>,
    customFonts: [] as CustomFont[],
    colors: {} as Record<string, string>,
    sizes: {} as Sizes, // text sizes per part of the site, in % (Fonts & Colors → Text sizes)
  },

  // Opening screen (the envelope). Dashboard → Opening. Names, date, time and venue come from the other tabs.
  opening: {
    eyebrow: "Together with their families",
    hint: "Tap the seal to open",
    invited: "You are invited",
    to: "to the wedding of",
    showTime: true,
    showVenue: true,
    // lower part of the card (seen while it is drawn out, and when it pops up on "View Invitation")
    cardNote: "Reception to follow at", // the church is named above it on the card; the resort below
    showReception: true,
    cardClosing: "We can't wait to celebrate with you",
    showHashtag: true,
    button: "View Invitation",
    countdown: true,
    countText: "to go", // "48 days to go"
    todayText: "Today is the day",
    // handwritten captions on the 12 collage prints (only the polaroids — 1, 3, 5, 7, 8, 10, 12 — show one)
    captions: ["first chapter", "", "you & me", "", "forever", "", "us, always", "", "", "♡", "", "01 · 08 · 27"] as string[],
    bouquet: "/decoration/envelope-deco.webp", // transparent image over an envelope corner; "" = none (see BOUQUETS in lib/opening.ts)
    bouquetSide: "left" as "left" | "right",
    seal: "/monogram/seal.webp", // wax seal picture (cracks in two on opening); "" = the drawn seal in the envelope colours
    dust: true, // floating golden specks
    colors: {} as Record<string, string>, // envelope / liner / seal colours, see lib/opening.ts ({} = original)
  },

  // Every photo on the site. Local defaults live in /public/images; dashboard uploads become /api/photo/<driveId>.
  // m = portrait crop for phones, d = landscape crop for desktop (either may be missing).
  photos: {
    slots: {
      hero: { m: "/images/hero-m.webp", d: "/images/hero-d.webp" },
      savedate: { m: "/images/savedate-m.webp", d: "/images/savedate-d.webp" },
      ceremony: { d: "/images/ceremony-d.webp" },
      reception: { d: "/images/reception-d.webp" },
      stay: { m: "/images/portrait/couples%20(3).webp", d: "/images/landscape/couples%20(3).webp" },
      dresscode: { m: "/images/portrait/couples%20(3)-alt.webp", d: "/images/portrait/couples%20(3)-alt.webp" },
      entourage: { m: "/images/entourage-m.webp", d: "/images/entourage-d.webp" },
      rsvp: { m: "/images/rsvp-m.webp", d: "/images/rsvp-d.webp" },
      thanks: { m: "/images/thanks-m.webp", d: "/images/thanks-d.webp" },
      card: { d: "/images/landscape/couples%20(10).webp" },
      // photos fanned out of the envelope, either side of the card (opening screen)
      envLeft: { m: "/images/portrait/couples%20(3)-alt.webp" },
      envRight: { m: "/images/portrait/couples%20(4).webp" },
      envCenter: { m: "/images/portrait/couples%20(3).webp" },
    } as Record<PhotoSlotKey, PhotoSlot>,
    // Save the Date top photo on phones: crossfades through these portrait photos (empty = use the slot above)
    savedateSlides: [
      "/images/portrait/couples%20(1).webp",
      "/images/portrait/couples%20(5).webp",
      "/images/portrait/couples%20(7).webp",
    ] as string[],
    gallery: [
      "/images/g1-m.webp", "/images/g2-d.webp", "/images/g3-m.webp", "/images/g4-d.webp",
      "/images/g5-m.webp", "/images/g6-d.webp", "/images/g7-m.webp", "/images/g8-d.webp",
      "/images/g9-m.webp", "/images/g10-d.webp", "/images/g11-m.webp", "/images/g12-d.webp",
    ] as string[],
    // hero background slideshow (crossfades in a loop); phone = portrait, computer = landscape.
    // Photos used in Save the Date are skipped automatically (components/Hero.tsx).
    heroSlides: [
      { m: "/images/hero-m.webp", d: "/images/hero-d.webp" },
      { m: "/images/g1-m.webp", d: "/images/g2-d.webp" },
      { m: "/images/g3-m.webp", d: "/images/g4-d.webp" },
      { m: "/images/portrait/couples%20(4).webp", d: "/images/g6-d.webp" },
      { m: "/images/g7-m.webp", d: "/images/g8-d.webp" },
    ] as { m?: string; d?: string }[],
    // opening-screen collage: exactly 12 prints (positions are fixed in CSS .c1 … .c12)
    collage: Array.from({ length: 12 }, (_, i) => `/images/c${i + 1}.webp`) as string[],
  },
};

export type PhotoSlot = { m?: string; d?: string };
/** A recommended place to stay (Where to Stay section). credit/creditUrl: photo attribution, shown on the card. */
export type Hotel = { name: string; address: string; mapUrl: string; note?: string; images: string[]; credit?: string; creditUrl?: string; hidden?: boolean };
/** A place worth visiting near the venues (Explore section). credit/creditUrl: photo attribution, shown on the card. */
export type Spot = { name: string; kind?: string; distance?: string; address?: string; note?: string; images: string[]; mapUrl?: string; credit?: string; creditUrl?: string; hidden?: boolean };
/** One dropdown in the Dress Code section (Principal Sponsors, Guests, …). */
export type DressGroup = { title: string; gentlemen: string; ladies: string; colors: string[]; note?: string; image?: string; hidden?: boolean };
export type StoryChapter = { when: string; title: string; text: string; image: string; side?: "auto" | "left" | "right" };
/** Which side a chapter's photo sits on: alternating, unless the chapter sets it. */
export const photoSide = (c: StoryChapter, i: number): "left" | "right" =>
  c.side === "left" || c.side === "right" ? c.side : i % 2 ? "right" : "left";
export type RsvpMode = "input" | "search";
/** A name the couple encoded for the RSVP search, with the number of seats reserved for them. */
export type GuestEntry = { name: string; pax: number };
/** A search result. Entourage members also carry their personal invite slug, role and whether they accepted it. */
export type GuestMatch = GuestEntry & { entourage?: { link: string; role: string; accepted: boolean } };
export type InviteStatus = "pending" | "approved" | "declined";
export type CustomRole = { label: string; ask: string };
/** People listed under the Entourage with their part (singers, musicians, coordinators). */
export type CrewGroup = { title: string; people: { name: string; part?: string }[] };
export type Invite = { name: string; nickname: string; role: string; status?: InviteStatus; respondedAt?: string };
export const photoSlotInfo = {
  hero: "Hero (top of the page)",
  savedate: "Save the Date background",
  ceremony: "Ceremony venue",
  reception: "Reception venue",
  stay: "Where to Stay banner",
  dresscode: "Dress Code banner",
  entourage: "Entourage banner",
  rsvp: "RSVP background",
  thanks: "Thank You background",
  card: "Invitation card (inside the envelope)",
  envLeft: "Envelope photo — left of the card",
  envRight: "Envelope photo — right of the card",
  envCenter: "Envelope photo — center, in front",
} as const;
export type PhotoSlotKey = keyof typeof photoSlotInfo;

export type Wedding = typeof defaultWedding;

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** How a personal invitation greets its guest: the complete name, unless a nickname of their own was typed in.
 *  (The dashboard pre-fills the nickname with the first word of the name, often just "Mr." or "Dr.".) */
export function greetingName(i: Pick<Invite, "name" | "nickname">) {
  const name = i.name.trim().replace(/\s+/g, " "), nick = i.nickname.trim();
  return nick && slugify(nick) !== slugify(name.split(" ")[0]) ? nick : name || nick;
}

export function findInvite(w: Wedding, slug: string | null) {
  if (!slug) return undefined;
  return w.invites.find((i) => slugify(i.name) === slugify(slug));
}

/** Content for the browser: the RSVP guest list stays on the server (guests search it through /api/rsvp). */
export const forClient = <T extends Wedding>(w: T): T => ({ ...w, rsvp: { ...w.rsvp, guestList: [] } });

// Saved content wins; objects merge key by key so fields added later still get their defaults.
export function mergeContent<T>(base: T, saved: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(saved) ? saved : base) as T;
  if (base && typeof base === "object") {
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
      out[k] = k in out ? mergeContent(out[k], v) : v;
    }
    return out as T;
  }
  return (saved === undefined || saved === null ? base : saved) as T;
}
