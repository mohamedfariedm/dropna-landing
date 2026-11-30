"use client";

import { CaptainCard, type CaptainCardData } from "./CaptainCard";

type CaptainsCardsProps = {
  cards: CaptainCardData[];
};

/**
 * Figma Cards 23134:6245 (AR) / 23134:6439 (EN)
 * Desktop: flex/grid gap 24, three equal columns.
 */
export function CaptainsCards({ cards }: CaptainsCardsProps) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:gap-5 md:mx-auto md:max-w-[480px] lg:mx-0 lg:max-w-none lg:grid-cols-3 lg:gap-6">
      {cards.map((card, i) => (
        <CaptainCard key={card.key} card={card} index={i} />
      ))}
    </div>
  );
}