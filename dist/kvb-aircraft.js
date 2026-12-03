'use strict';

// Each entry represents one question in a full KVB round.
const kvbRoster = [
  'f18', 'su27', 'c17', 'mig29', 'uh60', 'gripen', 'f15', 'tornado',
  'typhoon', 'su34', 'su25', 'f16', 'a10', 'su24', 'c5', 'ah64',
  'tu160', 'c130', 'b1b', 'tu22m', 'tu95', 'mi-35', 'an124', 'il76',
  'b52', 'mi-28', 'ah1', 'mi-8', 'ch47', 'ka-52', 'su35', 'yak130',
  'l39', 'su57', 'f22', 'f35', 'av8b', 'su30ru', 'mig31', 'a50',
  'b2', 'b21', 'rafale', 'mirage2000', 'ka-50', 'uh1', 'tiger', 'ah1w',
  'aw101', 'nh90', 'ch53', 'sh3', 'mi-26', 'mi-24', 'v22', 'mi-2',
  'forpostr', 'orlan10', 'shahed136', 'mq9', 'eleron3', 'rq4', 'forpost', 'mq1'
];

const kvbNames = {
  su27: 'Sukhoi Su-27 Flanker',
  mig29: 'MiG-29 Fulcrum',
  su34: 'Sukhoi Su-34 Fullback',
  su25: 'Sukhoi Su-25 Frogfoot',
  su24: 'Sukhoi Su-24 Fencer',
  tu160: 'Tupolev Tu-160 Blackjack',
  tu22m: 'Tupolev Tu-22M Backfire',
  tu95: 'Tupolev Tu-95 Bear',
  an124: 'Antonov An-124 Ruslan (Condor)',
  il76: 'Ilyushin Il-76 Candid',
  'mi-8': 'Mil Mi-8 / Mi-17 Hip',
  'ka-52': 'Kamov Ka-52 Alligator (Hokum-B)',
  su35: 'Sukhoi Su-35 Flanker-E',
  yak130: 'Yakovlev Yak-130 Mitten',
  su57: 'Sukhoi Su-57 Felon',
  mig31: 'MiG-31 Foxhound',
  'ka-50': 'Kamov Ka-50 Black Shark (Hokum-A)',
  tiger: 'Eurocopter EC665 Tiger',
  aw101: 'EH101 / AW101 Merlin'
};

// The first credited image for each new type is its library photo.
const kvbNewTypes = [
  { id: 'mi-35', type: 'helicopters', name: 'Mil Mi-35M Hind', origin: 'Russia', family: 'hind',
    note: 'The Mi-35M is a modernized member of the Mi-24 Hind family.' },
  { id: 'av8b', type: 'jets', name: 'AV-8B Harrier II', origin: 'United States / United Kingdom', family: 'harrier',
    note: 'The AV-8B is the second-generation Harrier, developed by McDonnell Douglas and British Aerospace.' },
  { id: 'su30ru', type: 'jets', name: 'Sukhoi Su-30 Flanker', origin: 'Soviet Union / Russia', family: 'flanker',
    note: 'The Su-30 is a two-seat member of the Flanker family. This gallery features the Su-30SM variant.' },
  { id: 'a50', type: 'heavy', name: 'Beriev A-50 Mainstay', origin: 'Soviet Union', family: 'il76',
    note: 'The A-50 is based on the Il-76. Its large circular radar disc sits above the fuselage.' },
  { id: 'b21', type: 'heavy', name: 'B-21 Raider', origin: 'United States',
    note: 'The B-21 is a flying wing with a broad, smooth leading edge and no vertical tail.' },
  { id: 'ah1w', type: 'helicopters', name: 'AH-1W Super Cobra', origin: 'United States', family: 'cobra',
    note: 'The AH-1W has a two-bladed main rotor. The later AH-1Z Viper has four blades.' },
  { id: 'sh3', type: 'helicopters', name: 'SH-3 Sea King', origin: 'United States',
    note: 'The Sea King has a boat-shaped lower fuselage and a float on each side.' },
  { id: 'v22', type: 'tiltrotors', name: 'V-22 Osprey', origin: 'United States',
    note: 'The Osprey is a tiltrotor with a large rotor at each wingtip.' },
  { id: 'forpostr', type: 'drones', name: 'Forpost-R', origin: 'Russia', family: 'forpost',
    note: 'The Forpost-R is the Russian-developed successor to the original Forpost.' },
  { id: 'orlan10', type: 'drones', name: 'Orlan-10', origin: 'Russia',
    note: 'The Orlan-10 is a small propeller aircraft built by the Special Technology Center.' },
  { id: 'shahed136', type: 'drones', name: 'Shahed-136', origin: 'Iran',
    note: 'The Shahed-136 has a triangular wing and a rear-mounted propeller.' },
  { id: 'mq9', type: 'drones', name: 'MQ-9 Reaper', origin: 'United States',
    note: 'General Atomics developed the Reaper after the smaller Predator.' },
  { id: 'eleron3', type: 'drones', name: 'Eleron-3', origin: 'Russia',
    note: 'ENICS developed the Eleron-3 family of small flying-wing aircraft.' },
  { id: 'rq4', type: 'drones', name: 'RQ-4 Global Hawk', origin: 'United States',
    note: 'The Global Hawk has a rounded nose, long wings and a jet engine above the fuselage.' },
  { id: 'forpost', type: 'drones', name: 'Forpost', origin: 'Israel / Russia', family: 'forpost',
    note: 'The original Forpost is the Russian license-built version of the Israeli Searcher II.' },
  { id: 'mq1', type: 'drones', name: 'MQ-1 Predator', origin: 'United States',
    note: 'The MQ-1 Predator has long wings, a rear propeller and downward-angled tail fins.' }
];
