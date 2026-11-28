/**
 * Hover roll: the label slides up and an identical copy rolls in from below,
 * letter by letter for Latin text, as one piece for Arabic (keeps joining intact).
 * Screen readers get the plain text once; the animated layers are hidden from them.
 * The parent must carry Tailwind's `group` class.
 */
const ARABIC = /[\u0600-\u06FF]/;

export default function RollText({ children, className = "" }: { children: string; className?: string }) {
  const arabic = ARABIC.test(children);
  const parts = arabic ? [children] : [...children];

  // Latin letters keep left-to-right order even inside an Arabic (RTL) page
  const layer = (copy: boolean) => (
    <span aria-hidden="true" dir={arabic ? undefined : "ltr"} className={`flex ${copy ? "absolute inset-0" : ""}`}>
      {parts.map((ch, i) => (
        <span
          key={i}
          className={`inline-block whitespace-pre transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            copy ? "translate-y-[105%] group-hover:translate-y-0" : "group-hover:-translate-y-[105%]"
          }`}
          style={{ transitionDelay: `${i * 16}ms` }}
        >
          {ch}
        </span>
      ))}
    </span>
  );

  return (
    <span className={`relative inline-flex overflow-hidden ${className}`}>
      <span className="sr-only">{children}</span>
      {layer(false)}
      {layer(true)}
    </span>
  );
}
