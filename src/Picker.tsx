// A dropdown in the site's own style, for the season and the team. It works like the browser's own:
// arrows, Home, End, Enter, Space, Escape, or the first letters of a name.
import { type KeyboardEvent, useEffect, useRef, useState } from "react";

type Option = { value: string; text: string };
type Props = { id: string; label: string; value: string; options: Option[]; onPick: (value: string) => void };

export function Picker({ id, label, value, options, onPick }: Props) {
  const chosen = Math.max(0, options.findIndex((option) => option.value === value));
  const [open, setOpen] = useState(false);
  /** The option that Enter would pick. The keyboard stays on the box itself. */
  const [active, setActive] = useState(chosen);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  // Only the list scrolls to the option, never the page.
  useEffect(() => {
    const item = list.current?.children[active] as HTMLElement | undefined;
    if (!open || !item) return;
    const box = list.current!, above = item.offsetTop - 8, below = item.offsetTop + item.offsetHeight + 8;
    if (above < box.scrollTop) box.scrollTop = above;
    else if (below > box.scrollTop + box.clientHeight) box.scrollTop = below - box.clientHeight;
  }, [open, active]);

  const show = () => { setActive(chosen); setOpen(true); };
  const pick = (i: number) => {
    setOpen(false);
    if (i !== chosen) onPick(options[i]!.value);
  };

  /** The next name that starts with what was just typed. The same letter again goes one further. */
  const find = (key: string, now: number) => {
    const text = now - typed.current.at < 600 ? typed.current.text + key.toLowerCase() : key.toLowerCase();
    typed.current = { text, at: now };
    const same = [...text].every((letter) => letter === text[0]);
    const start = (open ? active : chosen) + (same ? 1 : 0);
    const order = options.map((_, i) => (start + i) % options.length);
    return order.find((i) => options[i]!.text.toLowerCase().startsWith(same ? text[0]! : text));
  };

  const onKey = (event: KeyboardEvent) => {
    const { key } = event;
    if (event.ctrlKey || event.metaKey || event.altKey || key === "Tab") return;
    const spelling = key === " " && event.timeStamp - typed.current.at < 600;
    const moves: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 };
    if (key === "Escape") setOpen(false);
    else if (key === "Enter" || (key === " " && !spelling)) {
      if (open) pick(active); else show();
    } else if (key in moves) {
      if (open) setActive(Math.min(options.length - 1, Math.max(0, moves[key]!))); else show();
    } else if (key.length === 1) {
      const found = find(key, event.timeStamp);
      setOpen(true);
      setActive(found ?? (open ? active : chosen));
    } else return;
    event.preventDefault();
  };

  return (
    <div className="picker">
      <div id={id} className="picker-box" role="combobox" tabIndex={0} aria-label={label} aria-haspopup="listbox"
        aria-expanded={open} aria-controls={`${id}-list`} aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey} onBlur={() => setOpen(false)}>
        <span>{options[chosen]?.text}</span>
      </div>
      {/* A press in the list must not take the keyboard away from the box, because that shuts it. */}
      <ul id={`${id}-list`} ref={list} role="listbox" aria-label={label} className={open ? "open" : undefined}
        onMouseDown={(event) => event.preventDefault()}>
        {options.map((option, i) => (
          <li key={option.value} id={`${id}-${i}`} role="option" aria-selected={i === chosen} className={i === active ? "active" : undefined}
            onMouseMove={() => setActive(i)} onClick={() => pick(i)}>
            {option.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
