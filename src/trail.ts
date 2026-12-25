// Short tyre sparks follow the pointer. The browser draws the actual cursor
// so its tip stays on the target even while the 3D scene is loading.
export function setupTrail() {
  const enabled = matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
  );
  let detach: (() => void) | undefined;
  function update() {
    detach?.();
    detach = enabled.matches ? attachTrail() : undefined;
  }
  enabled.addEventListener("change", update);
  update();
}

function attachTrail() {
  const layer = document.createElement("div");
  layer.className = "tyre-sparks";
  layer.setAttribute("aria-hidden", "true");
  const sparks = Array.from({ length: 18 }, () => {
    const spark = document.createElement("i");
    layer.append(spark);
    return spark;
  });
  document.body.append(layer);

  let previous: { x: number; y: number } | undefined;
  let index = 0;
  function reset() {
    previous = undefined;
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || event.buttons) return reset();
    const x = event.clientX;
    const y = event.clientY;
    const start = previous;
    if (!start || Math.hypot(x - start.x, y - start.y) > 200) {
      previous = { x, y };
      return;
    }
    const dx = x - start.x;
    const dy = y - start.y;
    const distance = Math.hypot(dx, dy);
    const count = Math.min(10, Math.floor(distance / 10));
    if (!count) return;
    const angle = Math.atan2(dy, dx);
    for (let i = 0; i < count; i++) {
      const spark = sparks[index];
      index = (index + 1) % sparks.length;
      const left = start.x + dx * i / count;
      const top = start.y + dy * i / count;
      const position = `translate(${left}px, ${top}px) rotate(${angle}rad)`;
      spark.getAnimations().forEach(animation => animation.cancel());
      spark.animate(
        [
          { opacity: 0.95, transform: position },
          { opacity: 0, transform: position + " scale(0.1, 0.25)" },
        ],
        { duration: 210, easing: "ease-out" },
      );
    }
    previous = { x, y };
  }
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("blur", reset);
  document.documentElement.addEventListener("pointerleave", reset);
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("blur", reset);
    document.documentElement.removeEventListener("pointerleave", reset);
    layer.remove();
  };
}
