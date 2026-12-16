/** A 36px tile that shows a picture when one exists and initials when it does not. */
export default function Thumb({
  src,
  label,
  size = 36,
  radius,
  className = '',
}: {
  src?: string;
  label: string;
  size?: number;
  radius?: number;
  className?: string;
}) {
  const initials = label
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const style = { width: size, height: size, borderRadius: radius ?? Math.round(size * 0.28) };

  if (src) {
    return <img className={`thumb ${className}`} style={style} src={src} alt="" width={size} height={size} loading="lazy" />;
  }
  return (
    <span className={`thumb thumb-initials ${className}`} style={style} aria-hidden="true">
      {initials}
    </span>
  );
}
