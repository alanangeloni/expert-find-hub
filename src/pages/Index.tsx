import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AdvisorCard } from "@/components/advisors/AdvisorCard";
import { getAllAdvisors, sortPhotoFirst } from "@/services/advisorsService";
import { useShuffleSeed } from "@/hooks/useShuffleSeed";
import { SPECIALTY_GROUPS } from "@/constants/specialties";
import { Seo } from "@/components/seo/Seo";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/* --------------------------- Featured advisors --------------------------- */
const FeaturedAdvisors = () => {
  const { data: all, isLoading: loading } = useQuery({ queryKey: ["all-advisors"], queryFn: getAllAdvisors });
  const shuffleSeed = useShuffleSeed();
  const advisors = sortPhotoFirst(all || [], shuffleSeed).filter((a) => a.headshot_url).slice(0, 6);

  if (loading) {
    return (
      <div className="home-featured__grid">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="home-featured__skeleton" />
        ))}
      </div>
    );
  }

  if (!advisors.length) return null;

  return (
    <div className="home-featured__grid">
      {advisors.map((a) => (
        <AdvisorCard key={a.id} advisor={a} />
      ))}
    </div>
  );
};

const SpecialtyGrid = () => {
  const { data: advisors = [] } = useQuery({ queryKey: ["all-advisors"], queryFn: getAllAdvisors });

  return (
    <div className="home-specialties__grid">
      {SPECIALTY_GROUPS.map((group, i) => {
        const tones = ["green", "blue", "orange"] as const;
        const tone = tones[i % 3];
        const count = advisors.filter((a) =>
          (a.advisor_services || []).some((s) => group.values.includes(s))
        ).length;
        return (
          <Link
            key={group.label}
            className={`home-specialty home-specialty--${tone}`}
            to={`/advisors?specialty=${encodeURIComponent(group.label)}`}
          >
            <span className="home-specialty__name">{group.label}</span>
            <span className="home-specialty__count">
              {count} advisor{count !== 1 ? "s" : ""}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </span>
          </Link>
        );
      })}
    </div>
  );
};

const FAQS = [
  {
    q: "How much does it cost to get matched?",
    a: "Nothing. Searching the directory and getting matched with advisors is completely free for you. Advisors pay to be listed, and that never affects how we rank or display them.",
  },
  {
    q: "What does fiduciary actually mean?",
    a: "A fiduciary is legally required to put your interests ahead of their own. Each advisor profile shows whether that advisor reports fiduciary status, so you can check it before you reach out.",
  },
  {
    q: "How are advisors screened?",
    a: "Advisors submit their own profile details, and we review listings before they appear. We show what each advisor reports and do not independently certify credentials. You should always confirm details on the SEC's Investment Adviser Public Disclosure database before engaging anyone.",
  },
  {
    q: "Do I need a minimum amount of money?",
    a: "No. Many advisors in the directory work with clients who are just getting started, and you can filter by minimum asset requirement.",
  },
  {
    q: "What happens after I reach out?",
    a: "You'll schedule a free intro call. There is no obligation. Talk to as many advisors as you like before deciding.",
  },
];

