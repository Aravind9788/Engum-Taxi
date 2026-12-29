import {
  CityZone,
  Coupon,
  DriverInfo,
  FaqItem,
  PaymentMethod,
  Place,
  RentalPackage,
} from '@/types/taxi';

export const DEMO_CITIES: CityZone[] = [
  {
    id: 1,
    slug: 'coimbatore',
    name: 'Coimbatore',
    center: { latitude: 11.0168, longitude: 76.9558 },
    polygon: [
      { latitude: 11.12, longitude: 76.84 },
      { latitude: 11.14, longitude: 77.08 },
      { latitude: 10.92, longitude: 77.12 },
      { latitude: 10.89, longitude: 76.88 },
      { latitude: 10.98, longitude: 76.81 },
    ],
    supportPhone: '+91 422 400 0100',
    phoneBookingNumber: '+91 422 456 7890',
    pickupHubs: [
      {
        id: 'hub-cbe-airport',
        name: 'Coimbatore International Airport',
        type: 'airport',
        location: { latitude: 11.03, longitude: 77.0434 },
        snappedGate: 'Terminal Arrival Gate 2 — Engum Bay',
        radiusKm: 1.2,
      },
      {
        id: 'hub-cbe-rail',
        name: 'Coimbatore Junction Station',
        type: 'rail',
        location: { latitude: 10.9968, longitude: 76.9661 },
        snappedGate: 'Main Exit Gate — Prepaid Stand',
        radiusKm: 0.6,
      },
      {
        id: 'hub-cbe-mall',
        name: 'Brookefields Mall',
        type: 'mall',
        location: { latitude: 11.0086, longitude: 76.9598 },
        snappedGate: 'East Atrium Drop/Pickup Zone',
        radiusKm: 0.4,
      },
      {
        id: 'hub-cbe-hosp',
        name: 'KMCH Medical Center',
        type: 'hospital',
        location: { latitude: 11.0419, longitude: 77.0405 },
        snappedGate: 'Emergency Main Porch — Gate A',
        radiusKm: 0.5,
      },
    ],
    prominentPlaces: [
      { id: 'plc-cbe-1', name: 'Gandhipuram Town Hall', address: 'Cross Cut Road, Gandhipuram, Coimbatore', category: 'landmark', location: { latitude: 11.0183, longitude: 76.9673 }, citySlug: 'coimbatore' },
      { id: 'plc-cbe-2', name: 'RS Puram DB Road', address: 'Diwan Bahadur Rd, RS Puram, Coimbatore', category: 'landmark', location: { latitude: 11.0096, longitude: 76.9504 }, citySlug: 'coimbatore' },
      { id: 'plc-cbe-3', name: 'Coimbatore International Airport', address: 'Civil Aerodrome Post, Peelamedu', category: 'airport', location: { latitude: 11.03, longitude: 77.0434 }, citySlug: 'coimbatore', isPickupHub: true, hubNote: 'Pickup bay: Arrival Gate 2' },
      { id: 'plc-cbe-4', name: 'Coimbatore Junction Station', address: 'State Bank Road, Gopalapuram', category: 'rail', location: { latitude: 10.9968, longitude: 76.9661 }, citySlug: 'coimbatore', isPickupHub: true, hubNote: 'Pickup bay: Main Exit Gate' },
      { id: 'plc-cbe-5', name: 'TIDEL Park Coimbatore', address: 'Elcot SEZ, Vilankurichi, Peelamedu', category: 'work', location: { latitude: 11.0283, longitude: 77.0268 }, citySlug: 'coimbatore' },
      { id: 'plc-cbe-6', name: 'Brookefields Mall', address: 'Dr Krishnasamy Mudaliyar Rd', category: 'mall', location: { latitude: 11.0086, longitude: 76.9598 }, citySlug: 'coimbatore', isPickupHub: true, hubNote: 'Pickup bay: East Atrium' },
      { id: 'plc-cbe-7', name: 'Race Course Road', address: 'Race Course, Coimbatore', category: 'landmark', location: { latitude: 10.9994, longitude: 76.9765 }, citySlug: 'coimbatore' },
      { id: 'plc-cbe-8', name: 'PSG Tech Campus', address: 'Avinashi Rd, Peelamedu', category: 'landmark', location: { latitude: 11.0247, longitude: 77.0028 }, citySlug: 'coimbatore' },
    ],
  },
  {
    id: 2,
    slug: 'chennai',
    name: 'Chennai',
    center: { latitude: 13.0827, longitude: 80.2707 },
    polygon: [
      { latitude: 13.2, longitude: 80.1 },
      { latitude: 13.2, longitude: 80.34 },
      { latitude: 12.88, longitude: 80.32 },
      { latitude: 12.88, longitude: 80.08 },
    ],
    supportPhone: '+91 44 4000 0200',
    phoneBookingNumber: '+91 44 4567 8900',
    pickupHubs: [
      { id: 'hub-maa-airport', name: 'Chennai International Airport', type: 'airport', location: { latitude: 12.9941, longitude: 80.1709 }, snappedGate: 'Domestic Terminal P2 — Engum Zone', radiusKm: 1.5 },
    ],
    prominentPlaces: [
      { id: 'plc-maa-1', name: 'T. Nagar Pondy Bazaar', address: 'Sir Thyagaraya Rd, T. Nagar, Chennai', category: 'landmark', location: { latitude: 13.0418, longitude: 80.2341 }, citySlug: 'chennai' },
      { id: 'plc-maa-2', name: 'Chennai Central Station', address: 'Wall Tax Rd, Park Town, Chennai', category: 'rail', location: { latitude: 13.0827, longitude: 80.2755 }, citySlug: 'chennai', isPickupHub: true, hubNote: 'Pickup bay: Suburban Gate' },
      { id: 'plc-maa-3', name: 'Marina Beach Promenade', address: 'Kamarajar Salai, Triplicane, Chennai', category: 'landmark', location: { latitude: 13.0499, longitude: 80.2824 }, citySlug: 'chennai' },
      { id: 'plc-maa-4', name: 'Chennai International Airport', address: 'Meenambakkam, Chennai', category: 'airport', location: { latitude: 12.9941, longitude: 80.1709 }, citySlug: 'chennai', isPickupHub: true, hubNote: 'Pickup bay: Domestic P2' },
    ],
  },
  {
    id: 3,
    slug: 'madurai',
    name: 'Madurai',
    center: { latitude: 9.9252, longitude: 78.1198 },
    polygon: [
      { latitude: 10.02, longitude: 78.02 },
      { latitude: 10.02, longitude: 78.22 },
      { latitude: 9.83, longitude: 78.22 },
      { latitude: 9.83, longitude: 78.02 },
    ],
    supportPhone: '+91 452 400 0300',
    phoneBookingNumber: '+91 452 456 7890',
    pickupHubs: [
      { id: 'hub-ixm-rail', name: 'Madurai Junction', type: 'rail', location: { latitude: 9.9195, longitude: 78.1101 }, snappedGate: 'West Entry — Engum Point', radiusKm: 0.6 },
    ],
    prominentPlaces: [
      { id: 'plc-ixm-1', name: 'Meenakshi Amman Temple', address: 'Madurai Main, Madurai', category: 'landmark', location: { latitude: 9.9195, longitude: 78.1193 }, citySlug: 'madurai' },
      { id: 'plc-ixm-2', name: 'Madurai Junction', address: 'West Veli St, Madurai', category: 'rail', location: { latitude: 9.9195, longitude: 78.1101 }, citySlug: 'madurai', isPickupHub: true },
      { id: 'plc-ixm-3', name: 'Mattuthavani Bus Stand', address: 'KK Nagar, Madurai', category: 'landmark', location: { latitude: 9.9462, longitude: 78.1558 }, citySlug: 'madurai' },
    ],
  },
  {
    id: 4,
    slug: 'trichy',
    name: 'Trichy',
    center: { latitude: 10.7905, longitude: 78.7047 },
    polygon: [
      { latitude: 10.89, longitude: 78.6 },
      { latitude: 10.89, longitude: 78.8 },
      { latitude: 10.69, longitude: 78.8 },
      { latitude: 10.69, longitude: 78.6 },
    ],
    supportPhone: '+91 431 400 0400',
    phoneBookingNumber: '+91 431 456 7890',
    pickupHubs: [],
    prominentPlaces: [
      { id: 'plc-trz-1', name: 'Trichy Central Bus Stand', address: 'Cantonment, Trichy', category: 'landmark', location: { latitude: 10.7966, longitude: 78.6869 }, citySlug: 'trichy' },
      { id: 'plc-trz-2', name: 'Srirangam Temple', address: 'Srirangam, Trichy', category: 'landmark', location: { latitude: 10.8624, longitude: 78.6901 }, citySlug: 'trichy' },
    ],
  },
  {
    id: 5,
    slug: 'salem',
    name: 'Salem',
    center: { latitude: 11.6643, longitude: 78.146 },
    polygon: [
      { latitude: 11.76, longitude: 78.04 },
      { latitude: 11.76, longitude: 78.25 },
      { latitude: 11.56, longitude: 78.25 },
      { latitude: 11.56, longitude: 78.04 },
    ],
    supportPhone: '+91 427 400 0500',
    phoneBookingNumber: '+91 427 456 7890',
    pickupHubs: [],
    prominentPlaces: [
      { id: 'plc-slm-1', name: 'Salem Junction', address: 'Suramangalam, Salem', category: 'rail', location: { latitude: 11.6691, longitude: 78.1112 }, citySlug: 'salem' },
      { id: 'plc-slm-2', name: 'Five Roads', address: 'Meyyanur, Salem', category: 'landmark', location: { latitude: 11.6649, longitude: 78.1376 }, citySlug: 'salem' },
    ],
  },
  {
    id: 6,
    slug: 'erode',
    name: 'Erode',
    center: { latitude: 11.341, longitude: 77.7172 },
    polygon: [
      { latitude: 11.42, longitude: 77.62 },
      { latitude: 11.42, longitude: 77.81 },
      { latitude: 11.26, longitude: 77.81 },
      { latitude: 11.26, longitude: 77.62 },
    ],
    supportPhone: '+91 424 400 0600',
    phoneBookingNumber: '+91 424 456 7890',
    pickupHubs: [],
    prominentPlaces: [
      { id: 'plc-erd-1', name: 'Erode Junction', address: 'Station Rd, Erode', category: 'rail', location: { latitude: 11.3282, longitude: 77.7267 }, citySlug: 'erode' },
      { id: 'plc-erd-2', name: 'Perundurai Road Bus Stand', address: 'Perundurai Rd, Erode', category: 'landmark', location: { latitude: 11.3412, longitude: 77.7165 }, citySlug: 'erode' },
    ],
  },
  {
    id: 7,
    slug: 'tirupur',
    name: 'Tirupur',
    center: { latitude: 11.1085, longitude: 77.3411 },
    polygon: [
      { latitude: 11.19, longitude: 77.25 },
      { latitude: 11.19, longitude: 77.44 },
      { latitude: 11.02, longitude: 77.44 },
      { latitude: 11.02, longitude: 77.25 },
    ],
    supportPhone: '+91 421 400 0700',
    phoneBookingNumber: '+91 421 456 7890',
    pickupHubs: [],
    prominentPlaces: [
      { id: 'plc-tup-1', name: 'Tirupur Railway Station', address: 'Kumaran Rd, Tirupur', category: 'rail', location: { latitude: 11.1089, longitude: 77.3398 }, citySlug: 'tirupur' },
      { id: 'plc-tup-2', name: 'Avinashi Road', address: 'PN Rd Junction, Tirupur', category: 'landmark', location: { latitude: 11.1243, longitude: 77.3264 }, citySlug: 'tirupur' },
    ],
  },
  {
    id: 8,
    slug: 'vellore',
    name: 'Vellore',
    center: { latitude: 12.9165, longitude: 79.1325 },
    polygon: [
      { latitude: 13.0, longitude: 79.04 },
      { latitude: 13.0, longitude: 79.22 },
      { latitude: 12.83, longitude: 79.22 },
      { latitude: 12.83, longitude: 79.04 },
    ],
    supportPhone: '+91 416 400 0800',
    phoneBookingNumber: '+91 416 456 7890',
    pickupHubs: [],
    prominentPlaces: [
      { id: 'plc-vlr-1', name: 'CMC Hospital Vellore', address: 'Ida Scudder Rd, Vellore', category: 'hospital', location: { latitude: 12.9247, longitude: 79.1349 }, citySlug: 'vellore', isPickupHub: true, hubNote: 'Pickup bay: Gate 1' },
      { id: 'plc-vlr-2', name: 'VIT University', address: 'Katpadi, Vellore', category: 'landmark', location: { latitude: 12.9692, longitude: 79.1559 }, citySlug: 'vellore' },
    ],
  },
  {
    id: 9,
    slug: 'hosur',
    name: 'Hosur',
    center: { latitude: 12.7409, longitude: 77.8253 },
    polygon: [
      { latitude: 12.82, longitude: 77.74 },
      { latitude: 12.82, longitude: 77.91 },
      { latitude: 12.66, longitude: 77.91 },
      { latitude: 12.66, longitude: 77.74 },
    ],
    supportPhone: '+91 434 400 0900',
    phoneBookingNumber: '+91 434 456 7890',
    pickupHubs: [],
    prominentPlaces: [
      { id: 'plc-hsr-1', name: 'Hosur Bus Stand', address: 'Bagalur Rd, Hosur', category: 'landmark', location: { latitude: 12.7351, longitude: 77.8286 }, citySlug: 'hosur' },
      { id: 'plc-hsr-2', name: 'SIPCOT Industrial Complex', address: 'Phase 1, Hosur', category: 'work', location: { latitude: 12.7654, longitude: 77.8104 }, citySlug: 'hosur' },
    ],
  },
  {
    id: 10,
    slug: 'thanjavur',
    name: 'Thanjavur',
    center: { latitude: 10.787, longitude: 79.1378 },
    polygon: [
      { latitude: 10.86, longitude: 79.05 },
      { latitude: 10.86, longitude: 79.22 },
      { latitude: 10.71, longitude: 79.22 },
      { latitude: 10.71, longitude: 79.05 },
    ],
    supportPhone: '+91 436 240 1000',
    phoneBookingNumber: '+91 436 256 7890',
    pickupHubs: [],
    prominentPlaces: [
      { id: 'plc-tjv-1', name: 'Brihadeeswarar Temple', address: 'Balaganapathy Nagar, Thanjavur', category: 'landmark', location: { latitude: 10.7828, longitude: 79.1318 }, citySlug: 'thanjavur' },
      { id: 'plc-tjv-2', name: 'Thanjavur Junction', address: 'Gandhiji Rd, Thanjavur', category: 'rail', location: { latitude: 10.7796, longitude: 79.1397 }, citySlug: 'thanjavur' },
    ],
  },
];

