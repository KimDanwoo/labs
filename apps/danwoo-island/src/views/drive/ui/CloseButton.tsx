import { LineIcon } from '@views/drive/ui/LineIcon';

interface CloseButtonProps {
  className?: string;
}

export function CloseButton({ className = 'btn btn-icon' }: CloseButtonProps) {
  return (
    <button type="button" className={`js-close close ${className}`} aria-label="닫기">
      <LineIcon name="close" />
      <kbd className="close-key keycap">A</kbd>
    </button>
  );
}
