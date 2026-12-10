export default function Avatar({ src, name = 'Dev', size = 'md', online = false }) {
  const sizes = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-24 h-24 text-2xl',
  };
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`relative inline-flex shrink-0 ${sizes[size] || sizes.md}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full rounded-full object-cover border border-[var(--border-color)] bg-[var(--bg-subtle)]"
        />
      ) : (
        <div className="w-full h-full rounded-full flex items-center justify-center font-display font-bold border border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-primary)]">
          {initials}
        </div>
      )}
      {online && (
        <span
          title="Online now"
          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#C8F63A] border-2 border-[var(--bg-card)]"
        />
      )}
    </div>
  );
}
