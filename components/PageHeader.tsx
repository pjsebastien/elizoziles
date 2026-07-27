export function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative border-b border-line bg-sab pt-28 pb-14 md:pt-36 md:pb-16">
      <div className="u-container max-w-3xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="font-display text-4xl leading-[1.05] md:text-[3.25rem]">{title}</h1>
        {subtitle && <p className="mt-4 max-w-prose text-lg leading-relaxed text-vanille">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
