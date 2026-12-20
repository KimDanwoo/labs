import gsap from 'gsap';
import { Howl, Howler } from 'howler';
import * as THREE from 'three/webgpu';

import { worldAsset } from '@views/drive/config/worldAsset';
import { registerAmbients } from '@views/drive/lib/engine/game/ambientSounds';
import {
  CAMERA_DEPTH_SCALE,
  EARSHOT_MARGIN,
  IS_IOS,
  LAZY_SOUND_RULES,
  MAX_PARALLEL_LOADS,
  MUTE_KEY,
  MUTE_NOTICE_DURATION,
  type MusicOwner,
  RATE_RANGE,
  SONGS,
  SONG_NOTICE_DURATION,
  SONG_VOLUME,
  SOUND_SCAN_INTERVAL,
  type SoundRule,
  closestTo,
  isEagerSound,
  isIdleSound,
  matchesRule,
  muteNotice,
  nowPlayingNotice,
  scheduleIdle,
} from '@views/drive/lib/engine/game/audioConfig';
import { AudioGroup, AudioItem, type SoundHost, type SoundOptions } from '@views/drive/lib/engine/game/audioItem';
import { AudioMute } from '@views/drive/lib/engine/game/audioMute';
import { Events } from '@views/drive/lib/engine/game/events';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MusicStream } from '@views/drive/lib/engine/game/musicStream';
import { registerOneOffs } from '@views/drive/lib/engine/game/oneOffSounds';
import { Playlist } from '@views/drive/lib/engine/game/playlist';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { clamp, remapClamp } from '@views/drive/lib/engine/game/utilities/maths';
import { WORLD_CONFIG } from '@views/drive/lib/engine/worldConfig';

function isInEarshot(item: AudioItem, listener: THREE.Vector3): boolean {
  if (item.distanceFade === null) return false;
  const closest = closestTo(item.positions ?? [], listener);
  return closest !== null && closest.distance < item.distanceFade + EARSHOT_MARGIN;
}

