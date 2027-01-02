// Stable receipt IDs and fictional fixed fares. Coordinates follow Jl. Slamet Riyadi.
export const orders = [
  ['Dina', 'Sriwedari', -729, 'Danar Hadi', -394, 8000],
  ['Fajar', 'Ngarsopuro', 148, 'Masdon Library', 431, 7500],
  ['Rara', 'Pasar Pon', 264, 'Gladag', 850, 10500],
  ['Agus', 'Radya Pustaka', -595, 'Ngarsopuro', 148, 12000],
  ['Nisa', 'Danar Hadi', -394, 'Gladag', 850, 16500],
].map(([passenger, from, X, end, Y, price], id) => ({ id, passenger, from, X, end, Y, price }))
