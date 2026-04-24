import { Pipe, PipeTransform } from '@angular/core';

const CDGAME_BASE =
  'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default';

@Pipe({
  name: 'tftCdragonIconUrl',
  standalone: true
})
export class TftCdragonIconUrlPipe implements PipeTransform {
  transform(relPath: string | null | undefined): string {
    if (!relPath) {
      return '';
    }

    const path = relPath.startsWith('/') ? relPath.slice(1) : relPath;
    return `${CDGAME_BASE}/${path}`;
  }
}