export class Audio {
  readonly events = new Events<{ muteChange: [isMuted: boolean]; backgroundChange: [isBackground: boolean] }>();
  readonly groups = new Map<string, AudioGroup>();
  readonly mute: AudioMute;
  initiated = false;
  playlist: Playlist | null = null;
  readonly #loadQueue: AudioItem[] = [];
  #activeLoads = 0;
  musicOwner: MusicOwner = 'island';
  isBackground = false;
  #globalRate = 1;
  readonly #active = new Set<AudioItem>();
  readonly #dormant = new Set<AudioItem>();
  #pendingRules: readonly SoundRule[] = LAZY_SOUND_RULES;
  #nextScan = 0;
  readonly #soundHost: SoundHost = {
    isInitiated: () => this.initiated,
    elapsed: () => getGame().ticker.elapsed,
    createPlayer: (options) => new Howl(options),
    onPlay: (item) => this.#active.add(item),
  };

  constructor() {
    const game = getGame();
    this.mute = new AudioMute((isMuted) => this.events.trigger('muteChange', isMuted));
    this.#bindMuteControls();
    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.audio);
  }

  init(): void {
    if (this.initiated) return;
    registerAmbients(this);
    registerOneOffs(this);
    this.initiated = true;
    this.#startPlaylist();
    const items = this.#items();
    for (const item of items) this.#startLoop(item);
    this.#queueLoad(items.filter((item) => item.isEager));
    this.#queueLoad(items.filter((item) => isIdleSound(item.path)));
  }

  #items(): AudioItem[] {
    return [...this.groups.values()].flatMap(({ items }) => items);
  }

  #startLoop(item: AudioItem): void {
    if (!item.autoplay) return;
    const canWait =
      !item.isEager && (item.distanceFade !== null || this.#pendingRules.some((rule) => matchesRule(rule, item.path)));
    if (canWait) this.#dormant.add(item);
    else item.play();
  }

  #queueLoad(items: readonly AudioItem[]): void {
    this.#loadQueue.push(...items);
    scheduleIdle(() => this.#pumpLoads());
  }

  #pumpLoads(): void {
    while (this.#activeLoads < MAX_PARALLEL_LOADS) {
      const item = this.#loadQueue.shift();
      if (!item) return;
      this.#activeLoads += 1;
      void item.load().then(() => {
        this.#activeLoads -= 1;
        this.#pumpLoads();
      });
    }
  }

  register(options: SoundOptions): AudioItem {
    const groupName = options.group ?? 'all';
    const group = this.groups.get(groupName) ?? new AudioGroup();
    this.groups.set(groupName, group);
    const preload = options.preload ?? isEagerSound(options.path);
    const item = new AudioItem({ ...options, preload }, group, this.#soundHost);
    group.items.push(item);
    if (!this.initiated) return item;
    this.#startLoop(item);
    if (item.isEager) this.#queueLoad([item]);
    return item;
  }

  claimMusic(): void {
    this.musicOwner = 'jukebox';
    this.playlist?.pause();
  }

  releaseMusic(): void {
    this.musicOwner = 'island';
    this.playlist?.resume();
  }

  preloadMusic(): void {
    if (WORLD_CONFIG.music) scheduleIdle(() => this.#ensurePlaylist().preload());
  }

  #ensurePlaylist(): Playlist {
    this.playlist ??= new Playlist(SONGS, {
      canPlay: () => this.initiated && WORLD_CONFIG.music && this.musicOwner === 'island' && !this.isBackground,
      createStream: (path, handlers) =>
        new MusicStream({ src: worldAsset(path), volume: SONG_VOLUME, needsGestureUnlock: IS_IOS, ...handlers }),
      delay: (seconds, callback) => gsap.delayedCall(seconds, callback),
      playDiscChange: () => this.groups.get('discChange')?.play(),
      announce: (songName) =>
        getGame().notifications.show(nowPlayingNotice(songName), {
          type: 'song',
          duration: SONG_NOTICE_DURATION,
          key: songName,
        }),
      now: () => Date.now(),
    });
    return this.playlist;
  }

  #startPlaylist(): void {
    this.#ensurePlaylist().resume();
  }

  #bindMuteControls(): void {
    const { inputs } = getGame();
    inputs.addActions([MUTE_KEY]);
    inputs.events.on('mute', (action) => {
      if (!action.active) return;
      this.mute.toggle();
      getGame().notifications.show(muteNotice(this.mute.active), { isUrgent: true, duration: MUTE_NOTICE_DURATION });
    });
    window.addEventListener('blur', () => this.#setBackground(true));
    window.addEventListener('focus', () => this.#setBackground(false));
    document.addEventListener('visibilitychange', () => this.#setBackground(document.hidden || !document.hasFocus()));
  }

  #setBackground(isBackground: boolean): void {
    if (this.isBackground === isBackground) return;
    this.isBackground = isBackground;
    if (isBackground) {
      Howler.mute(true);
      this.playlist?.pause();
    } else {
      if (!this.mute.active) Howler.mute(false);
      this.playlist?.resume();
    }
    this.events.trigger('backgroundChange', isBackground);
  }

  update(): void {
    const { time, ticker } = getGame();
    this.#globalRate = time.scale / time.defaultScale;
    for (const item of this.#active) {
      this.#updateItem(item);
      if (item.isSilent) this.#active.delete(item);
    }
    const isScanDue = this.initiated && ticker.elapsed >= this.#nextScan;
    if (!isScanDue) return;
    this.#nextScan = ticker.elapsed + SOUND_SCAN_INTERVAL;
    this.#wakeNearbyLoops();
    this.#applyDueRules();
  }

  preloadAround(destination: THREE.Vector3): void {
    if (!this.initiated) return;
    const dueRules = this.#pendingRules.filter((rule) => rule.when(destination));
    const isNeededThere = (item: AudioItem): boolean =>
      isInEarshot(item, destination) || dueRules.some((rule) => matchesRule(rule, item.path));
    for (const item of this.#items().filter(isNeededThere)) void item.load();
  }

  #wakeNearbyLoops(): void {
    const { position } = getGame().player;
    for (const item of this.#dormant) {
      if (isInEarshot(item, position)) this.#wake(item);
    }
  }

  readonly #isRuleDue = (rule: SoundRule): boolean => rule.when(getGame().player.position);

  #applyDueRules(): void {
    const isAnyDue = this.#pendingRules.some(this.#isRuleDue);
    if (!isAnyDue) return;
    const due = this.#pendingRules.filter(this.#isRuleDue);
    this.#pendingRules = this.#pendingRules.filter((rule) => !due.includes(rule));
    const matching = this.#items().filter((item) => due.some((rule) => matchesRule(rule, item.path)));
    for (const item of matching) {
      if (this.#dormant.has(item)) this.#wake(item);
      else void item.load();
    }
  }

  #wake(item: AudioItem): void {
    this.#dormant.delete(item);
    item.play();
  }

  #updateItem(item: AudioItem): void {
    item.onPlaying?.(item);
    const isPlayingSpatially = item.positions !== null && item.howl.playing();
    const fade = isPlayingSpatially ? this.#spatialize(item, item.positions) : 1;
    item.applyMix(clamp(item.rate * this.#globalRate, RATE_RANGE.min, RATE_RANGE.max), item.volume * fade);
  }

  #spatialize(item: AudioItem, positions: readonly THREE.Vector3[]): number {
    const { view } = getGame();
    const closest = closestTo(positions, view.focusPoint.position);
    if (!closest) return 1;

    const relative = closest.position.clone().applyMatrix4(view.camera.matrixWorldInverse).normalize();
    relative.z *= CAMERA_DEPTH_SCALE;
    const fade = item.distanceFade ? remapClamp(closest.distance, [0, item.distanceFade], [1, 0]) : 1;
    if (fade > 0) item.howl.pos(relative.x, relative.y, relative.z);
    return fade;
  }
}
