import { useState } from 'react';
import { CalendarDays, CheckCircle2, ChevronDown, Sparkles } from 'lucide-react';
import {
  ANNIVERSARY_CAMPAIGN,
  ANNIVERSARY_COUPON_PROMO,
  BOOKING_SUCCESS_UI,
  previewAnniversaryCoupon,
  previewProductPrice,
  CAREER_SUPPORT,
  CORPORATE_COURSES,
  COHORT_TEAM_CAPSTONE,
  CORPORATE_FAQ,
  CORPORATE_PRODUCTS,
  TRACK_SYLLABI,
  WHO_SHOULD_JOIN,
} from './corporateTrainingConfig';
import { startAnniversaryCheckout } from './anniversaryPayment';
import FaqAnswer from './FaqAnswer';
import './anniversary-campaign.css';

const INITIAL_FORM = {
  name: '',
  email: '',
  mobile: '',
  course: CORPORATE_COURSES[0].id,
  couponCode: '',
};

function validateClientForm(form) {
  if (form.name.trim().length < 2) return 'Enter your full name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email';
  const digits = form.mobile.replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid 10-digit mobile number';
  if (!form.course) return 'Select a course track';
  return null;
}

function padSeat(n) {
  return String(n).padStart(2, '0');
}

export default function AnniversaryCorporateSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [openSyllabusId, setOpenSyllabusId] = useState(TRACK_SYLLABI[0].courseId);

  const couponPreview = previewAnniversaryCoupon(form.couponCode);

  const onField = (key, value) => {
    setError('');
    setSuccess(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const pay = async (productId) => {
    setError('');
    setSuccess(null);
    const validationError = validateClientForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    const couponCheck = previewAnniversaryCoupon(form.couponCode);
    if (couponCheck.status === 'invalid' || couponCheck.status === 'expired') {
      setError(couponCheck.message);
      return;
    }

    setBusy(productId);
    try {
      const result = await startAnniversaryCheckout({
        productId,
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile.replace(/\D/g, ''),
        course: form.course,
        couponCode: form.couponCode.trim(),
      });
      const courseLabel = CORPORATE_COURSES.find((c) => c.id === form.course)?.label || form.course;
      setSuccess({
        ...result,
        email: form.email.trim(),
        courseLabel,
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      const msg = err?.message || 'Something went wrong';
      if (msg !== 'Payment cancelled') setError(msg);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section
      id="corporate-training-2027"
      className="lsh-anniv2027"
      aria-labelledby="lsh-anniv2027-heading"
    >
      <div className="lsh-anniv2027__ribbon" aria-hidden />
      <div className="lsh-anniv2027__glow lsh-anniv2027__glow--left" aria-hidden />
      <div className="lsh-anniv2027__glow lsh-anniv2027__glow--right" aria-hidden />

      <div className="lsh-anniv2027__shell">
        <header className="lsh-anniv2027__header">
          <div className="lsh-anniv2027__milestone">
            <Sparkles size={16} aria-hidden />
            <span>{ANNIVERSARY_CAMPAIGN.milestone}</span>
          </div>
          <h2 id="lsh-anniv2027-heading">{ANNIVERSARY_CAMPAIGN.headline}</h2>
          <ol className="lsh-anniv2027__track-list" aria-label="Program tracks">
            {CORPORATE_COURSES.map((course, index) => (
              <li key={course.id}>
                <span className="lsh-anniv2027__track-num">{index + 1}.</span> {course.label}
              </li>
            ))}
          </ol>
          <ul className="lsh-anniv2027__highlights" aria-label="Program highlights">
            {ANNIVERSARY_CAMPAIGN.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="lsh-anniv2027__schedule">
            {ANNIVERSARY_CAMPAIGN.schedule} · {ANNIVERSARY_CAMPAIGN.dailyTimings} ·{' '}
            {ANNIVERSARY_CAMPAIGN.trainingDays}
          </p>
          <p className="lsh-anniv2027__tagline lsh-anniv2027__tagline--solo">{ANNIVERSARY_CAMPAIGN.tagline}</p>
        </header>

        <div className="lsh-anniv2027__career">
          <h3>{CAREER_SUPPORT.title}</h3>
          <ul>
            {CAREER_SUPPORT.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="lsh-anniv2027__scholarship" aria-labelledby="lsh-anniv-scholarship-title">
          <p id="lsh-anniv-scholarship-title" className="lsh-anniv2027__scholarship-kicker">
            {ANNIVERSARY_CAMPAIGN.scholarshipHeadline}
          </p>
          <p className="lsh-anniv2027__scholarship-line">{ANNIVERSARY_CAMPAIGN.scholarshipSubline}</p>
          <p className="lsh-anniv2027__scholarship-date">
            <CalendarDays size={16} aria-hidden />
            Qualifier assessment · {ANNIVERSARY_CAMPAIGN.testDate}
          </p>
        </div>

        <div className="lsh-anniv2027__seats" aria-labelledby="lsh-anniv-seats-title">
          <p id="lsh-anniv-seats-title" className="lsh-anniv2027__seats-heading">
            {ANNIVERSARY_CAMPAIGN.batchSize} seats per track
            <span> · {ANNIVERSARY_CAMPAIGN.batchStart}</span>
          </p>
          <div className="lsh-anniv2027__seats-grid">
            <div className="lsh-anniv2027__seat-card lsh-anniv2027__seat-card--scholarship">
              <span className="lsh-anniv2027__seat-num">{padSeat(ANNIVERSARY_CAMPAIGN.qualifierSeats)}</span>
              <span className="lsh-anniv2027__seat-label">Scholarship seats</span>
              <span className="lsh-anniv2027__seat-hint">Merit-based · 100% fee scholarship</span>
            </div>
            <div className="lsh-anniv2027__seat-card">
              <span className="lsh-anniv2027__seat-num">{padSeat(ANNIVERSARY_CAMPAIGN.directSeats)}</span>
              <span className="lsh-anniv2027__seat-label">Direct enrollment</span>
              <span className="lsh-anniv2027__seat-hint">Reserved at ₹18,999</span>
            </div>
          </div>
        </div>

        <div className="lsh-anniv2027__who">
          <h3>{WHO_SHOULD_JOIN.title}</h3>
          <p className="lsh-anniv2027__who-intro">{WHO_SHOULD_JOIN.intro}</p>
          <ul>
            {WHO_SHOULD_JOIN.audience.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="lsh-anniv2027__syllabi" id="cohort-syllabi">
          <h3 className="lsh-anniv2027__syllabi-title">Track syllabi</h3>
          <p className="lsh-anniv2027__syllabi-intro">
            Review what you will learn in each track before you enroll or book the qualifier.
          </p>
          <div className="lsh-anniv2027__syllabi-team">
            <h4>{COHORT_TEAM_CAPSTONE.title}</h4>
            <FaqAnswer text={COHORT_TEAM_CAPSTONE.body} />
          </div>
          <div className="lsh-anniv2027__syllabi-tabs" role="tablist" aria-label="Choose track syllabus">
            {TRACK_SYLLABI.map((track) => (
              <button
                key={track.courseId}
                type="button"
                role="tab"
                aria-selected={openSyllabusId === track.courseId}
                aria-controls={`syllabus-panel-${track.courseId}`}
                className={
                  openSyllabusId === track.courseId
                    ? 'lsh-anniv2027__syllabi-tab lsh-anniv2027__syllabi-tab--active'
                    : 'lsh-anniv2027__syllabi-tab'
                }
                onClick={() => setOpenSyllabusId(track.courseId)}
              >
                {track.title}
              </button>
            ))}
          </div>
          {TRACK_SYLLABI.map((track) => {
            const course = CORPORATE_COURSES.find((c) => c.id === track.courseId);
            const isOpen = openSyllabusId === track.courseId;
            return (
              <div
                key={track.courseId}
                id={`syllabus-panel-${track.courseId}`}
                role="tabpanel"
                hidden={!isOpen}
                className="lsh-anniv2027__syllabus-panel"
              >
                <p className="lsh-anniv2027__prereq">
                  <strong>Prerequisites:</strong> {course?.prerequisites}
                </p>
                <div className="lsh-anniv2027__syllabus-months">
                  {track.months.map((month) => (
                    <article key={month.title} className="lsh-anniv2027__syllabus-month">
                      <h4>{month.title}</h4>
                      <ul>
                        {month.topics.map((topic) => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="lsh-anniv2027__body">
          {success?.ok ? (
            <div className="lsh-anniv2027__booked" role="status" aria-live="polite">
              <div className="lsh-anniv2027__booked-head">
                <CheckCircle2 size={28} aria-hidden />
                <h4>{BOOKING_SUCCESS_UI.title}</h4>
              </div>
              <p className="lsh-anniv2027__booked-detail">
                {success.productId === 'qualifier_test'
                  ? BOOKING_SUCCESS_UI.qualifierDetail
                  : BOOKING_SUCCESS_UI.trainingDetail}
                {success.courseLabel ? (
                  <>
                    {' '}
                    <strong>Track:</strong> {success.courseLabel}
                  </>
                ) : null}
              </p>
              {success.email ? (
                <p className="lsh-anniv2027__booked-email">
                  <strong>Confirmation sent to:</strong> {success.email}
                </p>
              ) : null}
              {success.pricing?.couponCode ? (
                <p className="lsh-anniv2027__booked-email">
                  <strong>Coupon applied:</strong> {success.pricing.discountPercent}% discount on this booking.
                </p>
              ) : null}
              <p className="lsh-anniv2027__booked-line">{BOOKING_SUCCESS_UI.emailLine}</p>
              <p className="lsh-anniv2027__booked-hint">{BOOKING_SUCCESS_UI.emailHint}</p>
              {success.duplicate ? (
                <p className="lsh-anniv2027__booked-duplicate">{BOOKING_SUCCESS_UI.duplicateNote}</p>
              ) : null}
            </div>
          ) : null}

          <div className="lsh-anniv2027__enroll" id="cohort-enrollment">
            <h3>Enrollment</h3>
            <div className="lsh-anniv2027__fields">
              <label className="lsh-anniv2027__field lsh-anniv2027__field--full">
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => onField('name', e.target.value)}
                  placeholder="As on your ID"
                  maxLength={80}
                />
              </label>
              <label className="lsh-anniv2027__field">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => onField('email', e.target.value)}
                  placeholder="your.email@example.com"
                />
              </label>
              <label className="lsh-anniv2027__field">
                Mobile
                <input
                  type="tel"
                  autoComplete="tel"
                  value={form.mobile}
                  onChange={(e) => onField('mobile', e.target.value)}
                  placeholder="+91"
                  inputMode="numeric"
                />
              </label>
              <label className="lsh-anniv2027__field lsh-anniv2027__field--full">
                Program track
                <select value={form.course} onChange={(e) => onField('course', e.target.value)}>
                  {CORPORATE_COURSES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="lsh-anniv2027__field lsh-anniv2027__field--full">
                Coupon code (optional)
                <input
                  type="text"
                  value={form.couponCode}
                  onChange={(e) => onField('couponCode', e.target.value.toUpperCase())}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={32}
                />
              </label>
              {couponPreview.status === 'valid' ||
              couponPreview.status === 'invalid' ||
              couponPreview.status === 'expired' ? (
                <p
                  className={
                    couponPreview.status === 'valid'
                      ? 'lsh-anniv2027__coupon-hint lsh-anniv2027__coupon-hint--valid'
                      : 'lsh-anniv2027__coupon-hint lsh-anniv2027__coupon-hint--bad'
                  }
                >
                  {couponPreview.status === 'valid'
                    ? `Coupon applied — ${couponPreview.percentOff}% off. Prices update below.`
                    : couponPreview.message}
                </p>
              ) : null}
            </div>

            {error ? (
              <p className="lsh-anniv2027__error" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <div className="lsh-anniv2027__plans">
            {Object.values(CORPORATE_PRODUCTS).map((product) => {
              const price = previewProductPrice(product.amountInr, couponPreview);
              const ctaLabel =
                busy === product.id
                  ? 'Processing…'
                  : `${product.cta} — ${price.label}`;
              return (
                <article key={product.id} className="lsh-anniv2027__plan">
                  <div className="lsh-anniv2027__plan-head">
                    <h4>{product.title}</h4>
                    <div className="lsh-anniv2027__plan-prices">
                      {price.originalInr ? (
                        <p className="lsh-anniv2027__plan-price lsh-anniv2027__plan-price--was">
                          {price.originalLabel}
                        </p>
                      ) : null}
                      <p className="lsh-anniv2027__plan-price">{price.label}</p>
                    </div>
                  </div>
                  <p className="lsh-anniv2027__plan-desc">{product.description}</p>
                  <button
                    type="button"
                    className={
                      product.id === 'training_direct'
                        ? 'lsh-anniv2027__plan-cta lsh-anniv2027__plan-cta--gold'
                        : 'lsh-anniv2027__plan-cta'
                    }
                    disabled={!!busy}
                    onClick={() => pay(product.id)}
                  >
                    {ctaLabel}
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        <div className="lsh-anniv2027__faq">
          <h3 className="lsh-anniv2027__faq-title">Program details</h3>
          <div className="lsh-anniv2027__faq-list">
            {CORPORATE_FAQ.map((item) => (
              <details key={item.id} className="lsh-anniv2027__faq-item">
                <summary>
                  <span>{item.question}</span>
                  <ChevronDown size={18} aria-hidden className="lsh-anniv2027__faq-chevron" />
                </summary>
                <FaqAnswer text={item.answer} />
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}