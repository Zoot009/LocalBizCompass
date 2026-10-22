import { Check } from "lucide-react";
import Link from "next/link";
import { Band, SheetLabel } from "@/components/drafting";
import { ActionForm, SelectField, TextArea, TextField } from "@/components/forms";
import { submitBusiness } from "@/lib/actions";
import { getCities, getGroups } from "@/lib/data";
import { pageMeta, SITE_NAME } from "@/lib/site";

export const metadata = pageMeta({
  title: "Add a business",
  description: `Submit a local business to ${SITE_NAME} for free. Owners, staff and regular customers can all add one.`,
  path: "/add-a-business",
  noindex: true,
});

const perks = ["Free, with nothing to upgrade", "A followed link to the website", "Ranked on reviews, never on payment", "Replies to reviews once claimed"];

export default async function AddBusinessPage() {
  const [groups, cities] = await Promise.all([getGroups(), getCities()]);
  return (
    <>
      <Band dark className="pt-12 pb-12">
        <div className="mx-auto max-w-3xl">
          <SheetLabel dark>Form A · New entry</SheetLabel>
          <h1 className="mt-3 text-4xl sm:text-5xl">Add a business to the survey</h1>
          <p className="mt-3 text-white/85">
            Know a business we haven&apos;t plotted yet? Send us the details. Already listed?{" "}
            <Link href="/claim" className="font-semibold text-cyan underline underline-offset-4 hover:text-white">
              Claim it instead
            </Link>
            .
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check aria-hidden className="size-4 shrink-0 text-signal" /> {p}
              </li>
            ))}
          </ul>
        </div>
      </Band>
      <div className="mx-auto max-w-3xl px-4 pt-10 pb-20">
        <ActionForm action={submitBusiness} submitLabel="Submit this business" done={{ href: "/", label: "Back to the home page" }}>
          <TextField name="businessName" label="Business name" maxLength={120} />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <SelectField name="category" label="Category">
              {groups.map((g) => (
                <optgroup key={g.slug} label={g.name}>
                  {g.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.singular}
                    </option>
                  ))}
                </optgroup>
              ))}
            </SelectField>
            <TextField name="city" label="City" maxLength={120} autoComplete="off" list="city-options" placeholder="Start typing…" />
            <datalist id="city-options">
              {cities.map((c) => (
                <option key={c.id} value={c.label} />
              ))}
            </datalist>
          </div>
          <TextField name="address" label="Street address" maxLength={300} hint="Include the neighbourhood and postcode" autoComplete="street-address" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <TextField name="phone" label="Phone" type="tel" optional />
            <TextField name="website" label="Website" type="url" optional placeholder="https://" />
          </div>
          <TextArea name="description" label="Short description" optional maxLength={750} rows={3} placeholder="What does the business do?" />
          <fieldset className="space-y-6 border border-ink/20 bg-grid-light p-5">
            <legend className="bg-white px-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">Submitted by</legend>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <TextField name="name" label="Your name" autoComplete="name" />
              <TextField name="email" label="Your email" type="email" autoComplete="email" hint="Only used to ask about this entry" />
            </div>
            <SelectField name="relationship" label="Your connection to it">
              <option value="owner">I own it</option>
              <option value="employee">I work there</option>
              <option value="customer">I&apos;m a customer</option>
            </SelectField>
          </fieldset>
        </ActionForm>
      </div>
    </>
  );
}
