type Order = {
  table: number;
  opened: number;
  items: { name: string; minutes: number; added: number }[];
};
// Seconds relative to the first order in the isolated run.
export const orders: Order[] = [
  {
    table: 1,
    opened: 0,
    items: [
      { name: 'Pizza Calabresa', minutes: 20, added: 0 },
      { name: 'Pão de Alho Gratinado', minutes: 10, added: 0 },
      { name: 'Suco de Laranja Natural', minutes: 5, added: 0 },
    ],
  },
  {
    table: 2,
    opened: 35,
    items: [
      { name: 'Pizza Portuguesa', minutes: 22, added: 35 },
      { name: 'Coca-Cola com Gelo e Limão', minutes: 2, added: 35 },
    ],
  },
];

export function kitchenQueues(tabs: Order[], now: number) {
  return [true, false].map((quick) =>
    tabs
      .filter((tab) => tab.opened <= now)
      .flatMap(({ table, opened, items }) => {
        const lines = items
          .filter((i) => i.added <= now && i.minutes <= 15 === quick)
          .map((i) => ({
            ...i,
            left: i.minutes ? Math.ceil((i.added + i.minutes * 60 - now) / 60) : 0,
          }))
          .sort((a, b) => a.left - b.left);
        return lines.length ? [{ table, opened, lines, deadline: lines[0].left }] : [];
        // Negative balances (overdue) precede every non-negative balance.
      })
      .sort((a, b) => a.deadline - b.deadline || a.opened - b.opened),
  );
}
