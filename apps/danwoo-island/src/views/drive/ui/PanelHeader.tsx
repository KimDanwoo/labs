import { CloseButton } from '@views/drive/ui/CloseButton';

interface PanelHeaderProps {
  title: string;
}

export function PanelHeader({ title }: PanelHeaderProps) {
  return (
    <header className="panel-header">
      <h2 className="panel-title">{title}</h2>
      <CloseButton />
    </header>
  );
}
