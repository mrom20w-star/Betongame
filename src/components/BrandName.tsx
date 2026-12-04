interface BrandNameProps {
  className?: string;
}

export function BrandName({className = ''}: BrandNameProps) {
  return (
    <span className={`font-display font-extrabold tracking-tight ${className}`}>
      <span className="text-gold">Beton</span>
      <span className="text-foreground">game</span>
    </span>
  );
}
