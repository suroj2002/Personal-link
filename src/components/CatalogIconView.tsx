import type { CatalogIcon } from "@/data/catalog";

interface CatalogIconViewProps {
  icon: CatalogIcon;
  className?: string;
}

/**
 * Katalogdagi brend ikonkalarini chizuvchi universal komponent.
 * - fill: to'ldirilgan SVG pathlar
 * - stroke: chiziqli SVG pathlar
 * - text: qisqa monogramma (masalan, Up, K, FL, Bē)
 */
export default function CatalogIconView({ icon, className = "size-5" }: CatalogIconViewProps) {
  if (icon.type === "text") {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center font-bold leading-none tracking-tight select-none ${className}`}
      >
        {icon.text}
      </span>
    );
  }

  if (icon.type === "stroke") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        {icon.paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {icon.paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
