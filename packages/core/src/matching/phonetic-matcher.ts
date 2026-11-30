const INDIC_TO_LATIN_MAP: Record<string, string> = {
  अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v',
  श: 'sh', ष: 'sh', स: 's', ह: 'h',
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'n', '्': '',
  அ: 'a', ஆ: 'a', இ: 'i', ஈ: 'i', உ: 'u', ஊ: 'u', எ: 'e', ஏ: 'e', ஒ: 'o', ஓ: 'o',
  க: 'k', ச: 'ch', ட: 't', த: 't', ந: 'n', ன: 'n', ப: 'p', ம: 'm', ய: 'y', ர: 'r',
  ல: 'l', வ: 'v', ஷ: 'sh', ஸ: 's', ஹ: 'h',
  'ா': 'a', 'ி': 'i', 'ீ': 'i', 'ு': 'u', 'ூ': 'u', 'ெ': 'e', 'ே': 'e', 'ொ': 'o', 'ோ': 'o',
  '்': ''
};

export function toPhoneticSkeleton(input: string): string {
  const lower = input.trim().toLowerCase();
  let out = '';
  for (const ch of lower) {
    out += INDIC_TO_LATIN_MAP[ch] ?? ch;
  }
  return out
    .replace(/(bhai|ji|sahab|kaka|dada)$/g, '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/([a-z])\1+/g, '$1');
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + cost);
    }
  }
  return dp[m]![n]!;
}

export interface MatchCandidate<T> {
  readonly item: T;
  readonly score: number;
}

export function fuzzyMatchByName<T extends { readonly name: string; readonly aliases: readonly string[] }>(
  query: string,
  candidates: readonly T[],
  minScore = 0.65
): readonly MatchCandidate<T>[] {
  const qNorm = query.trim().toLowerCase();
  const qSkel = toPhoneticSkeleton(query);
  if (!qNorm && !qSkel) return [];

  const matches: MatchCandidate<T>[] = [];
  for (const candidate of candidates) {
    const names = [candidate.name, ...candidate.aliases];
    let bestScore = 0;

    for (const rawName of names) {
      const nNorm = rawName.trim().toLowerCase();
      if (nNorm === qNorm) {
        bestScore = 1;
        break;
      }
      const nSkel = toPhoneticSkeleton(rawName);
      if (nSkel && nSkel === qSkel) {
        bestScore = Math.max(bestScore, 0.95);
        continue;
      }
      if (nNorm.startsWith(qNorm) || (qSkel && nSkel.startsWith(qSkel))) {
        bestScore = Math.max(bestScore, 0.85);
        continue;
      }
      const maxLen = Math.max(qSkel.length, nSkel.length);
      if (maxLen > 0) {
        const dist = levenshteinDistance(qSkel, nSkel);
        bestScore = Math.max(bestScore, 1 - dist / maxLen);
      }
    }

    if (bestScore >= minScore) {
      matches.push({ item: candidate, score: Number(bestScore.toFixed(3)) });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}
