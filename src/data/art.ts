// The one drawing style used on every card.
const files = import.meta.glob('../drawings/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const art = (name: string) => files[`../drawings/${name}.svg`];
