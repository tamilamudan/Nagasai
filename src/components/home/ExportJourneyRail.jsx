import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardCheck,
  PackageCheck,
  Ship,
  Sprout,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    id: 'sourcing',
    icon: Sprout,
    title: 'Origin Sourcing',
    description:
      'Direct procurement across established Indian agricultural belts backed by a trusted network of growers and processing units.',
    highlight: '27 years of market insight',
  },
  {
    id: 'inspection',
    icon: ClipboardCheck,
    title: 'Quality Inspection',
    description:
      'Structured pre-shipment checks aligned with listed food safety standards including HACCP, ISO 22000, FSSC, FSSAI, and GMP (TUV).',
    highlight: 'Checked before shipment',
  },
  {
    id: 'packing',
    icon: PackageCheck,
    title: 'Packing & Documentation',
    description:
      'Tailored export packing designed around buyer specifications, paired with flexible payment solutions and clear compliance paperwork.',
    highlight: 'Packed to buyer specifications',
  },
  {
    id: 'dispatch',
    icon: Ship,
    title: 'Global Dispatch',
    description:
      'Containerised and break-bulk ocean freight coordinated from Salem to destination ports across Asia, the Middle East, and Africa.',
    highlight: '900–1,000 containers a year',
  },
];

/**
 * Clean 4-stage static export workflow rail showing all shipment stages at once.
 */
export function ExportJourneyRail() {
  return (
    <section className="bg-[#F8F5EC] text-charcoal py-14 sm:py-20 border-b border-borderSoft">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-12">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-[#10352B]">
              How every shipment moves
            </h2>
            <p className="text-base sm:text-lg text-charcoal/80 leading-relaxed">
              From Salem to the destination port, in four stages.
            </p>
          </div>

          <Link
            to="/quality-logistics"
            className="group inline-flex w-fit min-h-[44px] items-center gap-2 rounded-full bg-[#10352B] px-6 py-3 text-sm font-semibold text-white shadow-pill-green transition-colors duration-200 hover:bg-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          >
            <span>Quality &amp; Logistics</span>
            <ArrowUpRight
              className="h-4 w-4 text-metallic transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* 4-Stage Ordered Timeline Connected by a Thin Gold Line */}
        <div className="relative">
          {/* Desktop horizontal connecting gold line (1024px+) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-6 right-6 h-px bg-[#9B7218]/45"
          />

          {/* Mobile/tablet vertical connecting gold line (<1024px) */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute top-6 bottom-6 left-6 w-px bg-[#9B7218]/45"
          />

          <ol className="relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-8">
            {WORKFLOW_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.id}
                  className="flex flex-row lg:flex-col items-start gap-5 lg:gap-5"
                >
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#10352B] text-metallic ring-4 ring-[#F8F5EC] shadow-sm">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <div className="space-y-2 pt-0.5 lg:pt-0">
                    <h3 className="text-lg sm:text-xl font-bold text-[#10352B] leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
                      {step.description}
                    </p>
                    <p className="text-sm font-semibold text-[#9B7218] pt-1">
                      {step.highlight}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default ExportJourneyRail;
