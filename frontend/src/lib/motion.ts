/** Small movements that CSS alone cannot do. All of them do nothing when the visitor's device asks for less motion. */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Points at something that still needs an answer */
export function shake(el: Element | null) {
  if (!calm()) el?.animate({ transform: ["none", "translateX(-7px)", "translateX(6px)", "translateX(-4px)", "translateX(2px)", "none"] }, { duration: 380, easing: "ease-out" });
}

/** Sends a copy of the tee to the bag icon in an arc, then nudges the icon */
export function flyToBag(picture: Element | null, button: Element | null) {
  // Laptops and phones each have a bag icon, and only one of them is on screen
  const bag = [...document.querySelectorAll<HTMLElement>("[data-bag]")].find((b) => b.offsetWidth > 0);
  const tee = picture?.querySelector("svg");
  if (!bag || !tee || !button || calm()) return;
  const nudge = () => bag.animate({ transform: ["none", "scale(1.32) rotate(-8deg)", "scale(0.94) rotate(4deg)", "none"] }, { duration: 420, easing: "ease-out" });

  const box = picture!.getBoundingClientRect();
  const onScreen = box.bottom > 160 && box.top < innerHeight - 160;
  const from = onScreen ? box : button.getBoundingClientRect(); // on a phone the picture may be scrolled away
  const to = bag.getBoundingClientRect();
  const size = onScreen ? Math.min(box.width * 0.8, 420) : 110;
  const x = from.left + from.width / 2, y = from.top + from.height / 2;
  const dx = to.left + to.width / 2 - x, dy = to.top + to.height / 2 - y;

  const outer = document.createElement("div");
  const inner = document.createElement("div");
  outer.setAttribute("aria-hidden", "true");
  outer.style.cssText = `position:fixed;z-index:60;pointer-events:none;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
  inner.style.cssText = "width:100%;height:100%;filter:drop-shadow(0 18px 24px rgb(0 0 0 / .55))";
  const copy = tee.cloneNode(true) as SVGElement;
  copy.setAttribute("class", "size-full");
  inner.append(copy);
  outer.append(inner);
  document.body.append(outer);
  const duration = 760;
  outer.animate({ transform: ["none", `translateX(${dx}px)`] }, { duration, easing: "cubic-bezier(.45,.05,.6,1)", fill: "forwards" });
  inner.animate([{ transform: "none" }, { transform: `translateY(${dy * 0.12 - 50}px) scale(.55)`, offset: 0.38 }, { transform: `translateY(${dy}px) scale(${28 / size})`, opacity: 0.7 }], { duration, easing: "ease-in-out", fill: "forwards" });
  setTimeout(() => { outer.remove(); nudge(); }, duration);
}
