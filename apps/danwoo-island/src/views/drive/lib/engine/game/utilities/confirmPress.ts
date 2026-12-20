const ARMED = { label: '한 번 더 눌러요', milliseconds: 4000, className: 'is-armed' } as const;

export function bindConfirmPress(button: HTMLElement, idleLabel: string, onConfirm: () => void): void {
  let disarmTimer: ReturnType<typeof setTimeout> | null = null;
  const disarm = (): void => {
    if (disarmTimer !== null) clearTimeout(disarmTimer);
    disarmTimer = null;
    button.classList.remove(ARMED.className);
    button.textContent = idleLabel;
  };
  button.addEventListener('click', () => {
    if (disarmTimer === null) {
      button.classList.add(ARMED.className);
      button.textContent = ARMED.label;
      disarmTimer = setTimeout(disarm, ARMED.milliseconds);
      return;
    }
    disarm();
    onConfirm();
  });
}
