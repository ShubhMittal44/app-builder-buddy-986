export type OptionKind = 'length' | 'breadth' | 'unit' | 'size';
export interface InventoryOption { id: string; kind: OptionKind; option_key: string; label: string; is_active: boolean }
export const sizeKey = (s: { length: number; breadth: number; unit: string }) => `${Number(s.length)}|${Number(s.breadth)}|${s.unit}`;
export function specificationAllowed(options: InventoryOption[], next: { length: number; breadth: number; unit: string }, original?: { length: number; breadth: number; unit: string }) {
  if (original && sizeKey(original) === sizeKey(next)) return true;
  const keys = { length: String(Number(next.length)), breadth: String(Number(next.breadth)), unit: next.unit, size: sizeKey(next) };
  return !options.some(o => !o.is_active && keys[o.kind] === o.option_key);
}
export function selectableOptions(options: InventoryOption[], kind: OptionKind, existing?: string) {
  return [...new Set([...options.filter(o => o.kind === kind && o.is_active).map(o => o.option_key), ...(existing ? [existing] : [])])];
}
export function remainingReview(sequence: string[], current: string, pending: { id: string; status: string }[]) {
  const index = sequence.indexOf(current);
  return index < 0 ? null : sequence.slice(index + 1).find(id => pending.some(r => r.id === id && r.status === 'pending')) ?? null;
}
