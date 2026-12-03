'use strict';

const alternateJetPhotos = {
  "a10": {
    "photo": "photos/a10-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Fairchild_Republic_A-10_Thunderbolt_II_-_32156159151.jpg",
    "attribution": "Master Sgt. William Greer, U.S. Air Force · Public domain"
  },
  "f15": {
    "photo": "photos/f15-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:F-15C_Eagle_from_the_44th_Fighter_Squadron_flies_during_a_routine_training_exercise_April_15,_2019.jpg",
    "attribution": "Airman 1st Class Matthew Seefeldt · Public domain"
  },
  "f16": {
    "photo": "photos/f16-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:ROCAF_F-16B_6826_Taxiing_at_Hualien_Air_Force_Base_20170923b.jpg",
    "attribution": "玄史生 · CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en"
  },
  "f18": {
    "photo": "photos/f18-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:FA-18C_desert_refueling.jpg",
    "attribution": "US Air Force · Public domain"
  },
  "f22": {
    "photo": "photos/f22-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:F-22_Raptor_edit1_(cropped).jpg",
    "attribution": "F-22_Raptor.JPG: Master Sgt. Andy Dunaway · Public domain"
  },
  "f35": {
    "photo": "photos/f35-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:F-35A_flight_(cropped).jpg",
    "attribution": "U.S. Air Force photo by Master Sgt. Donald R. Allen · Public domain"
  },
  "mig15": {
    "photo": "photos/mig15-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:USAF_MiG-15.jpg",
    "attribution": "Transferred from en.wikipedia to Commons.MiG-15 (original model) http://www.edwards.af.mil/gallery/yeager/docs_html/MiG-15.html · Public domain"
  },
  "mig17": {
    "photo": "photos/mig17-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:MiG-17_Takes_to_the_Sky_(cropped).jpg",
    "attribution": "Balon Greyjoy · CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en"
  },
  "mig19": {
    "photo": "photos/mig19-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Mikoyan-Gurevich_MiG-19S_Farmer_USAF.jpg",
    "attribution": "U.S. Air Force photo · Public domain"
  },
  "mig21": {
    "photo": "photos/mig21-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Croatian_MiG-21_(cropped).jpg",
    "attribution": "Gojanovic123456789 · CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "mig23": {
    "photo": "photos/mig23-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Mig-23-DNST8908431_JPG.jpg",
    "attribution": "DoD photo · Public domain"
  },
  "mig25": {
    "photo": "photos/mig25-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Mikoyan-Gurevich_MiG-25RB%2C_Russia_-_Air_Force_AN2195954.jpg",
    "attribution": "Alex Beltyukov - RuSpotters Team · CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "mig29": {
    "photo": "photos/mig29-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:VVS_100th_IMG_0691_(7727464290)_(cropped).jpg",
    "attribution": "Artem Katranzhi from Bakashikha, Russia · CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0"
  },
  "mig31": {
    "photo": "photos/mig31-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Mikoyan-Gurevich_MiG-31E_landing_at_Sormovo_(2007).jpg",
    "attribution": "Godot13 · CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "su17": {
    "photo": "photos/su17-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:71_Red_Sukhoi_Su-17M4_Russian_Air_Force_(8019093771).jpg",
    "attribution": "Aeroprints.com · CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "su24": {
    "photo": "photos/su24-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Sukhoi_Su-24_inflight_Mishin-2.jpg",
    "attribution": "Alexander Mishin · CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "su25": {
    "photo": "photos/su25-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Sukhoi_Su-25SM_(1).jpg",
    "attribution": "Vitaly V. Kuzmin · CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "su27": {
    "photo": "photos/su27-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Su-27_05.jpg",
    "attribution": "Unknown author · Public domain"
  },
  "su34": {
    "photo": "photos/su34-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:MAKS2015part1-10_(cropped).jpg",
    "attribution": "Vitaly V. Kuzmin · CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "su35": {
    "photo": "photos/su35-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Russian_Air_Force,_RF-81719,_Sukhoi_Su-35S_(49581740157).jpg",
    "attribution": "Anna Zvereva from Tallinn, Estonia · CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0"
  },
  "su57": {
    "photo": "photos/su57-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Sukhoi_Design_Bureau,_054,_Sukhoi_T-50_(Su-57_prototype)_(49581303977).jpg",
    "attribution": "Anna Zvereva from Tallinn, Estonia · CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0"
  },
  "su7": {
    "photo": "photos/su7-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Su-7UMK-1998.jpg",
    "attribution": "jno · CC BY-SA 1.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/1.0"
  },
  "yak130": {
    "photo": "photos/yak130-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Yakovlev_Yak-_130_(modify).jpg",
    "attribution": "Ministry of Defence · CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
  },
  "yak38": {
    "photo": "photos/yak38-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:Yak-38_(14598742).jpg",
    "attribution": "Vladimir Rodionov · CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "typhoon": {
    "photo": "photos/typhoon-alternate.webp",
    "credit": "https://commons.wikimedia.org/wiki/File:30+68_German_Air_Force_Eurofighter_Typhoon_EF2000_ILA_Berlin_2016_06.jpg",
    "attribution": "Julian Herzog · CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
  }
};
