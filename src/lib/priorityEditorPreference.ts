export const PRIORITY_EDITOR_GROUPS_PREFERENCE = "priority-editor-groups";

export function parsePriorityEditorGroups(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("invalid priority editor groups preference");
  }
  const entries = Object.entries(value);
  if (entries.some(([profileId, group]) => !profileId || typeof group !== "string" || !group)) {
    throw new Error("invalid priority editor groups preference");
  }
  return Object.fromEntries(entries);
}

/** Recover a replaced sole profile only when all orphaned choices agree.
 * Existing profiles keep independent choices; ambiguous history is never guessed.
 */
export function recoverPriorityEditorGroup(
  saved: Record<string, string>, profileId: string | null,
  profileIds: readonly string[], groups: readonly { tag: string }[],
): Record<string, string> {
  if (!profileId || Object.hasOwn(saved, profileId) || profileIds.length !== 1 || profileIds[0] !== profileId) return saved;
  const choices = new Set(Object.entries(saved).filter(([id]) => !profileIds.includes(id)).map(([, group]) => group));
  const [group] = choices;
  if (choices.size !== 1 || !groups.some(item => item.tag === group)) return saved;
  return Object.fromEntries([...Object.entries(saved), [profileId, group]]);
}

export function priorityEditorGroup(
  groups: readonly { tag: string }[],
  remembered: string | undefined,
  policyGroup: string,
  activeGroups: readonly { group: string }[] = [],
): string {
  return [remembered, policyGroup, ...activeGroups.map(group => group.group)]
    .find(candidate => groups.some(group => group.tag === candidate)) ?? groups[0]?.tag ?? "";
}
