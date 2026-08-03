// The starting list. Bump `listId` whenever you change the items below —
// on the next visit the app loads the new list fresh and drops old checkmarks
// instead of keeping stale saved state.
export const DEFAULT_LIST = {
  listId: '2026-07-27',
  title: 'Grocery run',
  range: 'Mon Jul 27 – Mon Aug 3',
  sections: [
    { name: 'Produce', items: [
      { n: 'Broccoli', q: '2 heads', note: "1 for tonight's quiche, 1 to steam Thursday" },
      { n: 'Bok choy', q: '', note: 'Tuesday, stir fried' },
      { n: 'Green beans', q: '~1 lb', note: '' },
      { n: 'Red seedless grapes', q: '1½ lb', note: 'for the frozen grapes Friday' },
      { n: 'Lemon', q: '1', note: 'zest + juice for the grapes' },
      { n: 'Red bell pepper', q: '1 large', note: 'shakshuka' },
      { n: 'Cilantro', q: '1 bunch', note: 'shakshuka' },
      { n: 'Fruit', q: '', note: 'whatever looks good' },
    ] },
    { name: 'Meat', items: [
      { n: 'Ground turkey', q: '1 lb', note: 'Korean BBQ-style meatballs' },
      { n: 'Hot dogs', q: '', note: "Aaron's swap for the meatballs" },
    ] },
    { name: 'Dairy & Eggs', items: [
      { n: 'Milk', q: '1 half-gal', note: 'quiche needs ⅔ cup' },
      { n: 'Oat milk', q: '', note: '' },
      { n: 'Gruyère', q: '2 oz', note: 'quiche' },
      { n: 'Parmesan', q: '1 oz', note: 'quiche' },
      { n: 'Mozzarella', q: '⅓ lb', note: 'white bean–tomato bake' },
      { n: 'Feta', q: '5 oz', note: 'shakshuka' },
      { n: 'Plain yogurt', q: '', note: '' },
      { n: 'Vanilla yogurt', q: '', note: '' },
      { n: 'Yogurt cups', q: '', note: 'Oikos flavored, for Aaron' },
    ] },
    { name: 'Bakery & Frozen', items: [
      { n: 'Whole wheat pie crust', q: '2 × 9 in', note: 'pâte brisée — blind-bake and cool before filling' },
      { n: 'Popsicles', q: '', note: '' },
    ] },
    { name: 'Pantry', items: [
      { n: 'White beans', q: '2 × 15 oz', note: 'cannellini or Great Northern' },
      { n: 'Ritz crackers', q: '', note: 'binder for the meatballs' },
    ] },
  ],
}

export const BLANK_SECTIONS = ['Produce', 'Meat', 'Dairy & Eggs', 'Bakery & Frozen', 'Pantry', 'Household']
