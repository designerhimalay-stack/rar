/* ------------------------------------------------------------------------------------------------
 * The journal: short articles shown on the home page (BlogSection), at /blog and at /blog/[slug].
 *
 * Each body is plain text: paragraphs are separated by a blank line and a line starting "## " is a
 * subheading. `parseBody` turns it into blocks for the article page. To add a post, add an entry
 * here; nothing else needs to change.
 * ---------------------------------------------------------------------------------------------- */

export interface BlogPost {
  slug: string;
  title: string;
  /** One or two sentences for the cards and the search snippet. */
  excerpt: string;
  /** Shown on the card above the title. */
  topic: string;
  /** "YYYY-MM-DD", the day it went live. */
  date: string;
  author: string;
  cover: { src: string; alt: string };
  body: string;
}

export type BlogBlock = { type: "h2"; text: string } | { type: "p"; text: string };

export const BLOG_SECTION = {
  eyebrow: "Journal",
  heading: "Things we tell our clients.",
  subtitle: "Short, practical notes from viewings, launches and lease signings. Written by the people who do them.",
  viewAll: "All articles",
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "go-back-at-five-oclock",
    title: "Go back at five o'clock",
    excerpt:
      "Most flats look their best at ten in the morning. What we check on every viewing that the listing never mentions, and why we nearly always suggest a second visit.",
    topic: "Viewings",
    date: "2026-10-08",
    author: "R A R sales team",
    cover: { src: "/images/hero-side-living.jpg", alt: "A living room with afternoon light across the floor" },
    body: `
A couple came to us last spring with a shortlist of three apartments in JLT. They had seen all three on a Saturday morning and had more or less decided on the second one. It was bright, the kitchen had been redone, and the view went straight across the lake.

We asked them to go back on a weekday at around five. They were not thrilled about it. Nobody likes a second viewing when they think they have already found the place.

At five the living room was a different room. It faces west, and in May the sun comes in low and flat across the floor for the last two hours of the day. The blinds the landlord had fitted were decorative more than anything. The AC was running flat out and the room still felt warm. They took the third flat instead, which faces north and is, in their words, "boring in the morning and lovely in the evening". They are still there.

That is the most useful thing we tell anyone who is looking: see the place at the time of day you will actually be in it. Everything else below comes second.

## Ask who pays for the cooling

In a lot of Dubai buildings the air conditioning comes from a district cooling company rather than being part of your DEWA bill. Some buildings include it in the service charge, some bill it separately, and the separate bills can be a real number in summer. It is not a reason to walk away from a flat, but it should be in your budget before you sign, not something you find out in August. Ask the agent which it is. If they don't know, ask them to find out. That goes for us too.

## Run the taps, flush, open everything

It sounds petty. It isn't. Turn on the shower in the main bathroom and the kitchen tap at the same time and see what happens to the pressure. Open the wardrobes and the kitchen cupboards, and look under the sink for old water marks. Switch on every AC unit, not just the one in the living room, and give it a few minutes. Listen for rattles. Look at the grilles: black dust around them usually means the ducts haven't been cleaned in a while, which is fixable, but worth knowing about.

## Stand on the balcony and listen

Sheikh Zayed Road is a wonderful thing to drive on and a less wonderful thing to sleep next to. The same goes for a building beside a construction site, which in some communities is most buildings. Then close the balcony door and listen again. Good glazing makes a huge difference, and you can only judge it from inside.

## Check the parking, in person

"Comes with parking" can mean a bay right by the lift or a spot three levels down at the far end of the basement. If you have two cars, ask whether a second bay is available and what it costs. Then go and look at the bay itself. We have had clients find out at handover that the space they were given was too tight for their car.

## Look at the building, not just the flat

The flat is yours. The lobby, the lifts, the gym and the pool are shared with everyone else, and they tell you how well the building is run. A queue for the lifts at eight in the morning, a pool that is green at the edges, a gym with half the machines out of order: none of it shows up in the listing photos. If you are buying, ask for the service charge per square foot and how it has moved over the last few years. A building that keeps its charges steady and still looks after the place is usually well managed.

## And then go back

We know it takes more time. We would rather you spend one extra evening on a second viewing than a year wishing you had. If you'd like one of us to come along, we will. Five o'clock works for us.
`,
  },
  {
    slug: "off-plan-honestly",
    title: "Off-plan, honestly",
    excerpt:
      "Payment plans look very good on a brochure. What we talk through with clients before they reserve a unit in a building that doesn't exist yet.",
    topic: "Buying",
    date: "2026-10-08",
    author: "R A R off-plan desk",
    cover: { src: "/images/hero-dubai-balcony.jpg", alt: "Towers seen from a high balcony" },
    body: `
Off-plan launches in Dubai are quite something. There is usually a model of the tower under glass, a video with a lot of drone footage, good coffee, and a payment plan on a big screen that makes it look as if you are buying a flat for the price of a deposit.

We sell off-plan, and a good number of our clients have done well out of it. We have also sat with people who reserved at a launch in a hurry and spent the next three years worrying about it. So this is the conversation we try to have before anyone signs a reservation form.

## The price on the screen is not the whole price

When you buy, the Dubai Land Department charges a registration fee of 4% of the price, plus admin fees. On off-plan it is usually due early, often when you sign the sales agreement, and it comes on top of your first instalment. Some developers run offers where they cover part or all of it. That is worth having, but read what the offer actually says. A "DLD waiver" sometimes comes with conditions about how quickly you pay.

Then there is everything at handover: the first year of service charges, utility connections, and furniture if you plan to let it out. None of it is huge on its own. Together it adds up, and it all arrives in the same month.

## Handover dates move

Not always, and not always by much. But a building with "Q4 2027" on the brochure might be handed over in the middle of 2028, and you should be comfortable with that before you buy. If you need the flat ready by a particular date, because your lease ends or the children start a new school, off-plan is probably not the way to do it.

What protects you is that your payments go into an escrow account registered to that project, and the money is released to the developer as construction moves forward. You can check a project's registration and its progress through the Land Department yourself. We do it for every project we show, and we are happy to show you how.

## Selling before handover is not always possible

Plenty of people buy off-plan planning to sell before completion. It can work. But most developers won't let you pass your unit to a new buyer until you have paid a certain share of the price, often somewhere around a third, and some charge a fee for the transfer. If the whole plan depends on selling early, find out the exact rule for that project before you reserve, not after.

## Go and see what the developer has already built

This is the step people skip because it is the least exciting. Visit a building the same developer finished three or four years ago. Walk through the lobby, look at the lifts, and if you can, ask a resident how the snagging went and how long it took to get things fixed. A good brochure costs very little to make. A building still in good shape five years on tells you far more.

## So, should you buy off-plan?

Sometimes, yes. If you can cover the instalments without strain, you are not in a hurry to move in or to sell, and you have walked through the developer's older buildings, it can be a sensible way to buy. If any of those three feel shaky, you are usually better off buying something that is already standing.

We get paid when you buy either way. We would still rather you buy the right thing a bit later than the wrong thing this weekend.
`,
  },
  {
    slug: "first-lease-in-dubai",
    title: "Your first lease in Dubai, without the surprises",
    excerpt:
      "Cheques, Ejari, deposits and the 90-day rule. The things new arrivals ask us about most, in the order they tend to run into them.",
    topic: "Renting",
    date: "2026-10-08",
    author: "R A R leasing team",
    cover: { src: "/images/project-home-window-mug.jpg", alt: "A woman with a warm drink on the couch beside a window" },
    body: `
Most people who move to Dubai rent first, and most of them have never rented here before. The process isn't complicated, but it works differently from London or Mumbai or Toronto, and the differences tend to show up at the worst moment, usually while you are standing in an empty flat waiting for the water to come on.

These are the questions we get asked most in someone's first week, roughly in the order they come up.

## Why does the landlord want cheques?

Rent here is usually paid for the whole year up front, split into a number of post-dated cheques. One cheque tends to get you the best rent. Four is common. Some landlords will take six or twelve, usually for a little more. If you have only just arrived and don't have a UAE bank account yet, this is your first hurdle: you need a chequebook, and a bank can take a couple of weeks to issue one. Open the account before you start viewing seriously.

It is all negotiable, by the way. A landlord who asks for one cheque may well accept two if the rest of your offer is good. Ask.

## What do I pay on top of the rent?

A security deposit, normally 5% of the annual rent for an unfurnished place and 10% for furnished, which comes back to you at the end if the flat is left as you found it. An agency fee, typically 5% of the rent. A small fee to register the contract. Then DEWA: you open an account in your own name and pay a refundable deposit, and each monthly bill carries a housing fee worked out from your rent. Plus cooling, if the building bills it separately. Write all of these down before comparing two flats on rent alone.

## What is Ejari?

It is the official registration of your tenancy contract. You need it to connect DEWA, to sponsor family visas, and for a surprising number of other things. The agent or landlord usually does it once the contract is signed and the cheques are handed over, and it takes a day or so. Make sure it actually gets done, and ask for the certificate.

## Can my rent go up next year?

Only within limits. The landlord has to tell you about any change to the terms at least 90 days before the contract ends, and any increase is capped according to how your rent compares with the official rental index for similar homes in the area. If you are already paying at or above the index, there shouldn't be an increase at all. You can check this yourself with the Land Department's rental calculator. It is worth doing every year, a few months before renewal.

## Can the landlord ask me to leave?

Not on a whim. If the landlord wants the property back to live in or to sell, they have to give you twelve months' notice, sent through a notary or by registered post. A friendly WhatsApp saying they'd like the flat back is not notice. If it happens, talk to someone before you agree to anything.

## A few things nobody mentions

Take photos and a video of every room on the day you move in. Note every scratch. You won't remember in a year, and nor will the landlord, but the photos will.

Find out who fixes what. Some landlords handle all maintenance, some only the big repairs, some hand it to a management company. The contract should say. If it doesn't, add a line.

And check the building's rules before you book the van. Many buildings need a move-in permit from the management office, and some only allow moves on certain days or at certain hours.

If you are about to start looking, we're happy to talk any of this through on the phone, whether or not you end up renting through us.
`,
  },
];

export const findPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug) ?? null;

/** Newest first. */
export const sortedPosts = () => [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));

export function parseBody(body: string): BlogBlock[] {
  return body
    .trim()
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => (chunk.startsWith("## ") ? { type: "h2", text: chunk.slice(3).trim() } : { type: "p", text: chunk.replace(/\s*\n\s*/g, " ") }));
}

/** Reading time at about 220 words a minute, never less than one. */
export function readingMinutes(post: Pick<BlogPost, "body">): number {
  const words = post.body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

/** "8 October 2026". Formatted by hand so server and browser always agree. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function dateLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
