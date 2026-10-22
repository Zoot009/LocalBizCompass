import Link from "next/link";
import { BusinessPicker, firstParam, SelectedBusiness } from "@/components/business-picker";
import { Band, SheetLabel } from "@/components/drafting";
import { ActionForm, StarPicker, TextArea, TextField } from "@/components/forms";
import { submitReview } from "@/lib/actions";
import { businessPath, getBusiness } from "@/lib/data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Write a review",
  description: "Rate a local business you have used and describe your experience for others.",
  path: "/write-a-review",
  noindex: true,
});

const PATH = "/write-a-review";

export default async function WriteReviewPage({ searchParams }: PageProps<"/write-a-review">) {
  const sp = await searchParams;
  const business = (await getBusiness(firstParam(sp.biz)))?.business;

  return (
    <>
      <Band dark className="pt-12 pb-12">
        <div className="mx-auto max-w-2xl">
          <SheetLabel dark>Form C · Review · Step {business ? "2" : "1"} of 2</SheetLabel>
          <h1 className="mt-3 text-4xl sm:text-5xl">{business ? "Record your experience" : "Which business did you use?"}</h1>
          <p className="mt-3 text-white/85">
            Specific and honest helps most. Read the{" "}
            <Link href="/about#guidelines" className="font-semibold text-cyan underline underline-offset-4 hover:text-white">
              six review rules
            </Link>{" "}
            first; they&apos;re short.
          </p>
        </div>
      </Band>
      <div className="mx-auto max-w-2xl px-4 pt-10 pb-20">
        {business ? (
          <>
            <SelectedBusiness business={business} path={PATH} />
            <div className="mt-6">
              <ActionForm action={submitReview} submitLabel="Submit my review" done={{ href: businessPath(business), label: `Back to ${business.name}` }}>
                <input type="hidden" name="biz" value={business.slug} />
                <StarPicker />
                <TextArea name="text" label="Your review" minLength={50} maxLength={5000} rows={6} placeholder="What did you go in for, how did it go, and would you return?" />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField name="name" label="Your name" autoComplete="name" hint="Shown as first name and initial" />
                  <TextField name="email" label="Email" type="email" autoComplete="email" hint="Private, never published" />
                </div>
              </ActionForm>
            </div>
          </>
        ) : (
          <BusinessPicker q={firstParam(sp.q)} path={PATH} cta="Review it" />
        )}
      </div>
    </>
  );
}
