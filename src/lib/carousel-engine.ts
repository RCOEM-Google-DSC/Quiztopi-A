import { gsap } from "gsap";
import type { CarouselCardData } from "./carousel-config";

export interface CarouselCardInstance {
  placementEl: HTMLElement;
  entranceEl: HTMLElement;
  tiltEl: HTMLElement;
  floatEl: HTMLElement;
  frontEl: HTMLElement;
  backEl: HTMLElement;
  finalCenterX: number;
  finalCenterY: number;
  finalRotation: number;
}

export type QuickSetterFn = (val: number | string) => void;

export interface CarouselSetters {
  x: QuickSetterFn;
  y: QuickSetterFn;
  z: QuickSetterFn;
  rotY: QuickSetterFn;
  tilt: QuickSetterFn;
  frontOpacity: QuickSetterFn;
  backOpacity: QuickSetterFn;
}

export interface CarouselProxy {
  th: number;
  zc: number;
  R: number;
  p: number;
  f: number;
}

export function createCarouselEngine(
  worldEl: HTMLElement,
  allCards: CarouselCardData[]
) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isMobile = vw < 768;

  const activeCardDefs = isMobile
    ? allCards.filter((c) => c.isMobileCard)
    : allCards;

  const N = activeCardDefs.length;

  const instances: CarouselCardInstance[] = [];
  const setters: CarouselSetters[] = [];

  for (let i = 0; i < N; i++) {
    const cardDef = activeCardDefs[i];
    const placementEl = worldEl.querySelector<HTMLElement>(
      `[data-card-id="${cardDef.id}"]`
    );
    if (!placementEl) continue;

    const entranceEl = placementEl.querySelector<HTMLElement>(".card-entrance");
    const tiltEl = placementEl.querySelector<HTMLElement>(".card-tilt");
    const floatEl = placementEl.querySelector<HTMLElement>(".card-float");
    const frontEl = placementEl.querySelector<HTMLElement>(".card-front");
    const backEl = placementEl.querySelector<HTMLElement>(".card-back");

    if (!entranceEl || !tiltEl || !floatEl || !frontEl || !backEl) continue;

    const rect = placementEl.getBoundingClientRect();
    const finalCenterX = rect.left + rect.width / 2;
    const finalCenterY = rect.top + rect.height / 2;

    instances.push({
      placementEl,
      entranceEl,
      tiltEl,
      floatEl,
      frontEl,
      backEl,
      finalCenterX,
      finalCenterY,
      finalRotation: cardDef.finalRotation,
    });

    setters.push({
      x: gsap.quickSetter(entranceEl, "x", "px") as QuickSetterFn,
      y: gsap.quickSetter(entranceEl, "y", "px") as QuickSetterFn,
      z: gsap.quickSetter(entranceEl, "z", "px") as QuickSetterFn,
      rotY: gsap.quickSetter(entranceEl, "rotationY", "deg") as QuickSetterFn,
      tilt: gsap.quickSetter(tiltEl, "rotation", "deg") as QuickSetterFn,
      frontOpacity: gsap.quickSetter(frontEl, "opacity") as QuickSetterFn,
      backOpacity: gsap.quickSetter(backEl, "opacity") as QuickSetterFn,
    });
  }

  const cardCount = instances.length;
  const TH_END = -330;
  const m = instances.map((_, i) => Math.round(((i * 360) / cardCount + TH_END) / 360));

  const initialR = (isMobile ? 0.3 : 0.22) * vw;
  const P: CarouselProxy = {
    th: 0,
    zc: 520,
    R: initialR,
    p: 0,
    f: 0,
  };

  const layout = () => {
    const curVw = window.innerWidth;
    const curVh = window.innerHeight;
    const q = 1 - P.p;

    const count = instances.length;
    for (let i = 0; i < count; i++) {
      const card = instances[i];
      const setter = setters[i];

      const a = (i * 360) / count + P.th;
      const r = (a * Math.PI) / 180;
      const ang = a - 360 * m[i];

      const zRing = P.zc - P.R * Math.cos(r);
      const z = q * zRing;
      const x = q * (curVw / 2 + P.R * Math.sin(r) - card.finalCenterX);
      const y = q * (curVh / 2 - card.finalCenterY);
      const rotY = q * -ang;
      const tiltRot = card.finalRotation * P.p;
      const u = Math.max(0, Math.min(1, (640 - z) / 140));
      const opacity = P.f * (u * u * (3 - 2 * u));

      setter.x(x);
      setter.y(y);
      setter.z(z);
      setter.rotY(rotY);
      setter.tilt(tiltRot);
      setter.frontOpacity(opacity);
      setter.backOpacity(opacity);
    }
  };

  const enableWillChange = () => {
    for (const card of instances) {
      card.entranceEl.style.willChange = "transform";
      card.frontEl.style.willChange = "opacity";
      card.backEl.style.willChange = "opacity";
    }
  };

  let floatTickFn: (() => void) | null = null;
  let floatObserver: IntersectionObserver | null = null;

  const startIdleFloat = () => {
    if (floatTickFn) {
      gsap.ticker.remove(floatTickFn);
      floatTickFn = null;
    }
    if (floatObserver) {
      floatObserver.disconnect();
      floatObserver = null;
    }

    const floatSetters = instances.map((card) => ({
      y: gsap.quickSetter(card.floatEl, "y", "px") as QuickSetterFn,
      rot: gsap.quickSetter(card.floatEl, "rotation", "deg") as QuickSetterFn,
    }));

    const ramp = { value: 0 };
    gsap.to(ramp, {
      value: 1,
      duration: 1.2,
      ease: "power2.inOut",
    });

    let startTime = -1;
    const count = instances.length;

    floatTickFn = () => {
      if (startTime < 0) {
        startTime = gsap.ticker.time;
      }
      const elapsed = gsap.ticker.time - startTime;
      const factor = ramp.value;

      for (let i = 0; i < count; i++) {
        const floatAmp = 6 + (i % 4) * 2;
        const floatPeriod = 5 + (i % 5) * 0.8;
        const wobble = 0.8 + (i % 3) * 0.25;

        const phase = (elapsed * 2 * Math.PI) / floatPeriod;
        const s = Math.sin(phase);

        floatSetters[i].y(-floatAmp * factor * s);
        floatSetters[i].rot(wobble * factor * s);
      }
    };

    gsap.ticker.add(floatTickFn);

    if (typeof window !== "undefined" && "IntersectionObserver" in window) {
      floatObserver = new IntersectionObserver(
        (entries) => {
          const isVisible = entries[0]?.isIntersecting;
          if (isVisible && floatTickFn) {
            gsap.ticker.add(floatTickFn);
          } else if (!isVisible && floatTickFn) {
            gsap.ticker.remove(floatTickFn);
          }
        },
        { rootMargin: "100px" }
      );
      floatObserver.observe(worldEl);
    }
  };

  const stopIdleFloat = () => {
    if (floatObserver) {
      floatObserver.disconnect();
      floatObserver = null;
    }
    if (floatTickFn) {
      gsap.ticker.remove(floatTickFn);
      floatTickFn = null;
    }
  };

  return {
    P,
    layout,
    instances,
    setters,
    enableWillChange,
    startIdleFloat,
    stopIdleFloat,
  };
}
