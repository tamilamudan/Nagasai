import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { PageSEO, Reveal, AnimeDrawRule } from '../components/layout';
import { entities } from '../data/companyData';

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageSEO
        title="Privacy Policy (Draft) | Nagasai Resources India Private Limited"
        description="Draft Privacy Policy for Nagasai Resources India Private Limited and Nagasai Exim Corp covering trade enquiry submissions and data handling."
      />

      <section className="bg-deep text-white pt-[98px] sm:pt-[108px] lg:pt-[118px] pb-12 border-b border-gold/25">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-10 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-metallic/50 bg-metallic/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-metallic">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Draft for Review</span>
          </div>
          <h1 className="text-[clamp(1.75rem,6vw,2.25rem)] md:text-[clamp(2.125rem,4.4vw,2.75rem)] lg:text-5xl font-semibold tracking-tight text-white">
            Privacy Policy
          </h1>
          <AnimeDrawRule className="w-20 h-1" color="#F0D478" />
          <p className="text-sm sm:text-base text-ivory/90 max-w-2xl leading-relaxed">
            This document is a draft prepared for internal business review by Nagasai
            Resources India Private Limited and Nagasai Exim Corp prior to final
            publication.
          </p>
        </div>
      </section>

      <section className="mob-section bg-ivory py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-10 space-y-8">
          <Reveal>
            <div
              role="note"
              className="rounded-2xl border border-gold/50 bg-amberSoft/80 p-5 sm:p-6 flex items-start gap-3.5"
            >
              <AlertTriangle className="h-5 w-5 text-gold shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-deep leading-relaxed">
                <strong className="font-bold">Draft Notice:</strong> Please review
                this policy text with your company leadership or legal counsel before
                treating it as your final published privacy notice.
              </div>
            </div>
          </Reveal>

          <div className="rounded-2xl border border-borderSoft bg-white p-6 sm:p-10 space-y-8 text-sm sm:text-base text-charcoal/85 leading-relaxed shadow-sm">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-deep">1. Scope &amp; Entities</h2>
              <p>
                This draft Privacy Policy applies to enquiries submitted through the
                corporate website of <strong>Nagasai Resources India Private Limited</strong>{' '}
                and <strong>Nagasai Exim Corp</strong>, based in Salem, Tamil Nadu, India.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-deep">2. Information Collected</h2>
              <p>
                When you submit a trade enquiry through our Contact page, we collect the
                contact and commercial details you provide: full name, company name,
                business email address, phone number, country, selected commodity, enquiry
                type, and message.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-deep">3. How We Use Information</h2>
              <p>
                Enquiry information is transmitted via our form-delivery provider (Web3Forms)
                or your email client solely to review and respond to your agricultural
                commodity import, export, or bulk quotation request. We do not sell or
                rent your business contact information to third parties.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-deep">4. Contact &amp; Corrections</h2>
              <p>
                To request updates or deletion of enquiry correspondence, please contact
                our Salem trade desks directly:
              </p>
              <ul className="list-disc pl-6 space-y-1 text-sm text-forest font-medium">
                {entities.map((entity) => (
                  <li key={entity.id}>
                    {entity.name}:{' '}
                    <a
                      href={`mailto:${entity.email}`}
                      className="underline decoration-gold underline-offset-2 hover:text-gold"
                    >
                      {entity.email}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-borderSoft flex flex-wrap items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-xs text-muted">
                <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
                Draft status — pending final corporate review
              </span>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-gold transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Contact Us</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
