export function RuangCuciBrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="9"
        fill="var(--color-primary)"
      />
      <path
        d="M9 11.5C11.5 9.8 14 9.8 16 11.5C18 13.2 20.5 13.2 23 11.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9 16.5C11.5 14.8 14 14.8 16 16.5C18 18.2 20.5 18.2 23 16.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M11.5 21.5H20.5"
        stroke="var(--color-primary-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
