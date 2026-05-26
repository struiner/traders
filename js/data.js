/* ======================================================
   Ports of Call – Static Game Data
   ====================================================== */

const PORTS = [
  { id: 'new_york',      name: 'New York',       country: 'USA',          lat: 40.69,  lng: -74.04,  fuelPrice: 540,  repairMod: 1.0 },
  { id: 'rotterdam',     name: 'Rotterdam',      country: 'Netherlands',  lat: 51.92,  lng:   4.48,  fuelPrice: 580,  repairMod: 1.1 },
  { id: 'hamburg',       name: 'Hamburg',         country: 'Germany',      lat: 53.55,  lng:   9.99,  fuelPrice: 590,  repairMod: 1.15 },
  { id: 'singapore',     name: 'Singapore',       country: 'Singapore',    lat:  1.29,  lng: 103.85,  fuelPrice: 460,  repairMod: 0.85 },
  { id: 'hong_kong',     name: 'Hong Kong',       country: 'China',        lat: 22.32,  lng: 114.17,  fuelPrice: 470,  repairMod: 0.80 },
  { id: 'shanghai',      name: 'Shanghai',        country: 'China',        lat: 31.23,  lng: 121.47,  fuelPrice: 450,  repairMod: 0.78 },
  { id: 'tokyo',         name: 'Tokyo',           country: 'Japan',        lat: 35.68,  lng: 139.65,  fuelPrice: 600,  repairMod: 1.2 },
  { id: 'sydney',        name: 'Sydney',          country: 'Australia',    lat:-33.87,  lng: 151.21,  fuelPrice: 560,  repairMod: 1.05 },
  { id: 'cape_town',     name: 'Cape Town',       country: 'South Africa', lat:-33.92,  lng:  18.42,  fuelPrice: 480,  repairMod: 0.90 },
  { id: 'mumbai',        name: 'Mumbai',          country: 'India',        lat: 19.08,  lng:  72.88,  fuelPrice: 420,  repairMod: 0.70 },
  { id: 'dubai',         name: 'Dubai',           country: 'UAE',          lat: 25.20,  lng:  55.27,  fuelPrice: 380,  repairMod: 0.95 },
  { id: 'london',        name: 'London',          country: 'UK',           lat: 51.51,  lng:  -0.13,  fuelPrice: 600,  repairMod: 1.15 },
  { id: 'marseille',     name: 'Marseille',       country: 'France',       lat: 43.30,  lng:   5.37,  fuelPrice: 560,  repairMod: 1.05 },
  { id: 'rio',           name: 'Rio de Janeiro',  country: 'Brazil',       lat:-22.91,  lng: -43.17,  fuelPrice: 500,  repairMod: 0.85 },
  { id: 'buenos_aires',  name: 'Buenos Aires',    country: 'Argentina',    lat:-34.60,  lng: -58.38,  fuelPrice: 490,  repairMod: 0.80 },
  { id: 'los_angeles',   name: 'Los Angeles',     country: 'USA',          lat: 33.94,  lng:-118.41,  fuelPrice: 550,  repairMod: 1.0 },
  { id: 'vancouver',     name: 'Vancouver',       country: 'Canada',       lat: 49.28,  lng:-123.12,  fuelPrice: 530,  repairMod: 1.05 },
  { id: 'osaka',         name: 'Osaka',           country: 'Japan',        lat: 34.69,  lng: 135.50,  fuelPrice: 590,  repairMod: 1.15 },
  { id: 'busan',         name: 'Busan',           country: 'South Korea',  lat: 35.18,  lng: 129.08,  fuelPrice: 510,  repairMod: 0.90 },
  { id: 'antwerp',       name: 'Antwerp',         country: 'Belgium',      lat: 51.22,  lng:   4.40,  fuelPrice: 575,  repairMod: 1.10 },
];

