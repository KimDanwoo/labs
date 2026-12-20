import type { JukeboxTrack } from '@views/drive/lib/engine/data/worldContent';
import type { JukeboxPlayer } from '@views/drive/lib/engine/game/jukebox/jukeboxPlayer';
import type { JukeboxState, JukeboxStatus } from '@views/drive/lib/engine/game/jukebox/jukeboxTypes';
import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';
import { lineIcon } from '@views/drive/lib/engine/game/utilities/lineIcon';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

const STATUS_TEXT = {
  idle: '곡을 골라 주세요',
  loading: '불러오는 중',
  ready: '재생할 수 있어요',
  starting: '불러오는 중',
  playing: '재생 중',
  paused: '일시정지',
  error: '재생하지 못했어요. SoundCloud에서 들어 주세요',
} satisfies Record<JukeboxStatus, string>;

const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const ACTIVE_CLASS = 'is-active';
const PLAYING_CLASS = 'is-playing';

function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.round(milliseconds / MILLISECONDS_PER_SECOND);
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${Math.floor(totalSeconds / SECONDS_PER_MINUTE)}:${seconds}`;
}

function iconButton(className: string, label: string, icons: readonly string[]): HTMLButtonElement {
  const button = createElement(
    'button',
    `jukebox-button btn btn-icon ${className}`,
    icons.map((icon) => lineIcon(icon, `icon icon-${icon}`)),
  );
  button.type = 'button';
  button.setAttribute('aria-label', label);
  return button;
}

function trackItem(track: JukeboxTrack, index: number): HTMLLIElement {
  const cover = createElement('img', 'jukebox-track-cover');
  cover.src = track.artwork;
  cover.alt = '';
  cover.loading = 'lazy';
  const button = createElement('button', 'jukebox-track card', [
    cover,
    createElement('span', 'jukebox-track-title', [track.title]),
    createElement('span', 'jukebox-track-duration label', [formatDuration(track.durationMs)]),
  ]);
  button.type = 'button';
  button.dataset.index = String(index);
  return createElement('li', '', [button]);
}

export class JukeboxPanel {
  readonly #player: JukeboxPlayer;
  readonly #root: HTMLElement;
  readonly #cover = createElement('img', 'jukebox-cover');
  readonly #status = createElement('span', 'label');
  readonly #title = createElement('strong', 'jukebox-title subhead');
  readonly #progress = createElement('span', 'jukebox-progress-bar');
  readonly #toggle = iconButton('btn-primary', '재생', ['play', 'pause']);
  readonly #source = createElement('a', 'jukebox-source label', ['SoundCloud에서 듣기', lineIcon('external')]);
  readonly #items: HTMLLIElement[];
  #renderedIndex: number | null | undefined;

  constructor({ element, player }: { element: HTMLElement; player: JukeboxPlayer }) {
    this.#player = player;
    this.#root = element;
    this.#cover.alt = '';
    this.#source.target = '_blank';
    this.#source.rel = 'noopener noreferrer';
    this.#items = player.tracks.map(trackItem);
    this.#mountNowPlaying(requireElement(element, '.js-jukebox-now', HTMLElement));
    this.#mountTracks(requireElement(element, '.js-jukebox-tracks', HTMLElement));
    player.events.on('change', (state) => this.#render(state));
    this.#render(player.state);
  }

  #mountNowPlaying(container: HTMLElement): void {
    const previous = iconButton('', '이전 곡', ['previous']);
    const next = iconButton('', '다음 곡', ['next']);
    const stop = createElement('button', 'jukebox-stop btn', ['쥬크박스 끄기']);
    stop.type = 'button';
    previous.addEventListener('click', () => this.#player.previous());
    this.#toggle.addEventListener('click', () => this.#player.toggle());
    next.addEventListener('click', () => this.#player.next());
    stop.addEventListener('click', () => this.#player.stop());
    container.replaceChildren(
      createElement('div', 'jukebox-disc', [lineIcon('note'), this.#cover]),
      createElement('div', 'jukebox-meta', [
        this.#status,
        this.#title,
        createElement('span', 'jukebox-progress', [this.#progress]),
        createElement('div', 'jukebox-controls', [previous, this.#toggle, next, stop]),
        this.#source,
      ]),
    );
  }

  #mountTracks(list: HTMLElement): void {
    list.replaceChildren(...this.#items);
    list.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const index = Number(event.target.closest<HTMLElement>('.jukebox-track')?.dataset.index);
      if (Number.isInteger(index)) this.#player.select(index);
    });
  }

  #render({ status, trackIndex, progress }: JukeboxState): void {
    const track = trackIndex === null ? null : this.#player.tracks[trackIndex];
    const isPlaying = status === 'playing';
    this.#root.classList.toggle(PLAYING_CLASS, isPlaying);
    this.#status.textContent = STATUS_TEXT[status];
    this.#title.textContent = track?.title ?? `${this.#player.tracks.length}곡`;
    this.#progress.style.transform = `scaleX(${progress})`;
    this.#toggle.setAttribute('aria-label', isPlaying ? '일시정지' : '재생');
    this.#toggle.classList.toggle(PLAYING_CLASS, isPlaying);
    this.#source.hidden = !track;
    this.#cover.hidden = !track;
    if (trackIndex === this.#renderedIndex) return;
    this.#renderedIndex = trackIndex;
    if (track) {
      this.#cover.src = track.artwork;
      this.#source.href = track.url;
    }
    for (const [index, item] of this.#items.entries()) {
      const isActive = index === trackIndex;
      item.classList.toggle(ACTIVE_CLASS, isActive);
      item.firstElementChild?.setAttribute('aria-current', String(isActive));
    }
  }
}
