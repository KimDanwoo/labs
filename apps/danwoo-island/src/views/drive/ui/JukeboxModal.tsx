import { PanelHeader } from '@views/drive/ui/PanelHeader';

export function JukeboxModal() {
  return (
    <div className="js-modal modal jukebox" data-name="jukebox">
      <div className="panel panel-wide surface" role="dialog" aria-modal="true" aria-label="쥬크박스">
        <PanelHeader title="쥬크박스" />
        <section className="js-jukebox-now jukebox-now card" aria-live="polite" />
        <ul className="js-jukebox-tracks jukebox-tracks" />
      </div>
    </div>
  );
}
