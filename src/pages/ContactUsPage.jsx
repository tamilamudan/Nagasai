import { useState, useRef, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Phone,
  Mail,
  Send,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  ArrowDown,
} from 'lucide-react';
import {
  PageSEO,
  Reveal,
  AnimeDrawRule,
  AnimeMagnetic,
  PerspectiveReveal3D,
  ScrollScale3D,
  SubpageHero3D,
} from '../components/layout';
import { entities, products } from '../data/companyData';

const ENQUIRY_TYPES = [
  'Export Supply',
  'Import Sourcing',
  'Bulk / Containerised Order',
  'General Trade Enquiry',
];

const GENERAL_PORTFOLIO_OPTION = 'Multiple / General Portfolio';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s-]{7,20}$/;

export default function ContactUsPage() {
  const [searchParams] = useSearchParams();

  const productOptions = useMemo(
    () => [...products.map((item) => item.name), GENERAL_PORTFOLIO_OPTION],
    []
  );

  const defaultEntityId = useMemo(() => {
    const entityParam = searchParams.get('entity');
    const match = entities.find((e) => e.id === entityParam);
    return match ? match.id : 'nagasai-resources';
  }, [searchParams]);

  const defaultProduct = useMemo(() => {
    const productParam = searchParams.get('product');
    if (!productParam) return '';
    const match = productOptions.find(
      (opt) => opt.toLowerCase() === productParam.toLowerCase()
    );
    return match || '';
  }, [searchParams, productOptions]);

  const [formData, setFormData] = useState({
    entityId: defaultEntityId,
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    country: '',
    product: defaultProduct,
    enquiryType: 'Export Supply',
    message: '',
    botcheck: '',
  });

  const [errors, setErrors] = useState({});
  const [submittedDetails, setSubmittedDetails] = useState(null);
  const [copiedState, setCopiedState] = useState(false);

  const fieldRefs = {
    fullName: useRef(null),
    companyName: useRef(null),
    email: useRef(null),
    phone: useRef(null),
    country: useRef(null),
    product: useRef(null),
    enquiryType: useRef(null),
    message: useRef(null),
  };

  const formSectionRef = useRef(null);

  const selectedEntity =
    entities.find((e) => e.id === formData.entityId) || entities[1];

  const validateField = (name, value) => {
    const trimmed = typeof value === 'string' ? value.trim() : '';

    switch (name) {
      case 'fullName':
        if (!trimmed) return 'Please enter your full name.';
        if (trimmed.length < 2)
          return 'Full name must be at least 2 characters.';
        return '';
      case 'companyName':
        if (!trimmed) return 'Please enter your company or organisation name.';
        return '';
      case 'email':
        if (!trimmed) return 'Please enter your business email address.';
        if (!EMAIL_REGEX.test(trimmed))
          return 'Please enter a valid email address (e.g. name@company.com).';
        return '';
      case 'phone': {
        if (!trimmed) return 'Please enter a contact phone number.';
        const digitCount = trimmed.replace(/\D/g, '').length;
        if (!PHONE_ALLOWED_REGEX.test(trimmed) || digitCount < 7 || digitCount > 20) {
          return 'Phone number must be 7–20 characters using digits, +, spaces, or hyphens.';
        }
        return '';
      }
      case 'country':
        if (!trimmed) return 'Please enter your destination or sourcing country.';
        return '';
      case 'product':
        if (!trimmed) return 'Please select a product or portfolio option.';
        return '';
      case 'enquiryType':
        if (!trimmed) return 'Please select an enquiry type.';
        return '';
      case 'message':
        if (!trimmed) return 'Please enter your enquiry details.';
        if (trimmed.length < 10)
          return 'Please provide a brief message (at least 10 characters).';
        return '';
      default:
        return '';
    }
  };

  const validateAll = (data) => {
    const orderedFields = [
      'fullName',
      'companyName',
      'email',
      'phone',
      'country',
      'product',
      'enquiryType',
      'message',
    ];
    const nextErrors = {};
    let firstInvalidField = null;

    orderedFields.forEach((field) => {
      const errorMsg = validateField(field, data[field]);
      if (errorMsg) {
        nextErrors[field] = errorMsg;
        if (!firstInvalidField) {
          firstInvalidField = field;
        }
      }
    });

    return { nextErrors, firstInvalidField };
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      const nextErr = validateField(name, value);
      setErrors((prev) => {
        const updated = { ...prev };
        if (nextErr) {
          updated[name] = nextErr;
        } else {
          delete updated[name];
        }
        return updated;
      });
    }
  };

  const buildSummaryText = (data, targetEntity) => {
    return [
      `To: ${targetEntity.name} <${targetEntity.email}>`,
      `Enquiry Type: ${data.enquiryType}`,
      `Product Interested In: ${data.product || 'Not specified'}`,
      `Full Name: ${data.fullName.trim()}`,
      `Company Name: ${data.companyName.trim()}`,
      `Business Email: ${data.email.trim()}`,
      `Phone Number: ${data.phone.trim()}`,
      `Country: ${data.country.trim()}`,
      '',
      'Message:',
      data.message.trim(),
    ].join('\n');
  };

  const buildEmailPayloads = (data, targetEntity) => {
    const subject = `[${data.enquiryType}] ${data.product} — ${data.companyName.trim()}`;
    const body = [
      `Dear ${targetEntity.name} Team,`,
      '',
      'Please find my trade enquiry details below:',
      '',
      `Full Name: ${data.fullName.trim()}`,
      `Company Name: ${data.companyName.trim()}`,
      `Business Email: ${data.email.trim()}`,
      `Phone Number: ${data.phone.trim()}`,
      `Country: ${data.country.trim()}`,
      `Product Interested In: ${data.product}`,
      `Enquiry Type: ${data.enquiryType}`,
      '',
      'Message:',
      data.message.trim(),
    ].join('\n');

    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(body);
    const mailtoHref = `mailto:${targetEntity.email}?subject=${encodedSubject}&body=${encodedBody}`;
    const gmailHref = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
      targetEntity.email
    )}&su=${encodedSubject}&body=${encodedBody}`;

    return { mailtoHref, gmailHref };
  };

  const copySummaryToClipboard = async (textToCopy) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 3000);
    } catch {
      setCopiedState(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Honeypot spam protection: silently ignore automated bot submissions
    if (formData.botcheck) {
      return;
    }

    const { nextErrors, firstInvalidField } = validateAll(formData);

    if (firstInvalidField) {
      setErrors(nextErrors);
      const targetEl = fieldRefs[firstInvalidField]?.current;
      if (targetEl) {
        targetEl.focus();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setErrors({});

    const { mailtoHref, gmailHref } = buildEmailPayloads(formData, selectedEntity);
    const summaryText = buildSummaryText(formData, selectedEntity);

    const isPhone =
      typeof navigator !== 'undefined' &&
      (/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      ) ||
        (navigator.maxTouchPoints > 0 && window.innerWidth < 768));

    let popupBlocked = false;
    if (isPhone) {
      window.location.href = mailtoHref;
    } else {
      const width = 600;
      const height = 650;
      const left = Math.max(
        0,
        Math.round(window.screenX + (window.outerWidth - width) / 2)
      );
      const top = Math.max(
        0,
        Math.round(window.screenY + (window.outerHeight - height) / 2)
      );
      const win = window.open(
        gmailHref,
        'gmailCompose',
        `popup,width=${width},height=${height},left=${left},top=${top}`
      );
      if (!win || win.closed || typeof win.closed === 'undefined') {
        popupBlocked = true;
      } else {
        win.opener = null;
      }
    }

    setSubmittedDetails({
      entityName: selectedEntity.name,
      targetEmail: selectedEntity.email,
      mailtoHref,
      gmailHref,
      summaryText,
      isPhone,
      popupBlocked,
    });
  };

  const handleCopyButton = async () => {
    const { nextErrors, firstInvalidField } = validateAll(formData);
    if (firstInvalidField) {
      setErrors(nextErrors);
      const targetEl = fieldRefs[firstInvalidField]?.current;
      if (targetEl) {
        targetEl.focus();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    setErrors({});
    const summaryText = buildSummaryText(formData, selectedEntity);
    await copySummaryToClipboard(summaryText);
  };

  const scrollToForm = (entityId) => {
    if (entityId) {
      setFormData((prev) => ({ ...prev, entityId }));
    }
    if (formSectionRef.current) {
      formSectionRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const inputBaseClass = (hasError) =>
    `w-full min-h-[46px] rounded-xl border px-4 py-3 text-base sm:text-sm text-charcoal bg-white transition-colors focus:outline-none focus-visible:ring-2 ${
      hasError
        ? 'border-red-700 focus-visible:ring-red-700/30 bg-red-50/30'
        : 'border-forest/20 hover:border-forest/40 focus:border-gold focus-visible:ring-gold/30'
    }`;

  return (
    <>
      <PageSEO
        title="Contact Us | Nagasai Resources India Private Limited"
        description="Contact Nagasai Exim Corp and Nagasai Resources India Private Limited in Salem, Tamil Nadu, India for agricultural commodity exports, import sourcing, and global trade enquiries."
      />

      {/* Cinematic 3D Shader + Parallax Contact Hero */}
      <SubpageHero3D
        eyebrow="CONTACT"
        titleLight="Let's Trade."
        titleBold="Let's Grow."
        description="Delivering India's finest to the world, with expertise, integrity and care."
        imageSrc="/images/commodities/rice-spoon.jpg"
        imageAlt="Indian rice selection and export trade desk"
        anchors={[
          { href: '#enquiry-form', label: 'Send Trade Enquiry' },
        ]}
        metaRight="Salem, Tamil Nadu · India"
      />

      {/* Pure White Trade-Desk Quick Strip (No Overlapping Green Card) */}
      <section className="relative z-20 bg-white border-y border-forest/10">
        <Reveal>
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-7">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="border-l-2 border-gold pl-5">
                <p className="text-xs uppercase tracking-[0.16em] text-gold font-bold">
                  Salem Trade Desk &middot; India
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-charcoal font-medium">
                  <a
                    href="tel:+919443143390"
                    className="inline-flex items-center gap-1.5 hover:text-gold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                    +91 94431 43390
                  </a>
                  <a
                    href="tel:+918056677199"
                    className="inline-flex items-center gap-1.5 hover:text-gold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                    +91 80566 77199
                  </a>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <p className="text-sm text-charcoal/80">
                  Salem - 636016 (Nagasai Exim Corp) &amp; Salem - 636007 (Nagasai Resources India Pvt. Ltd.)
                </p>
                <AnimeMagnetic>
                  <button
                    type="button"
                    onClick={() => scrollToForm()}
                    className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-forest to-deep text-white text-xs font-semibold uppercase tracking-wider shadow-pill-green hover:opacity-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    Send Enquiry
                    <ArrowDown className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                  </button>
                </AnimeMagnetic>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Business Enquiry Form */}
      <section
        ref={formSectionRef}
        id="enquiry-form"
        className="mob-section bg-white text-charcoal py-12 md:py-16 border-t border-forest/10"
      >
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs uppercase tracking-[0.16em] text-gold font-bold mb-3">
                TRADE ENQUIRY
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold uppercase tracking-tight text-deep">
                Send a Business Enquiry
              </h2>
              <AnimeDrawRule className="w-20 h-1 mt-3" />
              <p className="mt-3 text-sm sm:text-base text-charcoal/75 leading-relaxed">
                Complete the enquiry details below to send your request directly
                to the selected Nagasai trade desk.
              </p>
            </div>
          </Reveal>

          {/* Email Ready Confirmation Banner */}
          {submittedDetails && (
            <div
              role="status"
              aria-live="polite"
              className="mb-8 rounded-3xl border border-forest/25 bg-ivory p-6 sm:p-7 shadow-sm"
            >
              <div className="flex items-start gap-3.5">
                <CheckCircle2
                  className="w-6 h-6 text-forest shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-deep">
                    Your email is ready. Press Send to complete your enquiry.
                  </h3>
                  <p className="mt-1.5 text-sm text-charcoal/80 leading-relaxed">
                    {submittedDetails.popupBlocked
                      ? 'Your browser blocked the new tab. Use the Open Gmail button below, or email '
                      : 'Addressed to '}
                    <span className="font-semibold text-deep">
                      {submittedDetails.entityName}
                    </span>{' '}
                    (
                    <a
                      href={`mailto:${submittedDetails.targetEmail}`}
                      className="font-semibold text-forest underline decoration-gold underline-offset-2"
                    >
                      {submittedDetails.targetEmail}
                    </a>
                    ).
                  </p>

                  <div className="mt-4 rounded-2xl bg-white border border-forest/15 p-4">
                    <p className="text-xs uppercase tracking-wider text-charcoal/55 font-semibold mb-2">
                      Prepared Enquiry Summary
                    </p>
                    <pre className="text-xs text-charcoal/85 whitespace-pre-wrap font-sans leading-relaxed">
                      {submittedDetails.summaryText}
                    </pre>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {(!submittedDetails.isPhone || submittedDetails.popupBlocked) && (
                      <a
                        href={submittedDetails.gmailHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-forest to-deep text-white text-xs font-semibold shadow-pill-green hover:opacity-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <Mail className="w-4 h-4 text-gold" aria-hidden="true" />
                        Open Gmail
                      </a>
                    )}
                    <a
                      href={submittedDetails.mailtoHref}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-ivory text-forest border border-forest/25 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <Mail className="w-4 h-4 text-gold" aria-hidden="true" />
                      Open Email Client
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        copySummaryToClipboard(submittedDetails.summaryText)
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-ivory text-forest border border-gold/60 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      {copiedState ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          Copied Summary
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-gold" aria-hidden="true" />
                          Copy Enquiry Summary
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <ScrollScale3D>
            <PerspectiveReveal3D rotateX={7}>
              <form
                noValidate
                onSubmit={handleSubmit}
                className="rounded-3xl bg-ivory/80 border border-forest/10 p-6 sm:p-10 space-y-7 shadow-sm"
              >
                {/* Honeypot Spam Trap */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={Boolean(formData.botcheck)}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      botcheck: e.target.checked ? '1' : '',
                    }))
                  }
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
            {/* Entity Selector */}
            <fieldset>
              <legend className="text-xs uppercase tracking-[0.2em] text-forest font-bold mb-3">
                Enquiry Entity <span className="text-red-700">*</span>
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  entities.find((e) => e.id === 'nagasai-resources') ||
                    entities[1],
                  entities.find((e) => e.id === 'nagasai-exim-corp') ||
                    entities[0],
                ].map((entity) => {
                  const isChecked = formData.entityId === entity.id;
                  return (
                    <label
                      key={entity.id}
                      className={`relative flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-white border-gold ring-2 ring-gold/30 shadow-sm'
                          : 'bg-white/75 border-forest/15 hover:border-forest/35'
                      }`}
                    >
                      <input
                        type="radio"
                        name="entityId"
                        value={entity.id}
                        checked={isChecked}
                        onChange={handleFieldChange}
                        className="mt-1 h-4 w-4 accent-[#10352B] focus:ring-gold"
                      />
                      <div className="min-w-0">
                        <span className="block text-base font-bold text-deep leading-snug">
                          {entity.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-charcoal/70 break-all">
                          Routes to: {entity.email}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Contact Identity Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
                >
                  Full Name <span className="text-red-700">*</span>
                </label>
                <input
                  ref={fieldRefs.fullName}
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.fullName}
                  onChange={handleFieldChange}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? 'fullName-error' : undefined
                  }
                  placeholder="Enter your full name"
                  className={inputBaseClass(Boolean(errors.fullName))}
                />
                {errors.fullName && (
                  <p
                    id="fullName-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Company Name */}
              <div>
                <label
                  htmlFor="companyName"
                  className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
                >
                  Company Name <span className="text-red-700">*</span>
                </label>
                <input
                  ref={fieldRefs.companyName}
                  id="companyName"
                  name="companyName"
                  type="text"
                  autoComplete="organization"
                  required
                  value={formData.companyName}
                  onChange={handleFieldChange}
                  aria-invalid={Boolean(errors.companyName)}
                  aria-describedby={
                    errors.companyName ? 'companyName-error' : undefined
                  }
                  placeholder="Enter your company name"
                  className={inputBaseClass(Boolean(errors.companyName))}
                />
                {errors.companyName && (
                  <p
                    id="companyName-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {errors.companyName}
                  </p>
                )}
              </div>

              {/* Business Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
                >
                  Business Email <span className="text-red-700">*</span>
                </label>
                <input
                  ref={fieldRefs.email}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleFieldChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  placeholder="name@company.com"
                  className={inputBaseClass(Boolean(errors.email))}
                />
                {errors.email && (
                  <p
                    id="email-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
                >
                  Phone Number <span className="text-red-700">*</span>
                </label>
                <input
                  ref={fieldRefs.phone}
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={formData.phone}
                  onChange={handleFieldChange}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  placeholder="+91 80566 77199"
                  className={inputBaseClass(Boolean(errors.phone))}
                />
                {errors.phone && (
                  <p
                    id="phone-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* Country */}
              <div>
                <label
                  htmlFor="country"
                  className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
                >
                  Country <span className="text-red-700">*</span>
                </label>
                <input
                  ref={fieldRefs.country}
                  id="country"
                  name="country"
                  type="text"
                  autoComplete="country-name"
                  required
                  value={formData.country}
                  onChange={handleFieldChange}
                  aria-invalid={Boolean(errors.country)}
                  aria-describedby={
                    errors.country ? 'country-error' : undefined
                  }
                  placeholder="e.g. Singapore, UAE, Canada"
                  className={inputBaseClass(Boolean(errors.country))}
                />
                {errors.country && (
                  <p
                    id="country-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {errors.country}
                  </p>
                )}
              </div>

              {/* Product Interested In */}
              <div>
                <label
                  htmlFor="product"
                  className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
                >
                  Product Interested In <span className="text-red-700">*</span>
                </label>
                <select
                  ref={fieldRefs.product}
                  id="product"
                  name="product"
                  required
                  value={formData.product}
                  onChange={handleFieldChange}
                  aria-invalid={Boolean(errors.product)}
                  aria-describedby={
                    errors.product ? 'product-error' : undefined
                  }
                  className={inputBaseClass(Boolean(errors.product))}
                >
                  <option value="">Select a product or portfolio...</option>
                  {productOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.product && (
                  <p
                    id="product-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {errors.product}
                  </p>
                )}
              </div>
            </div>

            {/* Enquiry Type */}
            <div>
              <label
                htmlFor="enquiryType"
                className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
              >
                Enquiry Type <span className="text-red-700">*</span>
              </label>
              <select
                ref={fieldRefs.enquiryType}
                id="enquiryType"
                name="enquiryType"
                required
                value={formData.enquiryType}
                onChange={handleFieldChange}
                aria-invalid={Boolean(errors.enquiryType)}
                aria-describedby={
                  errors.enquiryType ? 'enquiryType-error' : undefined
                }
                className={inputBaseClass(Boolean(errors.enquiryType))}
              >
                {ENQUIRY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.enquiryType && (
                <p
                  id="enquiryType-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                >
                  <AlertCircle
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  {errors.enquiryType}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="message"
                className="block text-xs uppercase tracking-wider font-semibold text-forest mb-2"
              >
                Message <span className="text-red-700">*</span>
              </label>
              <textarea
                ref={fieldRefs.message}
                id="message"
                name="message"
                rows={5}
                required
                value={formData.message}
                onChange={handleFieldChange}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'message-error' : undefined}
                placeholder="Share your commodity requirements, target destination or sourcing region, and preferred packing or shipping schedule..."
                className={inputBaseClass(Boolean(errors.message))}
              />
              {errors.message && (
                <p
                  id="message-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700 font-medium"
                >
                  <AlertCircle
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  {errors.message}
                </p>
              )}
            </div>

            {/* Privacy & Static Mailto Notice */}
            <div className="rounded-2xl bg-white border border-forest/15 p-4 sm:p-5 flex items-start gap-3.5">
              <ShieldCheck
                className="w-5 h-5 text-gold shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-xs text-charcoal/80 leading-relaxed space-y-1">
                <p className="font-semibold text-deep">
                  Privacy &amp; Enquiry Submission Notice
                </p>
                <p>
                  Your enquiry details are used solely to respond to your
                  agricultural commodity trade request. Submitting prepares a
                  pre-filled email in Gmail (desktop) or your mail app (mobile)
                  for the selected{' '}
                  <span className="font-semibold text-deep">
                    {selectedEntity.name}
                  </span>{' '}
                  trade desk ({selectedEntity.email}). You can also use{' '}
                  <span className="font-semibold text-deep">
                    Copy Enquiry Summary
                  </span>{' '}
                  at any time to paste your formatted enquiry into your own email
                  client.
                </p>
              </div>
            </div>

            {/* Pill-Shaped Actions */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <AnimeMagnetic>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-forest to-deep text-white text-sm font-semibold shadow-pill-green hover:opacity-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                >
                  <Send className="w-4 h-4 text-gold" aria-hidden="true" />
                  Send Business Enquiry
                </button>
              </AnimeMagnetic>

              <button
                type="button"
                onClick={handleCopyButton}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-ivory text-forest border border-gold/60 hover:border-gold text-sm font-semibold transition-all hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              >
                {copiedState ? (
                  <>
                    <Check
                      className="w-4 h-4 text-forest"
                      aria-hidden="true"
                    />
                    Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-gold" aria-hidden="true" />
                    Copy Enquiry Summary
                  </>
                )}
              </button>
            </div>
              </form>
            </PerspectiveReveal3D>
          </ScrollScale3D>
        </div>
      </section>
    </>
  );
}
