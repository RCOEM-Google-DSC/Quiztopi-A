export function shouldPlayCarouselIntro(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  if (path !== "/" && path !== "") return false;
  if (window.location.hash) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.location.search.includes("intro=1")) return true;
  try {
    return sessionStorage.getItem("qc_intro") !== "1";
  } catch {
    return false;
  }
}

export function markCarouselIntroPlayed(): void {
  try {
    sessionStorage.setItem("qc_intro", "1");
  } catch {}
}

export function onCarouselIntroDone(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("carousel-intro-done", handler);
  return () => window.removeEventListener("carousel-intro-done", handler);
}

export function notifyCarouselIntroDone(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("carousel-intro-done"));
  }
}
