export function Stars({ value }: { value: number }) {
  return (
    <span
      aria-label={`${value} stars`}
      style={{ color: "#c27d2a", letterSpacing: 1, fontSize: 12 }}
    >
      {"★★★★★".slice(0, Math.floor(value))}
      {value % 1 ? "☆" : ""}
      <span style={{ color: "#d9d3c7" }}>{"★★★★★".slice(0, 5 - Math.ceil(value))}</span>
    </span>
  );
}

export function Heart({ filled }: { filled: boolean }) {
  return (
    <svg
      width="14"
      height="13"
      viewBox="0 0 14 13"
      fill={filled ? "#ba1a1a" : "none"}
      aria-hidden
    >
      <path
        d="M7 12S1.2 8.2 1.2 4.6A2.7 2.7 0 0 1 7 3.2 2.7 2.7 0 0 1 12.8 4.6C12.8 8.2 7 12 7 12Z"
        stroke={filled ? "#ba1a1a" : "#021126"}
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function BagIcon() {
  return (
    <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden>
      <path d="M3 5V4a4 4 0 0 1 8 0v1" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M1.5 5.5h11l-.7 8.2a1 1 0 0 1-1 .8H3.2a1 1 0 0 1-1-.8L1.5 5.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}
