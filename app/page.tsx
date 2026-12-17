import type { Metadata } from "next";
import Link from "next/link";
import Testimonials from "@/components/Testimonials";
import StatsBar from "@/components/StatsBar";
import BrandsBar from "@/components/BrandsBar";
import ReviewBand from "@/components/ReviewBand";
import TrustCards from "@/components/TrustCards";
import StaggerGroup from "@/components/StaggerGroup";
import HeroCaseStudyTeaser from "@/components/HeroCaseStudyTeaser";
import HeroVideo from "@/components/HeroVideo";
import LeafletServices from "@/components/LeafletServices";
import HomeAreas from "@/components/HomeAreas";
import AdditionalServiceCard from "@/components/AdditionalServiceCard";
import BrowserMockup from "@/components/BrowserMockup";

export const metadata: Metadata = {
  title: "Flyer Distribution Hampshire | Local Leaflet & Flyer Delivery",
  description:
    "Reliable flyer and leaflet distribution across Hampshire and Dorset. Reach real households in Southampton, Bournemouth, Poole and Winchester.",
  alternates: {
    canonical: "https://www.flyerdistributionhampshire.co.uk",
  },
  openGraph: {
    title: "Flyer Distribution Hampshire | Local Leaflet & Flyer Delivery",
    description:
      "Reliable flyer and leaflet distribution across Hampshire and Dorset. Reach real households in Southampton, Bournemouth, Poole and Winchester.",
    url: "https://www.flyerdistributionhampshire.co.uk",
    siteName: "Flyer Distribution Hampshire",
    images: [
      {
        url: "https://images.pexels.com/photos/35110918/pexels-photo-35110918.jpeg?auto=compress&cs=tinysrgb&w=1200",
        width: 1200,
        height: 630,
        alt: "Flyer Distribution Hampshire",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Flyer Distribution Hampshire | Local Leaflet & Flyer Delivery",
    description:
      "Reliable flyer and leaflet distribution across Hampshire and Dorset. Reach real households in Southampton, Bournemouth, Poole and Winchester.",
    images: [
      "https://images.pexels.com/photos/35110918/pexels-photo-35110918.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
  },
};


// Our Google Business Profile, as in the footer and the site-wide schema.
const GOOGLE_PROFILE = "https://share.google/RVxyPi4TzXAzkt1Am";

// The blue bar after the brands: four reasons to choose us.
const sellingPoints = ["Local Hampshire and Dorset team", "Postcode targeting", "GPS tracked delivery", "Quote within 24 hours"];
const HERO_STAR = "M12 2.5l2.9 6.06 6.6.87-4.83 4.6 1.24 6.6L12 17.5l-5.91 3.13 1.24-6.6-4.83-4.6 6.6-.87L12 2.5z";

export default function HomePage() {
  return (
    <>
      {/* Hero: the drone video edge to edge behind the text, at every
          width (see HeroVideo), with no other photo. */}
      <section id="hero" className="relative bg-blue-900 text-white overflow-hidden">
        <HeroVideo>
          {/* Content */}
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            {/* Text, left-aligned in the container, at most 700px wide from
                1024px up, where the shade is darkest behind it. */}
            <div className="lg:max-w-[700px]">
              <p className="text-blue-300 text-sm font-semibold uppercase tracking-widest mb-4">
                Hampshire &amp; Dorset
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                <span className="text-yellow-400">#1</span> Tracked Flyer Distribution in Hampshire and Dorset
              </h1>
              <p className="text-blue-100 text-xl sm:text-2xl leading-relaxed mb-8">
                We deliver and track your leaflets and flyers by GPS, directly
                through letterboxes across Hampshire and Dorset, helping local
                businesses reach real customers in the right postcodes.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/quote"
                  className="inline-block bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 py-4 rounded-md text-base transition duration-200 ease-out hover:scale-105 shadow-lg"
                >
                  Get a Free Quote
                </Link>
                <Link
                  href="/case-studies"
                  className="cta-shimmer relative overflow-hidden inline-block border-2 border-white text-white hover:bg-white hover:text-blue-900 font-bold px-8 py-4 rounded-md text-base transition duration-200 ease-out hover:scale-105"
                >
                  <span className="relative z-10">See Our Case Studies</span>
                </Link>
              </div>
              {/* Our Google rating as a plain line under the buttons, linking
                  to the reviews, with a tap area at least 44px tall. */}
              <a
                href={GOOGLE_PROFILE}
                target="_blank"
                rel="noopener"
                className="mt-2 flex w-fit max-w-full min-h-11 items-center gap-2 rounded-sm text-sm text-[#dbeafe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#facc15]"
              >
                <svg role="img" aria-label="5 out of 5 stars" viewBox="0 0 120 24" className="h-3.5 w-auto fill-[#facc15] shrink-0">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <path key={i} d={HERO_STAR} transform={`translate(${i * 24} 0)`} />
                  ))}
                </svg>
                <span>Rated 5.0 on Google by local businesses</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <HeroCaseStudyTeaser />
            </div>
          </div>
        </HeroVideo>
      </section>

      <BrandsBar />

      <section aria-label="Why local businesses choose us" className="bg-[#1e3a8a] text-white">
        <ul className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-[18px] flex flex-wrap justify-center gap-x-10 gap-y-3">
          {sellingPoints.map((point) => (
            <li key={point} className="flex items-center gap-2 text-base font-bold">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-5 h-5 shrink-0 text-[#facc15]"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </section>

      <ReviewBand />

      <StatsBar />

      {/* John Lofthouse (New Arts) and Hendonis Salon are in the review band. */}
      <Testimonials exclude={["new-arts", "hendonis-salon"]} />

      {/* Trust signals */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-6 md:mb-8 md:flex md:items-end md:justify-between md:gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-blue-900">
                Why Choose Us?
              </h2>
              <p className="mt-2 text-gray-600 text-base md:text-lg">
                <span className="md:hidden">Tap a photo to open it.</span>
                <span className="hidden md:inline">Three reasons local businesses book us. Hover or tap to open one.</span>
              </p>
            </div>
            <Link
              href="/case-studies"
              className="hidden md:inline text-blue-700 hover:text-blue-900 font-semibold underline underline-offset-2 shrink-0"
            >
              See our case studies →
            </Link>
          </div>
          <TrustCards />
          <div className="mt-6 md:hidden">
            <Link
              href="/case-studies"
              className="text-blue-700 hover:text-blue-900 font-semibold underline underline-offset-2"
            >
              See our case studies →
            </Link>
          </div>
        </div>
      </section>

      {/* Services overview */}
      <LeafletServices />

      {/* Coverage areas */}
      <HomeAreas />

      {/* Additional Services */}
      <section className="bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-500 mb-2">
              More Ways We Can Help
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-blue-900 mb-3">
              Additional Services
            </h2>
            <p className="text-gray-600 max-w-xl text-lg">
              Beyond leaflet distribution, we also offer{" "}
              <Link href="/services/web-design-seo" className="text-blue-700 hover:underline font-medium">
                web design and SEO
              </Link>{" "}
              for growing your business online. And if you need something
              bigger for an event, our{" "}
              <Link href="/services/screen-hire" className="text-blue-700 hover:underline font-medium">
                mobile screen trailer hire
              </Link>{" "}
              is worth a look.
            </p>
          </div>
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <AdditionalServiceCard
              href="/services/web-design-seo"
              badge="Get Online for Less"
              title="Web Design & SEO"
              description="Get found online and turn visitors into enquiries with a fast, professional website. We handle SEO, design and delivery, managed for you from start to finish."
              chips={["Mobile-first", "SEO built in", "Managed for you"]}
              exploreLabel="Explore Web Design & SEO"
              visual={
                <div className="absolute inset-0 bg-blue-900 flex items-center justify-center">
                  <div className="scale-[0.68] transition-transform duration-500 ease-out group-hover:scale-[0.74]">
                    <BrowserMockup />
                  </div>
                </div>
              }
            />
            <AdditionalServiceCard
              href="/services/screen-hire"
              badge="Available to Hire"
              title="Mobile Screen Trailer Hire"
              description="Hire our mobile LED screen trailer for events, advertising, movies, or gaming. A bright 7m&sup2; screen mounted on a trailer, easy to set up and hard to miss."
              chips={["7m² LED screen", "Events and advertising", "Easy setup"]}
              exploreLabel="Explore Screen Hire"
              imageSrc="/Mobile%20Screen%20Trailer%20Hire.webp"
              imageAlt="Mobile LED screen trailer"
              imagePosition="center 30%"
            />
          </StaggerGroup>
          <p className="mt-8">
            <Link
              href="/services"
              className="text-blue-700 hover:text-blue-900 font-semibold text-sm underline underline-offset-2"
            >
              See all our services →
            </Link>
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-blue-900 mb-4">
            Ready to Reach More Customers?
          </h2>
          <p className="text-gray-600 max-w-lg mx-auto mb-8 leading-relaxed text-lg">
            Get in touch today for a free, no-obligation quote. Tell us your
            target area and quantity, and we'll do the rest.
          </p>
          <Link
            href="/quote"
            className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-bold px-10 py-4 rounded-md text-base transition duration-200 ease-out hover:scale-105 shadow"
          >
            Get a Free Quote
          </Link>
        </div>
      </section>

      {/* Join the team */}
      <section className="bg-blue-950 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Want to Deliver Leaflets For Us?
          </h2>
          <p className="text-blue-200 max-w-lg mx-auto mb-8 leading-relaxed text-lg">
            Earn flexible, self-employed income across Hampshire and Dorset.
            No experience needed, and quick payment agreed before every job.
          </p>
          <Link
            href="/leaflet-distribution-jobs"
            className="inline-block bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-bold px-8 py-3.5 rounded-md text-base transition duration-200 ease-out hover:scale-105 shadow"
          >
            Become a Distributor
          </Link>
        </div>
      </section>
    </>
  );
}
