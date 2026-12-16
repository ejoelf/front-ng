import "./Select.css";
import { Children, Fragment, isValidElement, useEffect, useId, useRef, useState } from "react";

// Reemplazo del <select> nativo con el estilo de la web.
// Se usa igual que un <select>: <Select value onChange>{<option .../>}</Select>
// onChange recibe un objeto con e.target.value, como el nativo.

function flattenOptions(children, out = []) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) return flattenOptions(child.props.children, out);
    if (child.type === "option") {
      const label = Children.toArray(child.props.children).join("");
      const value = child.props.value !== undefined ? String(child.props.value) : label;
      out.push({ value, label, disabled: !!child.props.disabled });
    } else if (child.type === "optgroup") {
      flattenOptions(child.props.children, out);
    }
  });
  return out;
}

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const Check = () => (
  <svg className="ngsCheck" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

export default function Select({
  value,
  defaultValue,
  onChange,
  children,
  disabled = false,
  className = "",
  style,
  name,
  id,
  placeholder = "Elegí…",
  ...rest
}) {
  const options = flattenOptions(children);
  const listId = useId();
  const [inner, setInner] = useState(defaultValue !== undefined ? String(defaultValue) : options[0]?.value ?? "");
  const current = value !== undefined && value !== null ? String(value) : inner;
  const selIndex = options.findIndex((o) => o.value === current);

  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [act, setAct] = useState(selIndex);
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector(".act");
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [open, act]);

  function openList() {
    if (disabled) return;
    const r = wrapRef.current?.getBoundingClientRect();
    setUp(!!r && window.innerHeight - r.bottom < 280 && r.top > 280);
    setAct(selIndex >= 0 ? selIndex : 0);
    setOpen(true);
  }

  function pick(i) {
    const o = options[i];
    if (!o || o.disabled) return;
    if (value === undefined) setInner(o.value);
    onChange?.({ target: { value: o.value, name }, currentTarget: { value: o.value, name } });
    setOpen(false);
    btnRef.current?.focus();
  }

  function onKeyDown(e) {
    const keys = ["ArrowDown", "ArrowUp", "Enter", " ", "Escape", "Tab", "Home", "End"];
    if (!keys.includes(e.key)) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === "Tab" || e.key === "Escape") return setOpen(false);
    e.preventDefault();
    const n = options.length;
    if (e.key === "ArrowDown") setAct((a) => Math.min(n - 1, a + 1));
    if (e.key === "ArrowUp") setAct((a) => Math.max(0, a - 1));
    if (e.key === "Home") setAct(0);
    if (e.key === "End") setAct(n - 1);
    if (e.key === "Enter" || e.key === " ") pick(act);
  }

  const label = selIndex >= 0 ? options[selIndex].label : placeholder;

  return (
    <div
      ref={wrapRef}
      className={`ngs ${open ? "open" : ""} ${up ? "up" : ""} ${disabled ? "disabled" : ""} ${className}`}
      style={style}
    >
      <button
        ref={btnRef}
        type="button"
        id={id}
        className="ngsBtn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        {...rest}
      >
        <span className={selIndex < 0 ? "ngsPlaceholder" : ""}>{label}</span>
        <Chevron />
      </button>
      {name ? <input type="hidden" name={name} value={current} /> : null}
      <ul ref={listRef} id={listId} className="ngsList" role="listbox">
        {options.map((o, i) => (
          <li
            key={`${o.value}-${i}`}
            role="option"
            aria-selected={i === selIndex}
            aria-disabled={o.disabled || undefined}
            className={`ngsOpt ${i === selIndex ? "sel" : ""} ${i === act ? "act" : ""}`}
            onMouseEnter={() => setAct(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(i)}
          >
            <span>{o.label}</span>
            <Check />
          </li>
        ))}
      </ul>
    </div>
  );
}
