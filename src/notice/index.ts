import { Notice } from "obsidian";


export class FilteredOpenerMissingNotice extends Notice {
  constructor( message: string|DocumentFragment = "", duration:number = 18_000 ){

    if ( ! message ){
      message = "Error: The Filtered Opener plugin is not installed.\nClick this message to install it from the community plugins tab."
    }

    super(message, duration);

    this.noticeEl.onClickEvent( ev => {
      window.open("obsidian://show-plugin?id=filtered-opener")
    })
  }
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

    this.noticeEl.onClickEvent( ev => {
      onAcknowledge();
      window.open(RELEASES_URL);
    })
  }
}