"use client";

import Image from "next/image";
import { useState } from "react";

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
  // Phones: one panel open at a time, and all can be closed. Desktop: one is
  // always open, chosen by hover, focus or tap.
  const [phoneOpen, setPhoneOpen] = useState<number | null>(0);
  const [deskOpen, setDeskOpen] = useState(0);

  return (
    <div>
      {/* Phones: tall photo strips. The open one shows its photo with a navy
          caption box; the closed ones are slim strips with a plus. */}
      <div className="md:hidden flex flex-col gap-2.5">
        {cards.map((item, i) => {
          const open = phoneOpen === i;
          return (
            <div
              key={item.title}
              className="relative overflow-hidden rounded-2xl bg-[#172554] transition-[height] duration-500 ease-out motion-reduce:transition-none"
              style={{ height: open ? 390 : 88 }}
            >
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
                  open ? "bg-[#172554]/10" : "bg-[#172554]/70"
                }`}
              />
              <h3 className="absolute inset-0 m-0">
                <button
                  type="button"
                  id={`why-us-button-${i}`}
                  aria-expanded={open}
                  aria-controls={`why-us-panel-${i}`}
                  onClick={() => setPhoneOpen(open ? null : i)}
                  className={`flex h-full w-full gap-3 px-5 text-left text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#facc15] ${
                    open ? "items-start pt-4 justify-end" : "items-center"
                  }`}
                >
                  {open ? (
                    <span className="sr-only">{item.title}, close</span>
                  ) : (
                    <>
                      {item.icon("w-7 h-7 shrink-0 text-white")}
                      <span className="flex-1 text-lg font-bold leading-snug">{item.title}</span>
                      <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </>
                  )}
                </button>
              </h3>
              <div
                id={`why-us-panel-${i}`}
                role="region"
                aria-labelledby={`why-us-button-${i}`}
                hidden={!open}
                className="pointer-events-none absolute left-3.5 right-3.5 bottom-3.5 rounded-xl bg-[#172554] px-5 py-4"
              >
                <p className="flex items-center gap-2.5 text-white text-xl font-bold leading-tight">
                  {item.icon("w-6 h-6 shrink-0 text-yellow-400")}
                  {item.title}
                </p>
                <p className="mt-2 text-blue-100 text-base leading-relaxed">{item.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablets and desktop: photo panels side by side. The open one is wide,
          with a navy caption box; the others are narrow strips with the title
          running upwards. Hover, focus or tap opens one. */}
      <div className="hidden md:flex gap-3 h-[460px]">
        {cards.map((item, i) => {
          const open = deskOpen === i;
          return (
            <button
              key={item.title}
              type="button"
              aria-expanded={open}
              aria-controls={`why-us-desk-${i}`}
              onClick={() => setDeskOpen(i)}
              onMouseEnter={() => setDeskOpen(i)}
              onFocus={() => setDeskOpen(i)}
              className="group relative min-w-0 overflow-hidden rounded-2xl bg-[#172554] text-left transition-[flex-grow] duration-[600ms] ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#facc15]"
              style={{ flexGrow: open ? 5 : 1, flexBasis: 0 }}
            >
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(min-width: 768px) 70vw, 1px"
                className="object-cover"
                style={{ objectPosition: item.imagePosition }}
              />
              <span
                aria-hidden="true"
                className={`absolute inset-0 transition-[background-color] duration-300 motion-reduce:transition-none ${
                  open ? "bg-linear-to-b from-transparent from-35% to-[#172554]/55" : "bg-[#172554]/72"
                }`}
              />
              {/* Closed: icon at the top, title running upwards */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 inset-y-6 flex flex-col items-center justify-between text-white transition-opacity duration-300 motion-reduce:transition-none ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              >
                {item.icon("w-7 h-7 text-white")}
                <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-xl font-bold">{item.title}</span>
              </span>
              {/* Open: the caption box */}
              <span
                id={`why-us-desk-${i}`}
                className={`absolute left-6 bottom-6 max-w-[440px] rounded-2xl bg-[#172554] px-6 py-5 shadow-xl transition-opacity duration-300 motion-reduce:transition-none ${
                  open ? "opacity-100 delay-200" : "opacity-0 invisible"
                }`}
              >
                <span className="flex items-center gap-3 text-white text-2xl font-bold leading-tight">
                  {item.icon("w-7 h-7 shrink-0 text-yellow-400")}
                  {item.title}
                </span>
                <span className="mt-2.5 block text-blue-100 text-[17px] leading-relaxed">{item.body}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
