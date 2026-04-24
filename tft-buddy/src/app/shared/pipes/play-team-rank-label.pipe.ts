import { Pipe, PipeTransform } from '@angular/core';

import { IRankedPlayTeam } from '@contexts/tft/domain/play/saved-team-play.ranking';

@Pipe({
  name: 'playTeamRankLabel',
  standalone: true
})
export class PlayTeamRankLabelPipe implements PipeTransform {
  transform(row: IRankedPlayTeam | null | undefined): string {
    if (!row) {
      return '';
    }

    const { matchedCount, missingCount, sortRatio } = row;

    if (!Number.isFinite(sortRatio)) {
      if (sortRatio === Number.POSITIVE_INFINITY) {
        return `Complete · ${matchedCount} matched`;
      }

      return 'Empty team';
    }

    const ratioText = sortRatio.toFixed(2);
    return `${matchedCount} matched · ${missingCount} missing · score ${ratioText}`;
  }
}
