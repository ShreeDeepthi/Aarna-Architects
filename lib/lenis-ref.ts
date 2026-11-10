type LenisInstance = import("lenis").default;

let current: LenisInstance | null = null;

export const getLenis = () => current;
export const setLenis = (l: LenisInstance | null) => {
  current = l;
};

export function scrollToTop() {
  if (current) current.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}
