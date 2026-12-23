import { ShoppingBag, Utensils } from "lucide-react";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { formatPrice, localized } from "../../../lib/shop-helpers";

export interface ShopItemCardData {
  name: Record<string, string>;
  unit?: Record<string, string>;
  price?: number;
  imageUrl?: string;
  tags: string[];
}

export function ShopItemCard({
  item,
  lang,
  fallbackIcon = "bag",
}: {
  item: ShopItemCardData;
  lang: string;
  fallbackIcon?: "bag" | "utensils";
}) {
  const title = localized(item.name, lang);
  const unit = localized(item.unit, lang);
  const priceLabel = formatPrice(item.price);
  const FallbackIcon = fallbackIcon === "utensils" ? Utensils : ShoppingBag;

  return (
    <Card variant="gs" className="flex flex-col overflow-hidden p-0 sm:p-0">
      {item.imageUrl ? (
        <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
          <img
            src={item.imageUrl}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="flex aspect-[4/3] w-full items-center justify-center bg-muted text-muted-foreground"
        >
          <FallbackIcon className="h-8 w-8" />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-foreground sm:text-base">
          {title}
        </h3>
        {unit ? <p className="text-xs text-muted-foreground sm:text-sm">{unit}</p> : null}
        {priceLabel ? (
          <p className="text-sm font-semibold text-primary-text sm:text-base">{priceLabel}</p>
        ) : null}
        {item.tags.length > 0 ? (
          <div className="mt-auto flex flex-wrap gap-1 pt-1.5">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="gs-tag">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