export const DEFAULT_CITY = DEMO_CITIES[0];

export const DEFAULT_FAVORITES: Place[] = [
  { id: 'fav-home', name: 'Home', address: '42 East Sambandam Rd, RS Puram, Coimbatore', category: 'home', location: { latitude: 11.0108, longitude: 76.9488 }, citySlug: 'coimbatore' },
  { id: 'fav-work', name: 'Office', address: 'TIDEL Park, Elcot SEZ, Peelamedu, Coimbatore', category: 'work', location: { latitude: 11.0283, longitude: 77.0268 }, citySlug: 'coimbatore' },
];

export const RENTAL_PACKAGES: RentalPackage[] = [
  { id: 'ren-2', label: '2 hr • 20 km', hours: 2, distanceKm: 20, multiplier: 1.0 },
  { id: 'ren-4', label: '4 hr • 40 km', hours: 4, distanceKm: 40, multiplier: 1.65 },
  { id: 'ren-8', label: '8 hr • 80 km', hours: 8, distanceKm: 80, multiplier: 2.8 },
  { id: 'ren-12', label: '12 hr • 120 km', hours: 12, distanceKm: 120, multiplier: 3.7 },
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'upi', label: 'UPI', subtitle: 'GPay, PhonePe, Paytm' },
  { id: 'wallet', label: 'Engum Wallet', subtitle: 'Instant one-tap pay' },
  { id: 'card', label: 'Card', subtitle: 'Debit / Credit card' },
  { id: 'cash', label: 'Cash', subtitle: 'Pay driver after trip' },
];

