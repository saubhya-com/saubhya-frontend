// The self-serve order form on each kurti page (components/OrderForm.tsx). Everything a team member may want to change
// lives here: sizes, set options, the valley check and the customer-facing wording.
//
// Where the order goes: NEXT_PUBLIC_ORDER_ENDPOINT = the Google Apps Script web app URL (apps-script/web-orders.gs),
// read at `next build` time. Empty = no endpoint: the form opens WhatsApp with the whole order written instead.

export const ORDER_ENDPOINT = process.env.NEXT_PUBLIC_ORDER_ENDPOINT ?? "";

// Sizes go by bust, "usually 38 to 46" (data/site.ts FAQ and the DM rules: "Sizes run 38–46"). Which sizes are left for
// a given kurti is not known from any data in this repo, so every kurti offers all five unless kurtis.json gives it its
// own list, e.g. "sizes": ["38", "40", "42"]. A kurti with "sizes": [] shows only "not sure" (bust size instead).
export const SIZES = ["38", "40", "42", "44", "46"];
export const NOT_SURE = "not-sure";

export const SETS = [
  { value: "set", label: "Kurti + Plazo", sheet: "+ plazo" },
  { value: "pants", label: "Kurti + Pants", sheet: "+ pants" },
  { value: "kurti", label: "Kurti only", sheet: "(kurti only)" },
] as const;

// Orders are taken for the Kathmandu Valley only (Rohan, 2026-10-16: "only take orders for ktm valley"): Kathmandu,
// Lalitpur and Bhaktapur districts inside the valley. Banepa, Dhulikhel and anything further out are outside.
export const DISTRICTS = ["Kathmandu", "Lalitpur", "Bhaktapur"];
export const OUTSIDE = "outside";

// Places typed in the area box that are outside the valley even when a valley district was picked. Lower case, matched
// as whole words. Not exhaustive: anything unsure still goes to the team, who check the location as they do for DMs.
// Mahankal and Konjyosom are the parts of Lalitpur district south of the valley rim. Nagarkot is left out on purpose
// (split between Bhaktapur and Kavre): ask Rohan.
export const OUTSIDE_PLACES = [
  "banepa", "dhulikhel", "panauti", "panchkhal", "nala", "kavre", "kavrepalanchok", "mahankal", "konjyosom",
  "nuwakot", "bidur", "trishuli", "dhading", "sindhupalchok", "makwanpur", "hetauda", "chitwan", "bharatpur",
  "narayangarh", "pokhara", "butwal", "bhairahawa", "biratnagar", "birgunj", "dharan", "itahari", "janakpur",
  "nepalgunj", "dhangadhi", "damak", "birtamod",
];

export const outsideValley = (district: string, area: string) => {
  if (district === OUTSIDE) return true;
  const words = area.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/);
  return OUTSIDE_PLACES.some(p => words.includes(p));
};

// Nepali mobile numbers: 10 digits starting 98 or 97. +977 / 977 / spaces / dashes are stripped first.
export const normalisePhone = (raw: string) => {
  let d = raw.replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("977")) d = d.slice(3);
  return d;
};
export const validPhone = (raw: string) => /^9[78]\d{8}$/.test(normalisePhone(raw));

// REVIEW (Rohan): every customer-facing line of the form. Short Romanized Nepali + English like the rest of the site.
// No prices, no delivery time, no delivery charge (claims.md "Leave to Rohan").
export const COPY = {
  heading: "Order this kurti",
  lede: "Size ra details halnus, order hamro team samma pugcha. Team le WhatsApp ma total ra payment details pathaucha.",
  valleyNote: "Website bata order Kathmandu Valley bhitra matra (Kathmandu, Lalitpur, Bhaktapur).",
  size: "Size",
  notSure: "Thaha chaina",
  bust: "Bust (inch)",
  bustHint: "Bust napera halnus, team le size milaidincha.",
  set: "Kurti or set?",
  name: "Name",
  phone: "Mobile number",
  phoneHint: "98 / 97 bata suru hune 10-digit number",
  district: "District",
  outsideOption: "Valley bahira",
  area: "Area / tole, landmark",
  areaPlaceholder: "e.g. Kirtipur 5, near the school",
  note: "Note",
  optional: "optional",
  notePlaceholder: "Kei kura bhannu cha bhane",
  submit: "Place order",
  submitWa: "Send order on WhatsApp",
  sending: "Pathaudai...",
  payNote: "Ahile payment chaidaina. Team le confirm garepachi payment details pathaucha.",
  waNote: "WhatsApp opens with your order ready. You just tap send.",
  // REVIEW (Rohan): placeholder wording for outside-valley customers; the DM rule says this reply waits for your words
  outsideTitle: "Maaf garnus, ahile valley bahira order lina sakdainau.",
  outsideText: "Website bata Kathmandu Valley bhitra matra order huncha. WhatsApp ma message garnus, hamro team le kura garcha.",
  outsideCta: "Message us on WhatsApp",
  doneTitle: "Order aayo, dhanyabad!",
  doneText: (phone: string) => `Hamro team le ${phone} ma sampark garera size, total ra payment confirm garcha.`,
  errorTitle: "Order pathauna sakiyena.",
  errorText: "Internet check garnus ani feri try garnus, nabhaye WhatsApp ma pathaunus.",
  errors: {
    size: "Size chunnus, nabhaye \"Thaha chaina\" ma bust halnus.",
    bust: "Bust inch ma halnus (e.g. 36).",
    set: "Kurti only ki set, chunnus.",
    name: "Name halnus.",
    phone: "98 / 97 bata suru hune 10-digit mobile number halnus.",
    district: "District chunnus.",
    area: "Area / tole halnus.",
  },
};
