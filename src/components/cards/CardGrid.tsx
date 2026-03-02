import type { CardMeta } from '../../services/cardService';
import { getCardImageUrl } from '../../services/cardService';

interface CardGridProps {
  cards: CardMeta[];
  onCardClick: (id: string) => void;
}

export function CardGrid({ cards, onCardClick }: CardGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
      {cards.map((card) => (
        <CardGridItem key={card.id} card={card} onClick={() => onCardClick(card.id)} />
      ))}
    </div>
  );
}

function CardGridItem({ card, onClick }: { card: CardMeta; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="rounded-md border border-[var(--card-border)] overflow-hidden cursor-pointer transition-all duration-150 hover:border-[var(--fg)] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
    >
      <div className="h-[180px] border-b border-[var(--card-border)]">
        <img
          src={getCardImageUrl(card.id)}
          alt={card.name || '名片'}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="px-3.5 py-2.5">
        <h3 className="font-semibold text-[var(--fg)] truncate text-[13px]">
          {card.name || '未命名'}
        </h3>
        {card.company && (
          <p className="text-[12px] text-[var(--muted)] truncate">{card.company}</p>
        )}
        {card.title && (
          <p className="text-[12px] text-[var(--muted2)] truncate">{card.title}</p>
        )}
        {card.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {card.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 text-[11px] border border-[var(--card-border)] text-[var(--muted2)] rounded"
              >
                {tag}
              </span>
            ))}
            {card.tags.length > 3 && (
              <span className="px-1.5 py-0.5 text-[11px] text-[var(--muted2)]">
                +{card.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
