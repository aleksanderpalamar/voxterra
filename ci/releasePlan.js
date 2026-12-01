import { compareVersions, parseVersion } from './semver.js';

export const ReleaseAction = Object.freeze({
  Publish: 'publish',
  Skip: 'skip',
  Reject: 'reject',
});

function releasedVersions(tags) {
  return tags
    .filter((tag) => tag.startsWith('v'))
    .map((tag) => ({ tag, parts: parseVersion(tag.slice(1)) }))
    .filter(({ parts }) => parts !== null);
}

export function planRelease(version, releasedTags) {
  const parts = parseVersion(version);
  if (parts === null) {
    return { action: ReleaseAction.Reject, reason: `versão "${version}" deve seguir MAJOR.MINOR.PATCH.` };
  }
  const tag = `v${version}`;
  if (releasedTags.includes(tag)) return { action: ReleaseAction.Skip, tag };
  const newer = releasedVersions(releasedTags).find((release) => compareVersions(release.parts, parts) > 0);
  if (newer) {
    return { action: ReleaseAction.Reject, reason: `${tag} é menor que a release publicada ${newer.tag}.` };
  }
  return { action: ReleaseAction.Publish, tag };
}
