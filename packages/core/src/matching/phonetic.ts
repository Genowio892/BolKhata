import { BOLKHATA_CONFIG } from "../constants/config.js";

const INDIC_TO_LATIN: Readonly<Record<string, string>> = {
  अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ए: "e", ऐ: "ai", ओ: "o", औ: "au",
  क: "k", ख: "kh", ग: "g", घ: "gh", च: "ch", छ: "chh", ज: "j", झ: "jh",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
  "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
  "ं": "n", "ँ": "n", "्": "",
  ர: "r", ம: "m", ஷ: "sh", ச: "s", க: "k", ந: "n", ப: "p", த: "t", ல: "l", வ: "v",
  ર: "r", મ: "m", શ: "sh", સ: "s", ક: "k", ગ: "g", ન: "n", પ: "p", ત: "t", લ: "l",
  র: "r", ম: "m", শ: "sh", স: "s", ক: "k", গ: "g", ন: "n", প: "p", ত: "t", ল: "l",
};

export function toPhoneticSkeleton(input: string): string {
  const lowered = input.trim().toLowerCase();
  let mapped = "";
  for (const ch of lowered) mapped += INDIC_TO_LATIN[ch] ?? ch;
  return mapped.replace(/[^a-z0-9]/g, "").replace(/(.)\1+/g, "$1").replace(/ph/g, "f").replace(/v/g, "w").replace(/ee/g, "i").replace(/oo/g, "u");
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0] ?? 0;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j] ?? 0;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min((dp[j] ?? 0) + 1, (dp[j - 1] ?? 0) + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n] ?? 0;
}

export function phoneticSimilarity(query: string, candidate: string): number {
  const sq = toPhoneticSkeleton(query), sc = toPhoneticSkeleton(candidate);
  if (!sq || !sc) return 0;
  if (sq === sc) return 1;
  if (sc.startsWith(sq) || sq.startsWith(sc)) return Math.max(0.8, Math.min(sq.length, sc.length) / Math.max(sq.length, sc.length));
  return Math.max(0, 1 - levenshtein(sq, sc) / Math.max(sq.length, sc.length));
}

export interface MatchCandidate<T> { readonly entity: T; readonly score: number; }

export function findFuzzyMatches<T>(
  query: string,
  entities: readonly T[],
  getNames: (entity: T) => readonly string[],
  minScore = BOLKHATA_CONFIG.FUZZY_MATCH_MIN_SCORE,
): readonly MatchCandidate<T>[] {
  const matches: MatchCandidate<T>[] = [];
  for (const entity of entities) {
    let best = 0;
    for (const name of getNames(entity)) {
      const score = phoneticSimilarity(query, name);
      if (score > best) best = score;
    }
    if (best >= minScore) matches.push({ entity, score: best });
  }
  return matches.sort((a, b) => b.score - a.score);
}
