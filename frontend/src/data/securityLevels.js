export const SECURITY_LEVELS = [
  {
    id: 'ALL',
    label: 'Semua Catatan',
    sublabel: 'Seluruh cipher',
    dotColor: 'bg-slate-400'
  },
  {
    id: 'LEVEL_1',
    label: 'Level 1: Restricted',
    sublabel: 'Caesar Cipher',
    dotColor: 'bg-emerald-400',
    color: 'emerald'
  },
  {
    id: 'LEVEL_2',
    label: 'Level 2: Confidential',
    sublabel: 'Vigenère Cipher',
    dotColor: 'bg-sky-400',
    color: 'sky'
  },
  {
    id: 'LEVEL_3',
    label: 'Level 3: Secret',
    sublabel: 'Playfair Cipher',
    dotColor: 'bg-purple-400',
    color: 'purple'
  },
  {
    id: 'LEVEL_4',
    label: 'Level 4: Top Secret',
    sublabel: 'Hill Cipher',
    dotColor: 'bg-rose-400',
    color: 'rose'
  }
];

// MURNI KOSONG di awal (Empty State), HANYA terisi saat user menyimpan catatan!
export const INITIAL_NOTES = [];
