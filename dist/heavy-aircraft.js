'use strict';

const heavyAircraft = [
  {
    "id": "an124",
    "type": "heavy",
    "name": "Antonov An-124 Ruslan",
    "origin": "Soviet Union",
    "photo": "photos/an124.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:%D0%90%D0%BD%D1%82%D0%BE%D0%BD%D0%BE%D0%B2_%D0%90%D0%BD-124_9773054055093,_%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0_-_%D0%94%D0%BE%D0%BC%D0%BE%D0%B4%D0%B5%D0%B4%D0%BE%D0%B2%D0%BE_RP2297.jpg",
    "attribution": "Alex Beltyukov · CC BY-SA 3.0",
    "note": "Look for a wide, rounded forward fuselage, four engines and a low-set horizontal tail.",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    "id": "b1b",
    "type": "heavy",
    "name": "B-1B Lancer",
    "origin": "United States",
    "photo": "photos/b1b.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:B-1B_air_refueling.jpg",
    "attribution": "USAF · Public domain",
    "note": "Look for the long nose, blended wing roots and twin engine housings beneath them."
  },
  {
    "id": "b52",
    "type": "heavy",
    "name": "B-52 Stratofortress",
    "origin": "United States",
    "photo": "photos/b52.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Usaf.Boeing_B-52.jpg",
    "attribution": "US Air Force http://www.af.mil/ · Public domain",
    "note": "Look for eight engines grouped into four pods beneath long, swept wings."
  },
  {
    "id": "c130",
    "type": "heavy",
    "name": "C-130 Hercules",
    "origin": "United States",
    "photo": "photos/c130.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Lockheed_C-130_Hercules.jpg",
    "attribution": "U.S. Air Force photo by Tech. Sgt. Howard Blair · Public domain",
    "note": "Look for four propellers on a straight high wing and a blunt nose."
  },
  {
    "id": "c141",
    "type": "heavy",
    "name": "C-141 Starlifter",
    "origin": "United States",
    "photo": "photos/c141.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:C-141_Starlifter_58-4561.jpg",
    "attribution": "U.S. Air Force · Public domain",
    "note": "Look for the narrow fuselage, four slim engines and a high T-tail."
  },
  {
    "id": "c17",
    "type": "heavy",
    "name": "C-17 Globemaster III",
    "origin": "United States",
    "photo": "photos/c17.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:C-17_test_sortie.jpg",
    "attribution": "U.S. Air Force · Public domain",
    "note": "Look for upturned winglets, four underwing engines and a T-tail."
  },
  {
    "id": "c5",
    "type": "heavy",
    "name": "C-5 Galaxy",
    "origin": "United States",
    "photo": "photos/c5.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:C-5_Galaxy.jpg",
    "attribution": "USAF · Public domain",
    "note": "Look for four engines beneath a high wing, a T-tail and the tall, rounded nose."
  },
  {
    "id": "il76",
    "type": "heavy",
    "name": "Ilyushin Il-76",
    "origin": "Soviet Union",
    "photo": "photos/il76.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Il-76MD-90A_RF-78653.jpg",
    "attribution": "Ministry of Defence (Russia) · CC BY 4.0",
    "note": "Look for the glazed lower nose, four underwing engines and a T-tail.",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
  },
  {
    "id": "c160",
    "type": "heavy",
    "name": "Transall C-160",
    "origin": "France / Germany",
    "photo": "photos/c160.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Transall-c160.jpg",
    "attribution": "Sebastian Bartsch · CC BY-SA 4.0",
    "note": "Look for two large propellers, a high wing and raised rear fuselage.",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  {
    "id": "tu160",
    "type": "heavy",
    "name": "Tupolev Tu-160",
    "origin": "Soviet Union",
    "photo": "photos/tu160.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Tupolev_Tu-160_RF-94109.jpg",
    "attribution": "Alex Beltyukov · CC BY-SA 3.0",
    "note": "Look for the long pointed nose, swept tail and two broad engine housings under the wing roots.",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  {
    "id": "tu22m",
    "type": "heavy",
    "name": "Tupolev Tu-22M",
    "origin": "Soviet Union",
    "photo": "photos/tu22m.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Tupolev_Tu-22M3M_GEFEST_(19230388334).jpg",
    "attribution": "Dmitry Terekhov from Odintsovo, Russian Federation · CC BY-SA 2.0",
    "note": "Look for rectangular intakes on the fuselage sides and two exhausts at the tail.",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0"
  },
  {
    "id": "tu95",
    "type": "heavy",
    "name": "Tupolev Tu-95",
    "origin": "Soviet Union",
    "photo": "photos/tu95.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Tupolev_Tu-95_over_Moscow_Kustov_(cropped).jpg",
    "attribution": "Sergey Kustov · CC BY-SA 3.0",
    "note": "Look for four engines with paired propellers and long, swept wings.",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  }
];
