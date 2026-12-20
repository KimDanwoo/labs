import { FOOTER_HEIGHT_VARIABLE } from '@app/config/footer';

export function observeFooterHeight(footer: HTMLElement) {
  const root = document.documentElement;
  const observer = new ResizeObserver(() => {
    root.style.setProperty(FOOTER_HEIGHT_VARIABLE, `${footer.offsetHeight}px`);
  });
  observer.observe(footer);

  return () => {
    observer.disconnect();
    root.style.removeProperty(FOOTER_HEIGHT_VARIABLE);
  };
}
