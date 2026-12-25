import { gsap } from "gsap";

// A navbar trip uses native document positions, omitting the intervals where
// the car would be parked for reading. Manual scrolling keeps every interval.
export function lapNavigation(work: HTMLElement, route: () => number[], refresh: () => void) {
  const nav = document.querySelector("header nav")!;
  let trip: gsap.core.Tween | undefined;
  let inputs: AbortController | undefined;

  function cancel() {
    if (!trip) return;
    trip.kill();
    trip = undefined;
    inputs?.abort();
    work.classList.remove("travelling");
    refresh();
  }

  function navigate(event: Event) {
    if (!(event instanceof MouseEvent) || event.defaultPrevented || event.button ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    cancel();
    const start = scrollY;
    // The garage translates up during the overlap. Its wrapper stays put.
    const anchor = target.id === "garage" ? target.parentElement! : target;
    const destination = () => anchor.getBoundingClientRect().top + scrollY;
    const end = destination();
    const anchors = route();
    const skips: [number, number][] = [];
    let length = end - start;
    if (target !== work) {
      for (let i = 1; i < anchors.length - 1; i += 2) {
        const from = Math.max(start, anchors[i]);
        const to = Math.min(end, anchors[i + 1]);
        if (to > from) {
          skips.push([from, to]);
          length -= to - from;
        }
      }
    }
    inputs = new AbortController();
    for (const name of ["wheel", "pointerdown", "touchstart", "keydown", "popstate", "hashchange"]) {
      window.addEventListener(name, cancel, { passive: true, signal: inputs.signal });
    }
    work.classList.add("travelling");
    const travel = { distance: 0 };
    trip = gsap.to(travel, {
      distance: length,
      duration: gsap.utils.clamp(1.15, 3.6, 0.85 + length / innerHeight * 0.36),
      ease: "power1.inOut",
      onUpdate() {
        let top = start + travel.distance;
        for (const [from, to] of skips) if (top >= from) top += to - from;
        window.scrollTo({ top, behavior: "instant" });
      },
      onComplete() {
        window.scrollTo({ top: destination(), behavior: "instant" });
        if (location.hash !== link.hash) history.pushState(null, "", link.hash);
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
        cancel();
      },
    });
  }
  nav.addEventListener("click", navigate);
  return () => {
    nav.removeEventListener("click", navigate);
    cancel();
  };
}
