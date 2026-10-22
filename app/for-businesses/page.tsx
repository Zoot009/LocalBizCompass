import { ArrowRight, Ban, Globe, MessageCircleReply, PencilLine, Scale, Search, Tag } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Measured, SampleSheet, Section } from "@/components/cards";
import { Band, pad, SheetLabel } from "@/components/drafting";
import { Faq } from "@/components/faq";
import { pageMeta, SITE_NAME } from "@/lib/site";
import { cn, signalButton } from "@/lib/utils";

export const metadata = pageMeta({
  title: "For business owners: claim your free page",
  description: `Claim or add your business on ${SITE_NAME} at no cost. Correct your details, reply to reviews and link your website. No paid plans, no paid positions.`,
  path: "/for-businesses",
});

const perks = [
  { icon: Tag, title: "No cost, no tiers", text: "There is no premium plan to upsell. Every business gets the same page." },
  { icon: Scale, title: "A level playing field", text: "Positions come from ratings and review counts only. Nobody can buy a higher spot." },
  { icon: Globe, title: "Your website, linked", text: "Your page links straight to your own site with a normal, followed link." },
  { icon: PencilLine, title: "Details you control", text: "Correct your phone number, opening hours or address whenever they change." },
  { icon: MessageCircleReply, title: "A public reply", text: "Thank customers for kind words and answer complaints where people read them." },
  { icon: Ban, title: "No competitor ads", text: "We sell no advertising, so no rival's offer appears on your page." },
];

const steps = ["Find your business with the search above", "We confirm you can manage it", "Keep the details right and reply to reviews"];

const faqs = [
  { q: "Does it cost anything?", a: `No. ${SITE_NAME} has no paid plans, sponsored positions or adverts. Claiming and editing your page is free.` },
  { q: "Can I pay to rank higher?", a: "No. The order comes from ratings weighed against how many people left one. There is nothing to buy." },
  { q: "How long does a claim take?", a: "Usually two working days. We may email you, or call the number shown on your page, to confirm." },
  { q: "Will you delete a negative review?", a: "Only if it breaks our review rules, for instance if it is fake or abusive. You can always reply in public." },
  { q: "My business isn't listed. What now?", a: "Use Add a business. Owners, staff and regular customers can all submit one." },
];

export default function ForBusinessesPage() {
  return (
    <>
      <Band dark className="py-14 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <div className="min-w-0">
            <SheetLabel dark>{SITE_NAME} for business</SheetLabel>
            <h1 className="mt-4 text-4xl text-balance sm:text-6xl">Your page is already drawn. Make sure it&apos;s right.</h1>
            <p className="mt-5 max-w-lg text-lg text-white/85">Claim it to correct your details, reply to reviews and send people to your website. It costs nothing.</p>
            <Form action="/claim" className="mt-8 flex max-w-xl flex-col border border-ink bg-white sm:flex-row">
              <label className="flex min-w-0 flex-1 flex-col gap-1 px-4 py-2.5 focus-within:bg-tint">
                <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">Business name</span>
                <input name="q" placeholder="Search for your business" className="w-full min-w-0 bg-transparent font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted-foreground" />
              </label>
              <button type="submit" className={cn(signalButton, "shrink-0 py-3.5")}>
                <Search className="size-4" /> Find it
              </button>
            </Form>
            <p className="mt-4 text-sm text-white/85">
              Not listed yet?{" "}
              <Link href="/add-a-business" className="font-semibold text-cyan underline underline-offset-4 hover:text-white">
                Add your business
              </Link>
            </p>
          </div>
          <div className="text-cyan">
            <Measured top="Your page" side="Free">
              <SampleSheet />
            </Measured>
          </div>
        </div>
      </Band>

      <div className="mx-auto max-w-6xl space-y-20 px-4 pt-20 pb-20">
        <Section title="What every page includes" kicker="Specification" id="perks">
          <ul className="grid grid-cols-1 border-t border-l border-ink/20 sm:grid-cols-2 lg:grid-cols-3">
            {perks.map((p, i) => (
              <li key={p.title} className="border-r border-b border-ink/20 p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-full border-2 border-blueprint text-blueprint">
                    <p.icon className="size-5" />
                  </span>
                  <span className="font-mono text-xs text-signal-text">S.{pad(i + 1)}</span>
                </div>
                <p className="mt-4 text-xl font-bold">{p.title}</p>
                <p className="mt-1.5 text-muted-foreground">{p.text}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Claiming, in three steps" kicker="Procedure" id="steps">
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {steps.map((t, i) => (
              <li key={t} className="flex items-center gap-4 border border-ink/30 p-4">
                <span className="flex size-12 shrink-0 items-center justify-center bg-blueprint font-mono text-lg text-white">{pad(i + 1)}</span>
                <span className="font-semibold">{t}</span>
                {i < steps.length - 1 && <ArrowRight aria-hidden className="ml-auto hidden size-5 shrink-0 text-signal-text md:block" />}
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Questions owners ask" kicker="FAQ" id="faq" className="max-w-3xl">
          <Faq items={faqs} />
        </Section>
      </div>
    </>
  );
}
