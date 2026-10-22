import { Mail } from "lucide-react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Band, SheetLabel } from "@/components/drafting";
import { MIN_AREA_PAGE, MIN_CATEGORY_PAGE, PRIOR_RATING, PRIOR_REVIEWS } from "@/lib/data";
import { CONTACT_EMAIL, pageMeta, SITE_NAME } from "@/lib/site";
import { cn, signalButton } from "@/lib/utils";

export const metadata = pageMeta({
  title: "The method: how we survey, rank and moderate",
  description: `What ${SITE_NAME} is for, the exact formula behind every ranked list, the rules each review is checked against, and how to reach us.`,
  path: "/about",
});

const rules = [
  ["First-hand only", "Review places you have used yourself, and describe what happened to you."],
  ["On topic", "The service, the price, the people. Leave out unrelated disputes."],
  ["Civil, even when it went wrong", "No threats, insults, harassment or hate."],
  ["Private details stay private", "No phone numbers, home addresses or full names of staff or other customers."],
  ["No self-reviews", "Owners and staff can't review their own business, or a competitor."],
  ["Nothing in exchange", "No reviews for discounts, gifts or money, and businesses mustn't offer them."],
];

// Same formula as businesses.score in the database.
const score = (rating: number, count: number) => (PRIOR_RATING * PRIOR_REVIEWS + rating * count) / (PRIOR_REVIEWS + count);

const clause = "scroll-mt-28 flex items-baseline gap-4 border-b-2 border-ink pb-2 text-3xl";
const num = "font-mono text-sm font-medium text-signal-text";

