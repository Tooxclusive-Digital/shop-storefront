import type { VisitSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { ContactSectionV1 } from "@/config/types/contact.types";
import { ContactSection } from "@/features/Contact/blocks/contact-form/contact-full/contact-full";
import VisitSection from "@/themes/calla/home/blocks/visit-section";
import { SECTION, WRAP } from "@/themes/calla/home/blocks/section-heading";

// The shared contact form on its own: the address, hours and map are
// already in the Visit block above it.
const MESSAGE_FORM: ContactSectionV1 = {
  type: "contact",
  form: {
    enabled: true,
    fields: ["name", "email", "phone", "subject", "message"],
    submitLabel: "Send message",
    successMessage: "Thanks, we'll get back to you soon.",
  },
  layout: {
    variant: "full",
    top: { columns: 1, order: ["form"] },
    map: { enabled: false },
    containerClassName: "max-w-3xl",
  },
};

/**
 * Suku's /contact ("Visit"): where to find the studio, its hours and a
 * map, then a form that emails the merchant. "Enquire now" on a service
 * booked by enquiry lands here with the service filled in.
 */
export function CallaContactPage({
  visit,
  enquiryFor,
}: {
  visit: VisitSectionV1 | undefined;
  /** The service an enquiry is about. */
  enquiryFor?: string;
}) {
  return (
    <>
      <VisitSection
        config={{ ...(visit ?? { type: "visit" }), enabled: true }}
        asPage
      />
      <section id="message" className={SECTION}>
        <div className={WRAP}>
          <h2 className="font-heading text-[38px] leading-[1.05] md:text-[52px]">
            {enquiryFor ? `Ask about ${enquiryFor}` : "Send a message"}
          </h2>
          <p className="mt-4 max-w-xl text-[17px] text-muted-foreground">
            {enquiryFor
              ? "Tell us what you have in mind and we'll find a time together."
              : "Questions about a service or a booking? We'll reply by email."}
          </p>
        </div>
        <div className={`${WRAP} [&>section]:w-full [&>section]:pb-0`}>
          <ContactSection
            section={MESSAGE_FORM}
            appearance="plain"
            initialValues={
              enquiryFor ? { subject: `Enquiry: ${enquiryFor}` } : undefined
            }
          />
        </div>
      </section>
    </>
  );
}