/* ---- Ship catalogue ---- */
const SHIP_TYPES = [
  {
    id: 'coastal_trader',
    name: 'Coastal Trader',
    shipClass: 'Small',
    price: 800000,
    maxCargo: 3000,
    maxFuel: 600,
    baseFuelRate: 8,
    refSpeed: 10,
    maxSpeed: 14,
    minSpeed: 6,
    crew: 15,
    crewWage: 120,
    maintPerDay: 400,
    description: 'A small but reliable coastal trading vessel. Good for short routes and learning the ropes.'
  },
  {
    id: 'island_freighter',
    name: 'Island Freighter',
    shipClass: 'Small',
    price: 1400000,
    maxCargo: 5500,
    maxFuel: 1000,
    baseFuelRate: 12,
    refSpeed: 11,
    maxSpeed: 15,
    minSpeed: 6,
    crew: 20,
    crewWage: 130,
    maintPerDay: 600,
    description: 'A versatile freighter suited for inter-island and medium-range routes.'
  },
  {
    id: 'ocean_freighter',
    name: 'Ocean Freighter',
    shipClass: 'Medium',
    price: 3000000,
    maxCargo: 12000,
    maxFuel: 2200,
    baseFuelRate: 22,
    refSpeed: 12,
    maxSpeed: 17,
    minSpeed: 7,
    crew: 28,
    crewWage: 140,
    maintPerDay: 900,
    description: 'A sturdy ocean-going freighter capable of crossing any sea.'
  },
  {
    id: 'bulk_carrier',
    name: 'Bulk Carrier',
    shipClass: 'Large',
    price: 5500000,
    maxCargo: 25000,
    maxFuel: 3800,
    baseFuelRate: 35,
    refSpeed: 13,
    maxSpeed: 16,
    minSpeed: 7,
    crew: 32,
    crewWage: 150,
    maintPerDay: 1200,
    description: 'A large bulk carrier for heavy cargo loads. Efficient on long hauls.'
  },
  {
    id: 'container_ship',
    name: 'Container Ship',
    shipClass: 'Large',
    price: 9000000,
    maxCargo: 40000,
    maxFuel: 5500,
    baseFuelRate: 50,
    refSpeed: 14,
    maxSpeed: 20,
    minSpeed: 8,
    crew: 38,
    crewWage: 160,
    maintPerDay: 1800,
    description: 'A modern container vessel. Fast and high-capacity for premium cargo.'
  },
  {
    id: 'supertanker',
    name: 'Supertanker',
    shipClass: 'Very Large',
    price: 16000000,
    maxCargo: 80000,
    maxFuel: 9000,
    baseFuelRate: 75,
    refSpeed: 13,
    maxSpeed: 17,
    minSpeed: 6,
    crew: 42,
    crewWage: 170,
    maintPerDay: 2500,
    description: 'A massive supertanker. Enormous cargo capacity but expensive to operate.'
  },
];

/* ---- Cargo types and base pay rates ---- */
const CARGO_TYPES = [
  { id: 'general',     name: 'General Cargo',  baseRate: 22, icon: '📦' },
  { id: 'containers',  name: 'Containers',     baseRate: 30, icon: '🏗️' },
  { id: 'bulk',        name: 'Bulk Materials', baseRate: 16, icon: '\u26f0\ufe0f' },
  { id: 'oil',         name: 'Crude Oil',      baseRate: 20, icon: '🛢️' },
  { id: 'chemicals',   name: 'Chemicals',      baseRate: 40, icon: '⚗️' },
  { id: 'vehicles',    name: 'Vehicles',       baseRate: 50, icon: '🚗' },
  { id: 'grain',       name: 'Grain',          baseRate: 18, icon: '🌾' },
  { id: 'electronics', name: 'Electronics',    baseRate: 55, icon: '💻' },
];

/* ---- Rankings ---- */
const RANKS = [
  { title: 'Deckhand',         minWealth: 0 },
  { title: 'Bosun',            minWealth: 600000 },
  { title: 'Third Mate',       minWealth: 1800000 },
  { title: 'Second Mate',      minWealth: 4000000 },
  { title: 'First Mate',       minWealth: 8000000 },
  { title: 'Captain',          minWealth: 15000000 },
  { title: 'Commodore',        minWealth: 30000000 },
  { title: 'Admiral',          minWealth: 60000000 },
  { title: 'Shipping Magnate', minWealth: 100000000 },
];

const WIN_THRESHOLD = 100000000; // $100 M

const STARTING_CASH = 2000000; // $2 M

