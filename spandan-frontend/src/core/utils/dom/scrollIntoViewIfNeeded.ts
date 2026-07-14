export function scrollIntoViewIfNeeded(el: HTMLElement, container?: HTMLElement): void {
  const parent = container ?? el.parentElement;
  if (!parent) {
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  const elRect = el.getBoundingClientRect();
  const parentRect = parent.getBoundingClientRect();

  if (elRect.bottom > parentRect.bottom) {
    parent.scrollBy({ top: elRect.bottom - parentRect.bottom, behavior: 'smooth' });
  } else if (elRect.top < parentRect.top) {
    parent.scrollBy({ top: elRect.top - parentRect.top, behavior: 'smooth' });
  }
}
