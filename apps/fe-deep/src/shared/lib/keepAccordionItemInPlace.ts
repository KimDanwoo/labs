import { ACCORDION_CONTENT_SELECTOR } from '@shared/config/cardAccordion';

function isAccordionAnimating(root: Element) {
  return [...root.querySelectorAll(ACCORDION_CONTENT_SELECTOR)].some((content) => content.getAnimations().length > 0);
}

export function keepAccordionItemInPlace(item: Element, root: Element) {
  const anchoredTop = item.getBoundingClientRect().top;

  const correctDrift = () => {
    window.scrollBy({ top: item.getBoundingClientRect().top - anchoredTop, behavior: 'instant' });
    if (isAccordionAnimating(root)) requestAnimationFrame(correctDrift);
  };

  requestAnimationFrame(correctDrift);
}