/* --------------------------------- Page --------------------------------- */
const HomePage = () => {
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/advisors?search=${encodeURIComponent(q)}` : "/advisors");
  };

  return (
    <div className="home page-enter">
      {/* Hero */}
      <section className="home-hero">
        <div className="home-hero__bg" aria-hidden="true">
          <div className="home-hero__orb home-hero__orb--1" />
          <div className="home-hero__orb home-hero__orb--2" />
          <div className="home-hero__grid" />
        </div>
        <div className="dcontainer home-hero__content">
          <div className="home-hero__eyebrow">
            <span className="home-hero__eyebrow-dot" />
            Zero commissions. Real matches.
          </div>
          <h1 className="home-hero__title">
            Achieve your Financial Goals
            <br />
            <span className="home-hero__title-serif">with a Financial Professional</span>
          </h1>
          <p className="home-hero__subtitle">
            Find a financial advisor for retirement, investing, tax and estate planning. Compare
            specialties, fees and credentials, or get matched free based on your goals.
          </p>

          <form className="home-hero__search" onSubmit={handleSearch}>
            <div className="home-hero__search-field">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="search"
                placeholder="Try “retirement,” “tax planning,” or a name…"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                aria-label="Search advisors"
              />
            </div>
            <button type="submit" className="btn btn--primary btn--lg">
              Search advisors
            </button>
          </form>

          <div className="home-hero__chips">
            <span className="home-hero__chips-label">Popular:</span>
            <div className="home-hero__chips-row">
              {["Retirement Planning", "Tax Planning", "Estate/Trust Planning", "Small Business Planning"].map((s) => (
                <Link key={s} className="home-hero__chip" to={`/advisors?specialties=${encodeURIComponent(s)}`}>
                  {s}
                </Link>
              ))}
            </div>
          </div>

          <div className="home-hero__quiz-cta">
            <p>Not sure where to start?</p>
            <Link className="btn btn--green btn--lg" to="/find-a-financial-professional">
              Take the 2-min quiz
            </Link>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="home-trust">
        <div className="dcontainer home-trust__inner">
          <div className="home-trust__item">
            <strong>Reviewed</strong>
            <span>Profiles before listing</span>
          </div>
          <div className="home-trust__divider" />
          <div className="home-trust__item">
            <strong>Listed</strong>
            <span>Fiduciary status shown per profile</span>
          </div>
          <div className="home-trust__divider" />
          <div className="home-trust__item">
            <strong>$0</strong>
            <span>Cost to get matched</span>
          </div>
          <div className="home-trust__divider" />
          <div className="home-trust__item">
            <strong>Nationwide</strong>
            <span>Advisors in every state</span>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="home-how" id="how-it-works">
        <div className="dcontainer">
          <div className="home-section-header">
            <span className="keyline" />
            <p className="home-section-eyebrow">How it works</p>
            <h2>
              From first search to
              <br />
              <em>the right relationship</em>
            </h2>
            <p className="home-section-desc">
              Finding a financial advisor starts with your goals. Our free matching quiz helps you
              narrow your options, compare profiles, and request an introduction without obligation.
            </p>
          </div>

          <div className="home-how__steps">
            {[
              {
                num: "01",
                title: "Tell us what matters",
                body: "Take our quick matching quiz: goals, location, fee style, and values. Takes under two minutes.",
                color: "green" as const,
              },
              {
                num: "02",
                title: "Explore & compare",
                body: "Browse transparent profiles and compare advisors: fees, minimums, credentials, and fit.",
                color: "blue" as const,
              },
              {
                num: "03",
                title: "Connect with confidence",
                body: "Reach out directly to advisors who are accepting clients. Review each profile's credentials, fees, and fiduciary status before you talk.",
                color: "orange" as const,
              },
            ].map((step) => (
              <div key={step.num} className={`home-how__step home-how__step--${step.color}`}>
                <span className="home-how__num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>

          <div className="home-how__cta">
            <Link className="btn btn--primary btn--lg" to="/find-a-financial-professional">
              Start the matching quiz
            </Link>
          </div>
        </div>
      </section>

      {/* Featured advisors */}
      <section className="home-featured">
        <div className="dcontainer">
          <div className="home-section-header home-section-header--row">
            <div>
              <span className="keyline" />
              <p className="home-section-eyebrow">Featured advisors</p>
              <h2>
                Top-rated professionals
                <br />
                <em>ready to help</em>
              </h2>
            </div>
            <Link className="btn btn--outline btn--md" to="/advisors">
              View all advisors
            </Link>
          </div>

          <FeaturedAdvisors />
        </div>
      </section>

      {/* Specialties */}
      <section className="home-specialties">
        <div className="dcontainer">
          <div className="home-section-header">
            <span className="keyline keyline-blue" />
            <p className="home-section-eyebrow">Browse by focus</p>
            <h2>
              Expertise for every
              <br />
              <em>chapter of wealth</em>
            </h2>
          </div>

          <SpecialtyGrid />

        </div>
      </section>

      {/* Match quiz entry — Step 1 preview; full SPA at /find-a-financial-professional */}
      <section className="home-quiz" id="match">
        <div className="dcontainer">
          <div className="home-quiz__card">
            <header className="home-quiz__head">
              <div>
                <span className="home-quiz__rule" aria-hidden="true" />
                <p className="home-quiz__eyebrow">Find your match</p>
                <h2 className="home-quiz__headline">
                  A few questions. <em>The right shortlist.</em>
                </h2>
                <p className="home-quiz__lead">
                  Tell us whether you need an accountant or a financial advisor. We&apos;ll walk you
                  through six quick steps — free, private, and no obligation.
                </p>
              </div>
              <span className="home-quiz__count">Step 1 of 6</span>
            </header>
            <ol className="home-quiz__steps" aria-label="Progress">
              {[
                "Your priority",
                "What you need",
                "Your situation",
                "Financials",
                "Timing & location",
                "Your details",
              ].map((label, index) => (
                <li
                  key={label}
                  className={`home-quiz__step-pill ${index === 0 ? "is-current" : ""}`}
                >
                  <span>{index + 1}</span>
                  {label}
                </li>
              ))}
            </ol>
            <div className="home-quiz__panel">
              <p className="home-quiz__ask">What&apos;s your biggest financial priority right now?</p>
              <p className="home-quiz__hint">Pick the one that&apos;s most pressing.</p>
              <div className="home-quiz__options" role="group" aria-label="Financial priority">
                <Link
                  className="home-quiz__option"
                  to="/find-a-financial-professional?path=tax"
                >
                  <strong>Taxes &amp; accounting</strong>
                  <span>CPA, tax strategy, tax prep</span>
                </Link>
                <Link
                  className="home-quiz__option"
                  to="/find-a-financial-professional?path=wealth"
                >
                  <strong>Wealth &amp; financial planning</strong>
                  <span>Financial advisor, investing, retirement</span>
                </Link>
              </div>
            </div>
            <p className="home-quiz__promise">
              <span aria-hidden="true">✓</span>
              Free, no obligation — and we never sell your details.
            </p>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="home-why">
        <div className="dcontainer home-why__inner">
          <div className="home-why__copy">
            <span className="keyline" />
            <p className="home-section-eyebrow">Why Financial Professional</p>
            <h2>
              Advice relationships
              <br />
              <em>worth building</em>
            </h2>
            <p className="home-section-desc">
              The right advisor can change the trajectory of your financial life. We built this
              directory to make that match feel intentional, not like another lead-gen form.
            </p>
            <ul className="home-why__list">
              {[
                "See each advisor's credentials, fees, and fiduciary status",
                "Transparent fees, minimums, and specialties upfront",
                "No pay-to-play rankings, ever",
                "Compare advisors before you commit",
              ].map((item) => (
                <li key={item}>
                  <span className="home-why__check" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <a className="btn btn--green btn--lg" href="/find-a-financial-professional">
              Start matching
            </a>
          </div>

          <div className="home-why__cards">
            <div className="home-why__card home-why__card--1">
              <span className="badge badge--green badge--sm">Fiduciary status</span>
              <h3>Check it per profile</h3>
              <p>
                Each advisor profile shows whether that advisor reports fiduciary status, so you
                know what standard applies before you reach out.
              </p>
            </div>
            <div className="home-why__card home-why__card--2">
              <span className="badge badge--blue badge--sm">Transparent</span>
              <h3>No hidden agendas</h3>
              <p>
                See fee structures, asset minimums, and credentials before you ever schedule a call.
                Clarity from the first click.
              </p>
            </div>
            <div className="home-why__card home-why__card--3">
              <span className="badge badge--orange badge--sm">Human</span>
              <h3>Match on more than AUM</h3>
              <p>
                Filter by specialty, values, and life stage, because fit is about more than
                portfolio size.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="home-faq">
        <div className="dcontainer">
          <div className="home-section-header">
            <span className="keyline keyline-orange" />
            <p className="home-section-eyebrow">Questions</p>
            <h2>
              Everything you might
              <br />
              <em>be wondering</em>
            </h2>
          </div>

          <Accordion type="single" collapsible className="home-faq__list">
            {FAQS.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`} className="home-faq__item">
                <AccordionTrigger className="home-faq__q">{f.q}</AccordionTrigger>
                <AccordionContent className="home-faq__a">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA band */}
      <section className="home-cta">
        <div className="dcontainer home-cta__inner">
          <div className="home-cta__text">
            <h2>Ready to find your advisor?</h2>
            <p>Take the quiz or browse the directory. Either way, matching is free.</p>
          </div>
          <div className="home-cta__actions">
            <Link className="btn btn--green btn--lg" to="/find-a-financial-professional">
              Take the quiz
            </Link>
            <Link className="btn btn--outline btn--lg home-cta__secondary" to="/advisors">
              Search advisors
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const Index = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Financial Professional",
    url: "https://financialprofessional.com/",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://financialprofessional.com/advisors?search={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <Seo
        title="Find a Financial Advisor | Financial Professional"
        description="Find a financial advisor for retirement, investing, tax and estate planning. Compare specialties, fees and credentials, or get matched free with our quiz."
        structuredData={structuredData}
        canonicalUrl="https://financialprofessional.com/"
      />
      <HomePage />
    </>
  );
};

export default Index;