/* ---- Simplified continent outlines [lat, lng] ---- */
const CONTINENTS = [
  // North America
  { color: '#1b3a4b', points: [
    [83,-70],[78,-75],[72,-80],[68,-65],[60,-60],[52,-55],[45,-64],[43,-66],
    [41,-70],[30,-82],[26,-80],[25,-90],[28,-97],[26,-97],[20,-105],[15,-92],
    [15,-87],[10,-84],[8,-77],[8,-80],[15,-88],[18,-105],[22,-110],[30,-115],
    [32,-117],[34,-120],[38,-122],[42,-124],[48,-125],[55,-132],[58,-137],
    [60,-147],[62,-152],[64,-153],[66,-168],[68,-165],[70,-162],[71,-156],
    [68,-145],[62,-140],[60,-138],[58,-135],[56,-133],[52,-130],[52,-132],
    [60,-145],[65,-168],[71,-164],[72,-162],[74,-156],[71,-152],[65,-141],
    [61,-139],[57,-136],[64,-141],[72,-157],[75,-160],[76,-155],[74,-145],
    [73,-130],[75,-120],[80,-100],[83,-82],[83,-70]
  ]},
  // South America
  { color: '#1b3a4b', points: [
    [12,-70],[11,-60],[7,-52],[2,-50],[-2,-44],[-5,-35],[-8,-35],[-13,-38],
    [-15,-39],[-20,-40],[-23,-42],[-28,-48],[-33,-52],[-38,-58],[-42,-63],
    [-46,-67],[-50,-70],[-52,-69],[-54,-68],[-55,-66],[-54,-70],[-52,-75],
    [-46,-76],[-42,-73],[-38,-73],[-33,-72],[-27,-71],[-18,-71],[-14,-76],
    [-7,-80],[-2,-80],[2,-78],[6,-77],[10,-72],[12,-70]
  ]},
  // Europe
  { color: '#1b3a4b', points: [
    [71,-25],[71,28],[70,30],[68,28],[65,25],[60,25],[58,10],[56,8],
    [54,10],[54,14],[52,15],[50,20],[48,18],[46,16],[44,28],[42,28],
    [40,26],[38,24],[36,23],[36,-5],[37,-8],[38,-9],[40,-9],[43,-9],
    [44,-1],[46,-2],[48,-5],[49,0],[51,2],[52,5],[54,8],[56,8],
    [57,12],[60,5],[62,5],[64,10],[68,15],[70,18],[71,25],[71,-25]
  ]},
  // Africa
  { color: '#1b3a4b', points: [
    [37,-10],[37,10],[33,12],[32,32],[30,33],[22,37],[18,40],[12,44],
    [10,42],[5,42],[0,42],[-5,40],[-10,40],[-15,40],[-20,35],[-26,33],
    [-34,26],[-35,20],[-34,18],[-30,16],[-20,12],[-10,14],[-5,9],[0,10],
    [5,1],[5,-5],[8,-14],[15,-17],[20,-17],[25,-15],[28,-13],[32,-8],
    [35,-5],[36,-2],[37,-10]
  ]},
  // Asia
  { color: '#1b3a4b', points: [
    [71,30],[75,55],[78,70],[77,100],[75,120],[72,135],[68,170],[65,177],
    [63,175],[58,160],[55,142],[50,140],[46,143],[44,145],[42,132],
    [38,130],[35,128],[34,127],[30,122],[25,120],[22,114],[20,110],
    [12,109],[8,108],[5,105],[1,104],[-8,112],[-8,115],[-5,120],
    [3,115],[6,116],[7,118],[5,118],[0,110],[0,105],[5,100],[10,99],
    [15,100],[20,106],[22,108],[22,113],[25,119],[30,121],
    [35,128],[38,130],[42,132],[44,145],[46,143],[50,140],[52,140],
    [55,143],[60,163],[63,170],[64,175],[65,178],[69,170],
    [72,140],[75,125],[77,105],[78,80],[76,68],[75,60],[72,40],[71,30]
  ]},
  // Australia
  { color: '#1b3a4b', points: [
    [-11,131],[-12,136],[-14,142],[-18,146],[-20,149],[-24,152],
    [-28,153],[-32,152],[-35,151],[-37,150],[-39,147],[-38,144],
    [-35,137],[-34,135],[-33,132],[-32,128],[-32,115],[-25,113],
    [-20,114],[-16,123],[-14,127],[-12,130],[-11,131]
  ]},
  // Greenland
  { color: '#1b3a4b', points: [
    [83,-30],[83,-55],[80,-65],[78,-70],[76,-68],[74,-58],[72,-52],
    [68,-50],[66,-44],[65,-40],[68,-30],[70,-22],[72,-20],[76,-18],
    [78,-20],[80,-22],[82,-28],[83,-30]
  ]},
];

