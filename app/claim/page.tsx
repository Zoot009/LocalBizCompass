import { BusinessPicker, firstParam, SelectedBusiness } from "@/components/business-picker";
import { Band, SheetLabel } from "@/components/drafting";
import { ActionForm, CheckboxField, SelectField, TextArea, TextField } from "@/components/forms";
import { submitClaim } from "@/lib/actions";
import { businessPath, getBusiness } from "@/lib/data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Claim your business page",
  description: "Claim your free business page to correct its details and reply to reviews.",
  path: "/claim",
  noindex: true,
});

const PATH = "/claim";

export default async function ClaimPage({ searchParams }: PageProps<"/claim">) {
  const sp = await searchParams;
  const business = (await getBusiness(firstParam(sp.biz)))?.business;

  return (
    <>
      <Band dark className="pt-12 pb-12">
        <div className="mx-auto max-w-2xl">
          <SheetLabel dark>Form B · Claim · Step {business ? "2" : "1"} of 2</SheetLabel>
          <h1 className="mt-3 text-4xl sm:text-5xl">{business ? "Confirm who you are" : "Find your business"}</h1>
          <p className="mt-3 text-white/85">Once the page is yours you can keep its details right and answer reviews. Free, now and later.</p>
        </div>
      </Band>
      <div className="mx-auto max-w-2xl px-4 pt-10 pb-20">
        {business ? (
          <>
            <SelectedBusiness business={business} path={PATH} />
            <div className="mt-6">
              <ActionForm action={submitClaim} submitLabel="Send my claim" done={{ href: businessPath(business), label: `Back to ${business.name}` }}>
                <input type="hidden" name="biz" value={business.slug} />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField name="name" label="Your name" autoComplete="name" />
                  <SelectField name="role" label="Your role">
                    <option value="owner">Owner</option>
                    <option value="manager">Manager</option>
                    <option value="employee">Employee</option>
                    <option value="agency">Agency acting for them</option>
                  </SelectField>
                  <TextField name="email" label="Work email" type="email" autoComplete="email" hint="Ideally on the business's own domain" />
                  <TextField name="phone" label="Phone" type="tel" autoComplete="tel" hint="We may call to confirm" />
                </div>
                <TextArea name="notes" label="Anything that helps us confirm" optional maxLength={1000} rows={3} placeholder="For example, a landline we can call" />
                <CheckboxField name="confirm" label="I'm authorised to manage this business's page." />
              </ActionForm>
            </div>
          </>
        ) : (
          <BusinessPicker q={firstParam(sp.q)} path={PATH} cta="This is mine" />
        )}
      </div>
    </>
  );
}