export const AVAILABLE_COUPONS: Coupon[] = [
  { code: 'ENGUM50', title: '50% Off Eco Rides', description: 'Save up to ₹75 on your next local ride', discountPercent: 50, maxDiscount: 75, minFare: 80 },
  { code: 'FIRST100', title: 'Welcome Bonus', description: '30% off up to ₹100 on rides above ₹150', discountPercent: 30, maxDiscount: 100, minFare: 150 },
  { code: 'ECO20', title: 'Green Commute', description: '20% off EV & sedan rides, up to ₹60', discountPercent: 20, maxDiscount: 60, minFare: 100 },
];

export const MOCK_DRIVERS: DriverInfo[] = [
  { id: 'drv-101', name: 'Karthik Sundaram', rating: 4.9, tripsCount: 1842, phone: '+91 98400 11223', vehicleModel: 'Tata Tigor EV', vehicleNumber: 'TN 38 ET 4821', vehicleColor: 'Emerald White' },
  { id: 'drv-102', name: 'Meenakshi Priya', rating: 4.95, tripsCount: 930, phone: '+91 98400 44556', vehicleModel: 'MG ZS EV', vehicleNumber: 'TN 38 PK 2049', vehicleColor: 'Pearl Mint' },
  { id: 'drv-103', name: 'Arjun Prakash', rating: 4.82, tripsCount: 2514, phone: '+91 98400 77889', vehicleModel: 'Maruti Dzire Tour', vehicleNumber: 'TN 38 ET 9012', vehicleColor: 'Silver' },
  { id: 'drv-104', name: 'Senthil Kumar', rating: 4.78, tripsCount: 3120, phone: '+91 98400 33119', vehicleModel: 'Toyota Innova Crysta', vehicleNumber: 'TN 38 ET 7710', vehicleColor: 'Forest Green' },
];