/* ---- Random events ---- */
const EVENTS = [
  {
    id: 'storm',
    title: 'Storm Warning!',
    description: 'Heavy weather ahead! Meteorological reports indicate a severe storm on your route. How should the captain proceed?',
    probability: 0.12,
    options: [
      { text: 'Push through at full speed', effects: { conditionDmg: [10, 25], cargoLossPct: [0, 5], daysMod: -0.03 } },
      { text: 'Reduce speed and ride it out', effects: { conditionDmg: [3, 10], daysMod: 0.08 } },
      { text: 'Seek shelter and wait', effects: { conditionDmg: [0, 3], daysMod: 0.15 } },
    ]
  },
  {
    id: 'mechanical',
    title: 'Mechanical Failure',
    description: 'The chief engineer reports a serious problem with the main engine. Immediate action is required.',
    probability: 0.08,
    options: [
      { text: 'Attempt repairs at sea', effects: { conditionDmg: [3, 12], daysMod: 0.05, cashCost: [5000, 15000] } },
      { text: 'Reduce to half speed', effects: { conditionDmg: [0, 3], daysMod: 0.15 } },
      { text: 'Divert to nearest port', effects: { conditionDmg: [0, 2], daysMod: 0.25, cashCost: [10000, 30000] } },
    ]
  },
  {
    id: 'pirates',
    title: 'Pirate Activity Detected',
    description: 'Radar shows suspicious vessels approaching. The crew is nervous. What are your orders?',
    probability: 0.06,
    options: [
      { text: 'Increase speed and outrun them', effects: { fuelExtraPct: [10, 25], daysMod: -0.05 } },
      { text: 'Maintain course and hope for the best', effects: { cashCost: [0, 80000], cargoLossPct: [0, 15], conditionDmg: [0, 10] } },
      { text: 'Change course to avoid the area', effects: { daysMod: 0.20, fuelExtraPct: [5, 15] } },
    ]
  },
  {
    id: 'favorable_current',
    title: 'Favorable Current',
    description: 'The navigator reports an unusually strong favorable current. Your ship is making excellent time!',
    probability: 0.10,
    options: [
      { text: 'Ride the current and save fuel', effects: { fuelSavePct: [8, 20], daysMod: -0.08 } },
      { text: 'Maintain set speed', effects: { daysMod: -0.05 } },
    ]
  },
  {
    id: 'crew_dispute',
    title: 'Crew Dispute',
    description: 'A dispute has broken out among the crew members. Morale is dropping and work efficiency is suffering.',
    probability: 0.07,
    options: [
      { text: 'Offer a bonus to settle things', effects: { cashCost: [8000, 30000] } },
      { text: 'Enforce strict discipline', effects: { daysMod: 0.05, conditionDmg: [0, 3] } },
      { text: 'Let the first mate handle it', effects: { daysMod: 0.10 } },
    ]
  },
  {
    id: 'medical_emergency',
    title: 'Medical Emergency',
    description: 'A crew member has fallen seriously ill. The ship\'s medical supplies are limited.',
    probability: 0.05,
    options: [
      { text: 'Divert to nearest port for treatment', effects: { daysMod: 0.15, cashCost: [10000, 35000] } },
      { text: 'Treat on board and continue', effects: { daysMod: 0.05, cashCost: [2000, 8000] } },
    ]
  },
  {
    id: 'salvage',
    title: 'Floating Cargo Spotted',
    description: 'Your lookout has spotted floating cargo containers adrift. They appear to contain valuable goods.',
    probability: 0.05,
    options: [
      { text: 'Attempt to salvage', effects: { daysMod: 0.15, cashGain: [20000, 100000], conditionDmg: [0, 5] } },
      { text: 'Report and continue on course', effects: {} },
    ]
  },
  {
    id: 'distress_signal',
    title: 'Distress Signal',
    description: 'You\'ve received a distress signal from a vessel in trouble. International maritime law requires assistance.',
    probability: 0.06,
    options: [
      { text: 'Render assistance immediately', effects: { daysMod: 0.10, cashGain: [5000, 50000], fuelExtraPct: [2, 8] } },
      { text: 'Report to coast guard and continue', effects: { daysMod: 0.05 } },
    ]
  },
  {
    id: 'port_inspection',
    title: 'Port Authority Inspection',
    description: 'Upon approaching your destination, port authorities demand an inspection of your vessel and cargo.',
    probability: 0.08,
    options: [
      { text: 'Comply fully with the inspection', effects: { daysMod: 0.10 } },
      { text: 'Expedite with paperwork fees', effects: { cashCost: [5000, 25000], daysMod: 0.02 } },
    ]
  },
  {
    id: 'fuel_leak',
    title: 'Fuel Leak Detected',
    description: 'Engineers have discovered a fuel leak in one of the tanks. You\'re losing fuel faster than expected.',
    probability: 0.06,
    options: [
      { text: 'Attempt to patch at sea', effects: { conditionDmg: [2, 8], fuelExtraPct: [5, 10], daysMod: 0.05 } },
      { text: 'Reduce speed to minimize loss', effects: { fuelExtraPct: [10, 20], daysMod: 0.20 } },
      { text: 'Accept the loss and continue', effects: { fuelExtraPct: [15, 30] } },
    ]
  },
];
