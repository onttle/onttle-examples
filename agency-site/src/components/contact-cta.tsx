import { telHref } from "@/lib/format";
import type { StudioVariables } from "@/lib/onttle";
import { button } from "./section";

/**
 * The closing block of every page. The site has no form: the button is a mailto: link built from the `contact_email`
 * variable. Nothing is drawn when the variables could not be read or no e-mail or phone is set.
 */
export function ContactCta({ vars }: { vars: StudioVariables | null }) {
  if (!vars || (!vars.contact_email && !vars.phone)) return null;
  return (
    <section className="mt-16 bg-primary px-6 py-10 text-primary-foreground sm:px-10">
      <h2 className="text-2xl font-bold tracking-tight">{vars.cta_title ?? "Start a project"}</h2>
      {vars.cta_note && <p className="mt-2 max-w-2xl text-primary-foreground/80">{vars.cta_note}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        {vars.contact_email && (
          <a href={`mailto:${vars.contact_email}`} className={`${button} bg-background text-foreground`}>
            {vars.contact_email}
          </a>
        )}
        {vars.phone && (
          <a href={telHref(vars.phone)} className={`${button} border border-primary-foreground/40`}>
            {vars.phone}
          </a>
        )}
      </div>
    </section>
  );
}