export const QUICK_CHAT_REPLIES = [
  'I am at the pickup point',
  'Please wait 2 minutes',
  'Call me when you reach',
  'Coming down right now',
];

export const CANCEL_REASONS = [
  'Driver is taking too long',
  'Changed my pickup location',
  'Booked by mistake',
  'Found another ride',
  'Fare is higher than expected',
];

export const CALL_REQUEST_REASONS = [
  'Driver not reachable',
  'Share landmark directions',
  'Need help finding pickup bay',
  'Urgent trip update',
];

export const RATING_TAGS = [
  'Smooth Driving',
  'Clean Eco Cab',
  'On Time',
  'Polite Driver',
  'Great Route',
  'Good AC',
];

export const SUPPORT_CATEGORIES = [
  'Fare & Billing',
  'Driver Behavior',
  'Lost Item',
  'App Issue',
  'Safety Concern',
];

export const REMOVAL_REASONS = [
  'Switching cities',
  'Too few cabs nearby',
  'Fare pricing concerns',
  'App performance issues',
  'Just taking a break',
];

export const ICON_THEMES = [
  { id: 'default', label: 'Classic Emerald', accent: '#059669' },
  { id: 'pongal', label: 'Pongal Harvest', accent: '#D97706' },
  { id: 'republic', label: 'Tricolor Special', accent: '#2563EB' },
  { id: 'valentine', label: 'Pink Care', accent: '#DB2777' },
  { id: 'newyear', label: 'New Year Glow', accent: '#7C3AED' },
];

