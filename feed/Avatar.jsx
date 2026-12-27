// Round user avatar — photo if present, else a heritage-green initial tile.
export default function Avatar({ user, size = 44, className = '' }) {
  const style = { width: size, height: size };
  const name = user?.name || '';
  if (user?.photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.photo}
        alt={name}
        style={style}
        className={`shrink-0 rounded-full object-cover ring-1 ring-hairline ${className}`}
      />
    );
  }
  const initial = name.trim().charAt(0) || '👤';
  return (
    <span
      style={{ ...style, fontSize: size * 0.42 }}
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest-100 to-forest-50 font-semibold text-forest-700 ring-1 ring-forest-100 ${className}`}
    >
      {initial}
    </span>
  );
}
