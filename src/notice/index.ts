import { Notice, requireApiVersion } from "obsidian";


function getNoticeEl( notice: Notice ): HTMLElement {
  if ( requireApiVersion("1.8.7") ){
    return notice.containerEl;
  } else {
    // Before Obsidian 1.8.7 there is only noticeEl, which is the notice or the message inside it
    const { noticeEl } = notice as unknown as { noticeEl: HTMLElement };
    return noticeEl.closest<HTMLElement>(".notice") ?? noticeEl;
  }
}


export class FilteredOpenerMissingNotice extends Notice {
  constructor( message: string|DocumentFragment = "", duration:number = 18_000 ){

    if ( ! message ){
      message = "Error: The Filtered Opener plugin is not installed.\nClick this message to install it from the community plugins tab."
    }

    super(message, duration);

    getNoticeEl(this).onClickEvent( ev => {
      window.open("obsidian://show-plugin?id=filtered-opener")
    })
  }
}


export class FilteredOpenerMissingError extends Error {}


// Min version needed for settings integration
export const FILTERED_OPENER_MINIMUM_VERSION = "1.4.1";

export function isFilteredOpenerOutdated( filteredOpener: { manifest: { version: string } } ): boolean {
  return isOlderVersion( filteredOpener.manifest.version, FILTERED_OPENER_MINIMUM_VERSION );
}

export class FilteredOpenerOutdatedNotice extends Notice {
  constructor( installedVersion: string, duration = 18_000 ){
    super(`Error: The Filtered Opener plugin is outdated. Version ${installedVersion} is installed and ${FILTERED_OPENER_MINIMUM_VERSION} or newer is needed to add and edit note filter sets here.\nClick this message to update it from the community plugins tab.`, duration);

    getNoticeEl(this).onClickEvent( ev => {
      window.open("obsidian://show-plugin?id=filtered-opener")
    })
  }
}

export function isOlderVersion( version: string, minimum: string ): boolean {
  const versionParts = versionNumbers(version);
  const minimumParts = versionNumbers(minimum);
  for ( let i = 0; i < 3; i++ ){
    const difference = ( versionParts[i] ?? 0 ) - ( minimumParts[i] ?? 0 );
    if ( difference !== 0 )
      return difference < 0;
  }
  return false;
}

function versionNumbers( version: string ): number[] {
  return version.split(".").map( part => parseInt(part) || 0 );
}


const RELEASES_URL = "https://github.com/Balibaloo/obsidian-contextual-note-templating/releases";

/** True when `current` is a newer major or minor version than `seen`. Patch versions are ignored. */
export function hasNewFeatures( current: string, seen: string ): boolean {
  const [ currentMajor, currentMinor ] = majorMinor(current);
  const [ seenMajor, seenMinor ] = majorMinor(seen);
  return currentMajor > seenMajor || ( currentMajor === seenMajor && currentMinor > seenMinor );
}

function majorMinor( version: string ): [number, number] {
  const [ major, minor ] = version.split(".").map( part => parseInt(part) || 0 );
  return [ major ?? 0, minor ?? 0 ];
}

/** Stays visible until clicked, clicking it is the only thing that acknowledges the update. */
export class PluginUpdatedNotice extends Notice {
  constructor( pluginName: string, onAcknowledge: () => void ){
    super(`${pluginName} has new features.\nClick this message to see what changed.`, 0);

    getNoticeEl(this).onClickEvent( ev => {
      onAcknowledge();
      window.open(RELEASES_URL);
    })
  }
}