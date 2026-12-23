import type { Metadata } from "next";
import { ContactCta } from "@/components/contact-cta";
import { Picture } from "@/components/picture";
import { Section } from "@/components/section";
import { SectionError } from "@/components/section-error";
import { initials, safeHttpUrl, telHref } from "@/lib/format";
import { getTeam, getVariables } from "@/lib/onttle";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About",
  description: "The studio, the team and how to reach us.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [vars, team] = await Promise.all([getVariables(), getTeam()]);
  const v = vars ?? {};
  const instagram = v.instagram_url ? safeHttpUrl(v.instagram_url) : null;
  const hasContact = Boolean(v.address || v.contact_email || v.phone || instagram);

  return (
    <div className="pt-12">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">About{v.studio_name ? ` ${v.studio_name}` : ""}</h1>
      {vars === null ? (
        <div className="mt-6">
          <SectionError />
        </div>
      ) : (
        <>
          {v.founded_year && <p className="mt-2 text-muted-foreground">Since {v.founded_year}</p>}
          {v.intro && <p className="mt-6 max-w-3xl text-xl/relaxed text-foreground">{v.intro}</p>}
        </>
      )}

      <Section title="Team">
        {team === null ? (
          <SectionError />
        ) : team.length === 0 ? (
          <p className="text-muted-foreground">The team is not listed yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {team.map((member) => (
              <li key={member.id}>
                {member.photo ? (
                  <Picture image={member.photo} alt={`Portrait of ${member.name}`} minWidth={480} className="aspect-square w-full object-cover" />
                ) : (
                  <div aria-hidden="true" className="flex aspect-square w-full items-center justify-center bg-muted text-3xl font-semibold tracking-wide text-muted-foreground">
                    {initials(member.name)}
                  </div>
                )}
                <h3 className="mt-3 font-semibold text-foreground">{member.name}</h3>
                {member.roleTitle && <p className="text-sm text-muted-foreground">{member.roleTitle}</p>}
                {member.bio && <p className="mt-2 text-sm text-foreground">{member.bio}</p>}
              </li>
            ))}
          </ul>
        )}
      </Section>

      {hasContact && (
        <Section title="Contact">
          <dl className="grid gap-6 sm:grid-cols-3">
            {v.address && (
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Address</dt>
                <dd className="text-foreground">{v.address}</dd>
              </div>
            )}
            {v.contact_email && (
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">E-mail</dt>
                <dd>
                  <a href={`mailto:${v.contact_email}`} className="underline underline-offset-4">
                    {v.contact_email}
                  </a>
                </dd>
              </div>
            )}
            {v.phone && (
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Phone</dt>
                <dd>
                  <a href={telHref(v.phone)} className="underline underline-offset-4">
                    {v.phone}
                  </a>
                </dd>
              </div>
            )}
            {instagram && (
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Instagram</dt>
                <dd>
                  <a href={instagram} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    Instagram
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </Section>
      )}

      <ContactCta vars={vars} />
    </div>
  );
}