export default function AboutPage() {
  const examples = [
    { label: "A", rating: 4.7, count: 300, text: "4.7 stars from 300 reviews" },
    { label: "B", rating: 5, count: 2, text: "5.0 stars from 2 reviews" },
  ].map((e) => ({ ...e, score: score(e.rating, e.count) }));

  return (
    <>
      <Band dark className="pt-8 pb-14">
        <Breadcrumbs dark items={[{ name: "About", href: "/about" }]} />
        <SheetLabel dark className="mt-8">
          Specification · {SITE_NAME}
        </SheetLabel>
        <h1 className="mt-3 max-w-3xl text-4xl text-balance sm:text-6xl">The method, written down in full</h1>
        <p className="mt-5 max-w-2xl text-lg text-white/85">
          {SITE_NAME} is a survey of local businesses: who they are, where they are, when they open and how customers rate them. No
          advertising, no sponsored positions, no paid plans. This page sets out exactly how it works.
        </p>
      </Band>

      <div className="mx-auto max-w-3xl space-y-16 px-4 pt-14 pb-20 leading-relaxed">
        <section aria-labelledby="purpose" className="space-y-4">
          <h2 id="purpose" className={clause}>
            <span className={num}>1.0</span> Purpose
          </h2>
          <p>
            Finding a good local business should take a minute, not an afternoon of tabs. So we organise each city into categories and
            neighbourhoods, publish ranked lists, and put the phone number, website, hours and directions on every page. You contact the
            business directly; we never stand in between.
          </p>
        </section>

        <section aria-labelledby="rankings" className="space-y-4">
          <h2 id="rankings" className={clause}>
            <span className={num}>2.0</span> How we rank
          </h2>
          <p>
            A plain star average rewards businesses with hardly any reviews: two 5-star ratings would beat hundreds of 4.7s. So every
            business starts as though it already had {PRIOR_REVIEWS} ratings of {PRIOR_RATING} stars, and its real reviews move it from
            there. The more people who rate it, the more their verdict counts.
          </p>
          <p className="border border-ink/30 bg-tint px-5 py-4 text-center font-mono text-sm sm:text-base">
            score = ({PRIOR_RATING} × {PRIOR_REVIEWS} + rating × reviews) ÷ ({PRIOR_REVIEWS} + reviews)
          </p>
          <figure className="border border-ink/30 p-4 sm:p-6">
            <ScaleDiagram examples={examples} />
            <figcaption className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              {examples.map((e) => (
                <p key={e.label} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blueprint font-mono text-xs text-white">{e.label}</span>
                  <span>
                    {e.text} scores <strong className="font-mono">{e.score.toFixed(2)}</strong>
                  </span>
                </p>
              ))}
            </figcaption>
          </figure>
          <p>
            A business with no reviews yet sits at the {PRIOR_RATING}-star starting point. Ties go to the one with more reviews. Money
            never enters the calculation.
          </p>
          <p>
            A city list is published once that category has at least {MIN_CATEGORY_PAGE} businesses in the city, and a neighbourhood
            list once it has {MIN_AREA_PAGE}.
          </p>
        </section>

        <section aria-labelledby="guidelines" className="space-y-4">
          <h2 id="guidelines" className={clause}>
            <span className={num}>3.0</span> Review rules
          </h2>
          <p>Every review is checked against these six rules before it is published.</p>
          <ol className="divide-y divide-ink/15 border border-ink/30">
            {rules.map(([title, text], i) => (
              <li key={title} className="flex gap-4 px-5 py-4">
                <span className={cn(num, "pt-0.5")}>3.{i + 1}</span>
                <span>
                  <span className="font-bold">{title}</span>
                  <span className="block text-sm text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p>We remove reviews that break these rules. We don&apos;t remove reviews for being unhappy, and nobody can pay to have one taken down.</p>
        </section>

        <section aria-labelledby="contact" className="bg-grid space-y-4 p-6 text-white sm:p-8">
          <h2 id="contact" className="flex scroll-mt-28 items-baseline gap-4 border-b border-cyan/40 pb-2 text-3xl">
            <span className="font-mono text-sm font-medium text-cyan">4.0</span> Contact
          </h2>
          <a href={`mailto:${CONTACT_EMAIL}`} className={signalButton}>
            <Mail className="size-4" /> {CONTACT_EMAIL}
          </a>
          <ul className="space-y-1 text-white/85">
            <li>
              Own a business?{" "}
              <Link href="/for-businesses" className="font-semibold text-cyan underline underline-offset-4 hover:text-white">
                Claim your free page
              </Link>
            </li>
            <li>Found an error? Use &ldquo;Fix this listing&rdquo; on the business page.</li>
            <li>
              Know a business we&apos;re missing?{" "}
              <Link href="/add-a-business" className="font-semibold text-cyan underline underline-offset-4 hover:text-white">
                Add it
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}

// A 1-to-5 star scale with the starting point and both worked examples plotted on it.
function ScaleDiagram({ examples }: { examples: { label: string; score: number; rating: number }[] }) {
  const x = (v: number) => 30 + ((v - 1) / 4) * 540;
  return (
    <svg viewBox="0 0 600 150" role="img" aria-label={`Scale from 1 to 5 stars: the starting point at ${PRIOR_RATING}, and where examples A and B end up`} className="w-full text-ink">
      <path d={`M${x(1)} 90H${x(5)}`} stroke="currentColor" strokeWidth="1.5" />
      {Array.from({ length: 41 }, (_, i) => 1 + i / 10).map((v, i) => (
        <path key={i} d={`M${x(v)} 90v${i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 4}`} stroke="currentColor" strokeWidth={i % 10 === 0 ? 1.5 : 0.75} />
      ))}
      {[1, 2, 3, 4, 5].map((v) => (
        <text key={v} x={x(v)} y="122" textAnchor="middle" fontSize="13" fill="currentColor" className="font-mono">
          {v}★
        </text>
      ))}
      <path d={`M${x(PRIOR_RATING)} 90V60`} stroke="var(--muted-foreground)" strokeDasharray="3 3" />
      <text x={x(PRIOR_RATING)} y="52" textAnchor="middle" fontSize="11" fill="var(--muted-foreground)" className="font-mono">
        START {PRIOR_RATING}
      </text>
      {examples.map((e, i) => (
        <g key={e.label}>
          <path d={`M${x(e.rating)} ${i ? 30 : 20}H${x(e.score)}`} stroke="var(--signal-text)" strokeDasharray="4 3" />
          <circle cx={x(e.rating)} cy={i ? 30 : 20} r="3" fill="none" stroke="var(--signal-text)" />
          <path d={`M${x(e.score)} ${i ? 30 : 20}V84`} stroke="var(--blueprint)" />
          <circle cx={x(e.score)} cy="90" r="9" fill="var(--blueprint)" />
          <text x={x(e.score)} y="94" textAnchor="middle" fontSize="11" fill="#fff" className="font-mono">
            {e.label}
          </text>
        </g>
      ))}
      <text x={x(1)} y="146" fontSize="10" fill="var(--muted-foreground)" className="font-mono">
        ○ RAW AVERAGE ⟶ ● RANKING SCORE
      </text>
    </svg>
  );
}
