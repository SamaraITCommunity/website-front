// The shapes and their start and landing positions come from the Figma prototype.
type Point = readonly [x: number, y: number]
export type Piece = {
  shape: string
  color: string
  cells: readonly Point[]
  start: Point
  end: Point
  initiallyVisible: boolean
  arrivalOrder: number
}

export const pieces: readonly Piece[] = [
  {
    shape: 'T', color: '#37a9f5',
    cells: [[10.8,0],[0,10.55],[10.8,10.55],[21.6,10.55]],
    start: [-123.42,-166], end: [-115.02,-80],
    initiallyVisible: false, arrivalOrder: 27,
  },
  {
    shape: 'I', color: '#82d2ff',
    cells: [[0,0],[10.8,0],[21.6,0],[32.4,0]],
    start: [-151.62,-172], end: [-147.42,-80],
    initiallyVisible: false, arrivalOrder: 28,
  },
  {
    shape: 'T', color: '#168fe1',
    cells: [[0,0],[10.8,0],[21.6,0],[10.8,10.55]],
    start: [-179.82,-104.12], end: [-179.82,-6.12],
    initiallyVisible: true, arrivalOrder: 0,
  },
  {
    shape: 'I', color: '#4bb6f8',
    cells: [[0,0],[10.8,0],[21.6,0],[32.4,0]],
    start: [-154.02,-99.56], end: [-158.22,4.44],
    initiallyVisible: true, arrivalOrder: 1,
  },
  {
    shape: 'O', color: '#14b8f8',
    cells: [[0,0],[10.8,0],[0,10.55],[10.8,10.55]],
    start: [-160.62,-190], end: [-169.02,-80],
    initiallyVisible: false, arrivalOrder: 29,
  },
  {
    shape: 'T', color: '#2383d2',
    cells: [[0,0],[0,10.55],[10.8,10.55],[0,21.11]],
    start: [-188.22,-185.45], end: [-179.82,-69.45],
    initiallyVisible: false, arrivalOrder: 30,
  },
  {
    shape: 'Z', color: '#37a9f5',
    cells: [[10.8,0],[0,10.55],[10.8,10.55],[0,21.11]],
    start: [-173.22,-180.89], end: [-169.02,-58.89],
    initiallyVisible: false, arrivalOrder: 9,
  },
  {
    shape: 'I', color: '#82d2ff',
    cells: [[0,0],[10.8,0],[21.6,0],[32.4,0]],
    start: [-158.22,-128.78], end: [-158.22,-37.78],
    initiallyVisible: false, arrivalOrder: 10,
  },
  {
    shape: 'T', color: '#168fe1',
    cells: [[10.8,0],[0,10.55],[10.8,10.55],[10.8,21.11]],
    start: [-121.62,-134.78], end: [-125.82,-37.78],
    initiallyVisible: false, arrivalOrder: 11,
  },
  {
    shape: 'S', color: '#4bb6f8',
    cells: [[0,0],[0,10.55],[10.8,10.55],[10.8,21.11]],
    start: [-95.82,-130.23], end: [-104.22,-27.23],
    initiallyVisible: false, arrivalOrder: 12,
  },
  {
    shape: 'O', color: '#14b8f8',
    cells: [[0,0],[10.8,0],[0,10.55],[10.8,10.55]],
    start: [-123.42,-115.12], end: [-115.02,-6.12],
    initiallyVisible: true, arrivalOrder: 2,
  },
  {
    shape: 'I', color: '#2383d2',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [-76.02,-195], end: [-71.82,-80],
    initiallyVisible: false, arrivalOrder: 13,
  },
  {
    shape: 'I', color: '#37a9f5',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [-61.02,-201], end: [-61.02,-80],
    initiallyVisible: false, arrivalOrder: 14,
  },
  {
    shape: 'I', color: '#82d2ff',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [-46.02,-170], end: [-50.22,-80],
    initiallyVisible: false, arrivalOrder: 15,
  },
  {
    shape: 'I', color: '#168fe1',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [-63.42,-133.78], end: [-71.82,-37.78],
    initiallyVisible: false, arrivalOrder: 16,
  },
  {
    shape: 'T', color: '#4bb6f8',
    cells: [[10.8,0],[0,10.55],[10.8,10.55],[21.6,10.55]],
    start: [-80.22,-108.12], end: [-71.82,-6.12],
    initiallyVisible: true, arrivalOrder: 3,
  },
  {
    shape: 'I', color: '#14b8f8',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [-54.42,-145.78], end: [-50.22,-37.78],
    initiallyVisible: false, arrivalOrder: 17,
  },
  {
    shape: '●', color: '#14b8f8',
    cells: [[0,0]],
    start: [-61.02,-151.78], end: [-61.02,-37.78],
    initiallyVisible: false, arrivalOrder: 31,
  },
  {
    shape: '●', color: '#14b8f8',
    cells: [[0,0]],
    start: [-56.82,-147.23], end: [-61.02,-27.23],
    initiallyVisible: false, arrivalOrder: 32,
  },
  {
    shape: '●', color: '#14b8f8',
    cells: [[0,0]],
    start: [-52.62,-105.67], end: [-61.02,-16.67],
    initiallyVisible: false, arrivalOrder: 33,
  },
  {
    shape: 'I', color: '#168fe1',
    cells: [[0,0],[10.8,0],[21.6,0],[32.4,0]],
    start: [-37.02,-175], end: [-28.62,-80],
    initiallyVisible: false, arrivalOrder: 34,
  },
  {
    shape: 'I', color: '#4bb6f8',
    cells: [[0,0],[10.8,0],[21.6,0],[32.4,0]],
    start: [21.18,-181], end: [25.38,-80],
    initiallyVisible: false, arrivalOrder: 35,
  },
  {
    shape: 'I', color: '#14b8f8',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [14.58,-187], end: [14.58,-80],
    initiallyVisible: false, arrivalOrder: 18,
  },
  {
    shape: 'I', color: '#2383d2',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [7.98,-182.45], end: [3.78,-69.45],
    initiallyVisible: false, arrivalOrder: 19,
  },
  {
    shape: 'I', color: '#37a9f5',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [33.78,-188.45], end: [25.38,-69.45],
    initiallyVisible: false, arrivalOrder: 20,
  },
  {
    shape: 'I', color: '#82d2ff',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [6.18,-125.78], end: [14.58,-37.78],
    initiallyVisible: false, arrivalOrder: 21,
  },
  {
    shape: 'I', color: '#168fe1',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [-0.42,-121.23], end: [3.78,-27.23],
    initiallyVisible: true, arrivalOrder: 4,
  },
  {
    shape: 'I', color: '#4bb6f8',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [25.38,-127.23], end: [25.38,-27.23],
    initiallyVisible: true, arrivalOrder: 5,
  },
  {
    shape: '●', color: '#14b8f8',
    cells: [[0,0]],
    start: [18.78,-101.56], end: [14.58,4.44],
    initiallyVisible: false, arrivalOrder: 36,
  },
  {
    shape: 'T', color: '#2383d2',
    cells: [[10.8,0],[0,10.55],[10.8,10.55],[21.6,10.55]],
    start: [152.58,-192], end: [144.18,-80],
    initiallyVisible: false, arrivalOrder: 37,
  },
  {
    shape: 'I', color: '#37a9f5',
    cells: [[0,0],[10.8,0],[21.6,0],[32.4,0]],
    start: [103.38,-198], end: [111.78,-80],
    initiallyVisible: false, arrivalOrder: 38,
  },
  {
    shape: 'O', color: '#82d2ff',
    cells: [[0,0],[10.8,0],[0,10.55],[10.8,10.55]],
    start: [139.98,-93.12], end: [144.18,-6.12],
    initiallyVisible: true, arrivalOrder: 6,
  },
  {
    shape: '●', color: '#14b8f8',
    cells: [[0,0]],
    start: [165.78,-99.12], end: [165.78,-6.12],
    initiallyVisible: false, arrivalOrder: 39,
  },
  {
    shape: 'I', color: '#4bb6f8',
    cells: [[0,0],[10.8,0],[21.6,0],[32.4,0]],
    start: [105.18,-94.56], end: [100.98,4.44],
    initiallyVisible: true, arrivalOrder: 7,
  },
  {
    shape: 'I', color: '#14b8f8',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [98.58,-185], end: [90.18,-80],
    initiallyVisible: false, arrivalOrder: 22,
  },
  {
    shape: 'I', color: '#2383d2',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [92.58,-191], end: [100.98,-80],
    initiallyVisible: false, arrivalOrder: 23,
  },
  {
    shape: 'I', color: '#37a9f5',
    cells: [[0,0],[0,10.55],[0,21.11],[0,31.66]],
    start: [75.18,-186.45], end: [79.38,-69.45],
    initiallyVisible: false, arrivalOrder: 24,
  },
  {
    shape: 'T', color: '#82d2ff',
    cells: [[0,0],[10.8,0],[21.6,0],[10.8,10.55]],
    start: [79.38,-92.12], end: [79.38,-6.12],
    initiallyVisible: true, arrivalOrder: 8,
  },
  {
    shape: 'O', color: '#168fe1',
    cells: [[0,0],[10.8,0],[0,10.55],[10.8,10.55]],
    start: [94.38,-129.78], end: [90.18,-37.78],
    initiallyVisible: false, arrivalOrder: 25,
  },
  {
    shape: 'J', color: '#4bb6f8',
    cells: [[0,0],[0,10.55],[10.8,10.55],[21.6,10.55]],
    start: [87.78,-125.23], end: [79.38,-27.23],
    initiallyVisible: false, arrivalOrder: 26,
  },
]
