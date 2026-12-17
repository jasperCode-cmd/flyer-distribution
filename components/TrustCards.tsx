"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const cards = [
  {
    icon: (cls: string) => (
      <svg
        className={cls}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Users / local team */}
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    title: "Local Team",
    image: "/images/why-local-team.webp",
    imagePosition: "center 45%",
    body: "We're based in Hampshire and Dorset and know every postcode. No national middlemen, just local people who care about your campaign.",
  },
  {
    icon: (cls: string) => (
      <svg
        className={cls}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Crosshair / targeted */}
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="2" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
    ),
    title: "Targeted Postcodes",
    image: "/images/car-dealership-route-bursledon.webp",
    imagePosition: "center 40%",
    body: "Tell us your target areas and we will plan a campaign that puts your leaflets in front of the right people. We work with you to focus your distribution where it counts.",
  },
  {
    icon: (cls: string) => (
      <svg
        className={cls}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Shield check / assured delivery */}
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
    title: "Tracked and Assured Delivery",
    image: "/images/leaflet-delivery-hero.webp",
    imagePosition: "center 55%",
    body: "Every round is completed by vetted, experienced distributors who confirm completion, so you can be confident your materials reached the right doors.",
  },
];

export default function TrustCards() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {/* Phones: tappable panels with a photo behind each one. One is open at
          a time; the first starts open. */}
      <div className="md:hidden flex flex-col gap-3">
        {cards.map((item, i) => {
          const open = openIndex === i;
          return (
            <div key={item.title} className="relative overflow-hidden rounded-xl shadow-sm">
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 767px) 100vw, 1px"
                className="object-cover"
                style={{ objectPosition: item.imagePosition }}
              />
              <div
                aria-hidden="true"
                className={`absolute inset-0 transition-colors duration-300 motion-reduce:transition-none ${
                  open ? "bg-[#172554]/85" : "bg-[#172554]/65"
                }`}
              />
              <h3 className="relative">
                <button
                  type="button"
                  id={`why-us-button-${i}`}
                  aria-expanded={open}
                  aria-controls={`why-us-panel-${i}`}
                  onClick={() => setOpenIndex(open ? null : i)}
                  className={`flex w-full gap-3 px-5 text-left text-white transition-[min-height,padding] duration-300 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#facc15] ${
                    open ? "min-h-[136px] items-end pt-5 pb-3" : "min-h-[84px] items-center py-4"
                  }`}
                >
                  {item.icon("w-8 h-8 shrink-0 text-white")}
                  <span className="flex-1 text-lg font-semibold leading-snug">{item.title}</span>
                  <svg
                    className={`w-6 h-6 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              </h3>
              <div
                id={`why-us-panel-${i}`}
                role="region"
                aria-labelledby={`why-us-button-${i}`}
                className="relative grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
                style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-6 text-base leading-relaxed text-blue-50">{item.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablets and up: the three cards side by side, as before. */}
      <div className="hidden md:grid md:grid-cols-3 gap-8">
      {cards.map((item, i) => (
        /* Outer wrapper handles the entrance fade-up with staggered delay */
        <div
          key={item.title}
          className={`transition-[opacity,transform] duration-500 ease-out ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`}
          style={{ transitionDelay: `${i * 130}ms` }}
        >
          {/* Inner card handles hover interactivity independently (no delay) */}
          <div className="group relative text-center p-6 rounded-lg bg-blue-50 border border-blue-100 shadow-sm hover:scale-[1.02] hover:shadow-lg transition-all duration-300 ease-out">
            {/* Top accent bar: subtle at rest, brighter on hover */}
            <div
              className="absolute top-0 left-0 right-0 h-[3px] rounded-t-lg bg-blue-200 group-hover:bg-blue-500 transition-colors duration-300"
              aria-hidden="true"
            />
            <div className="flex justify-center mb-4 mt-1">
              {item.icon("w-9 h-9 text-blue-600")}
            </div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              {item.title}
            </h3>
            <p className="text-gray-600 text-base leading-relaxed">{item.body}</p>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
