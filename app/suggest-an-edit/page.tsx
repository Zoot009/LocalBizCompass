import { BusinessPicker, firstParam, SelectedBusiness } from "@/components/business-picker";
import { Band, SheetLabel } from "@/components/drafting";
import { ActionForm, SelectField, TextArea, TextField } from "@/components/forms";
import { submitEdit } from "@/lib/actions";
import { businessPath, getBusiness } from "@/lib/data";
import { EDIT_ISSUES, pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Fix a listing",
  description: "Report a wrong phone number, address, opening hours or category on a business page.",
  path: "/suggest-an-edit",
  noindex: true,
});

const PATH = "/suggest-an-edit";

export default async function SuggestEditPage({ searchParams }: PageProps<"/suggest-an-edit">) {
  const sp = await searchParams;
  const business = (await getBusiness(firstParam(sp.biz)))?.business;

  return (
    <>
      <Band dark className="pt-12 pb-12">
        <div className="mx-auto max-w-2xl">
          <SheetLabel dark>Form D · Revision request</SheetLabel>
          <h1 className="mt-3 text-4xl sm:text-5xl">Spotted an error on the plan?</h1>
          <p className="mt-3 text-white/85">Tell us what&apos;s wrong and what it should say. Every correction is checked before the page changes.</p>
        </div>
      </Band>
      <div className="mx-auto max-w-2xl px-4 pt-10 pb-20">
        {business ? (
          <>
            <SelectedBusiness business={business} path={PATH} />
            <div className="mt-6">
              <ActionForm action={submitEdit} submitLabel="Send the correction" done={{ href: businessPath(business), label: `Back to ${business.name}` }}>
                <input type="hidden" name="biz" value={business.slug} />
                <SelectField name="issue" label="What's wrong?">
                  {Object.entries(EDIT_ISSUES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </SelectField>
                <TextArea name="details" label="What should it say?" minLength={10} maxLength={2000} rows={4} placeholder="The correct phone, hours or address" />
                <TextField name="email" label="Your email" type="email" optional autoComplete="email" hint="Only if you'd like a reply" />
              </ActionForm>
            </div>
          </>
        ) : (
          <BusinessPicker q={firstParam(sp.q)} path={PATH} cta="Fix this one" />
        )}
      </div>
    </>
  );
}
