// conversations.source_ids is UUID[]; public FAQ references can be symbolic.
// Preserve all references in the chat response, but persist only DB-compatible IDs.
export function conversationSourceIds(ids) {
  return Array.isArray(ids) ? [...new Set(ids.filter(id => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)))] : [];
}