export const FAQ_ITEMS: FaqItem[] = [
  { id: 'faq-1', category: 'Booking', question: 'How do Pickup Hubs work?', answer: 'When you book near airports, railway stations, or malls, Engum Taxi snaps your pin to the closest designated pickup bay so your driver finds you faster.' },
  { id: 'faq-2', category: 'Payments', question: 'Can I switch payment to Cash mid-trip?', answer: 'Yes. Open your live tracking screen and tap "Switch to Cash" before the trip completes.' },
  { id: 'faq-3', category: 'Engum Club', question: 'How are Engum Coins earned and redeemed?', answer: 'Earn 5% of every completed trip fare as Engum Coins. Toggle "Use Engum Coins" on the booking sheet to redeem up to ₹50 per ride.' },
  { id: 'faq-4', category: 'Safety', question: 'How does the SOS button work?', answer: 'Tap SOS from Home or Live Tracking to share your trip details and live route with your saved emergency contacts and our safety desk.' },
  { id: 'faq-5', category: 'Corporate', question: 'What is Business profile mode?', answer: 'Switch to Business on the booking screen to add ride remarks and track corporate travel receipts separately.' },
];

export const SERVICE_CATEGORIES = [
  { id: 'local', label: 'Local', subtitle: 'City rides' },
  { id: 'auto', label: 'Auto', subtitle: 'Quick hops' },
  { id: 'bike', label: 'Bike', subtitle: 'Beat traffic' },
  { id: 'rental', label: 'Rental', subtitle: 'Hourly' },
  { id: 'outstation', label: 'Outstation', subtitle: 'Intercity' },
] as const;
