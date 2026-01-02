type Props = {
  active?: boolean;
};

export default function MicIcon({ active }: Props) {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"          // 🔥 FORCE WHITE
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        opacity: active ? 1 : 0.9,
        filter: active ? "drop-shadow(0 0 6px #22c55e)" : "none",
      }}
    >
      <path d="M12 1a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="18" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}
