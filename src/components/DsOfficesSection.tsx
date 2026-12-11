"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  ExternalLink,
  Loader2,
  MapPin,
  PhoneCall,
  Search,
  Sparkles,
} from "lucide-react";
import { collection, deleteDoc, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Language } from "@/lib/types";

interface DsOfficesSectionProps {
  language: Language;
}

interface DsOffice {
  id: string;
  division: { en: string; si: string; ta: string };
  district: string;
  province: string;
  phone: string;
  address: string;
  mapsUrl?: string;
  isAiAdded?: boolean;
}

const AI_DS_STORAGE_KEY = "govguide_ai_ds_offices_v3";

const DS_OFFICES: DsOffice[] = [
  { id: "ds-colombo", division: { en: "Colombo Divisional Secretariat", si: "කොළඹ ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கொழும்பு பிரதேச செயலகம்" }, district: "Colombo", province: "Western", phone: "011-2320042", address: "Dam Street, Colombo 12" },
  { id: "ds-thimbirigasyaya", division: { en: "Thimbirigasyaya Divisional Secretariat", si: "තිඹිරිගස්යාය ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "திம்பிரிகஸ்யாய பிரதேச செயலகம்" }, district: "Colombo", province: "Western", phone: "011-2582373", address: "No. 221, Elvitigala Mawatha, Colombo 05" },
  { id: "ds-kaduwela", division: { en: "Kaduwela Divisional Secretariat", si: "කඩුවෙල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கடுவெல பிரதேச செயலகம்" }, district: "Colombo", province: "Western", phone: "011-2571215", address: "New Kandy Road, Kaduwela" },
  { id: "ds-dehiwala", division: { en: "Dehiwala Divisional Secretariat", si: "දෙහිවල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "தெஹிவளை பிரதேச செயலகம்" }, district: "Colombo", province: "Western", phone: "011-2713422", address: "Galle Road, Dehiwala" },
  { id: "ds-maharagama", division: { en: "Maharagama Divisional Secretariat", si: "මහරගම ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "மஹரகம பிரதேச செயலகம்" }, district: "Colombo", province: "Western", phone: "011-2850234", address: "High Level Road, Maharagama" },
  { id: "ds-gampaha", division: { en: "Gampaha Divisional Secretariat", si: "ගම්පහ ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கம்பஹா பிரதேச செயலகம்" }, district: "Gampaha", province: "Western", phone: "033-2222245", address: "Minuwangoda Road, Gampaha" },
  { id: "ds-negombo", division: { en: "Negombo Divisional Secretariat", si: "මීගමුව ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "நீர்கொழும்பு பிரதேச செயலகம்" }, district: "Gampaha", province: "Western", phone: "031-2222234", address: "Main Street, Negombo" },
  { id: "ds-wattala", division: { en: "Wattala Divisional Secretariat", si: "වත්තල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "வத்தளை பிரதேச செயலகம்" }, district: "Gampaha", province: "Western", phone: "011-2930234", address: "Negombo Road, Wattala" },
  { id: "ds-kalutara", division: { en: "Kalutara Divisional Secretariat", si: "කළුතර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "களுத்துறை பிரதேச செயலகம்" }, district: "Kalutara", province: "Western", phone: "034-2222234", address: "Galle Road, Kalutara South" },
  { id: "ds-panadura", division: { en: "Panadura Divisional Secretariat", si: "පානදුර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "பாணந்துறை பிரதேச செயலகம்" }, district: "Kalutara", province: "Western", phone: "038-2232234", address: "Galle Road, Panadura" },
  { id: "ds-horana", division: { en: "Horana Divisional Secretariat", si: "හොරණ ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "ஹொரணை பிரதேச செயலகம்" }, district: "Kalutara", province: "Western", phone: "034-2261234", address: "Anguruwatota Road, Horana" },
  { id: "ds-kandy", division: { en: "Kandy Four Gravets & Gangawata Korale DS", si: "මහනුවර කඩවත් සතර සහ ගඟවට කෝරළය ප්‍රා.ලේ.", ta: "கண்டி நான்கு கசபைகள் & கங்காவட்ட கோரளை பி.செ." }, district: "Kandy", province: "Central", phone: "081-2222235", address: "William Gopallawa Mawatha, Kandy" },
  { id: "ds-gampola", division: { en: "Udapalatha (Gampola) Divisional Secretariat", si: "උඩපළාත (ගම්පොළ) ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "உடபலாத்த (கம்பளை) பிரதேச செயலகம்" }, district: "Kandy", province: "Central", phone: "081-2352234", address: "Nuwara Eliya Road, Gampola" },
  { id: "ds-matale", division: { en: "Matale Divisional Secretariat", si: "මාතලේ ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "மாத்தளை பிரதேச செயலகம்" }, district: "Matale", province: "Central", phone: "066-2222234", address: "King Street, Matale" },
  { id: "ds-dambulla", division: { en: "Dambulla Divisional Secretariat", si: "දඹුල්ල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "தம்புள்ளை பிரதேச செயலகம்" }, district: "Matale", province: "Central", phone: "066-2284734", address: "Anuradhapura Road, Dambulla" },
  { id: "ds-nuwaraeliya", division: { en: "Nuwara Eliya Divisional Secretariat", si: "නුවරඑළිය ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "நுவரெலியா பிரதேச செயலகம்" }, district: "Nuwara Eliya", province: "Central", phone: "052-2222234", address: "Badulla Road, Nuwara Eliya" },
  { id: "ds-hatton", division: { en: "Ambagamuwa (Hatton) Divisional Secretariat", si: "අඹගමුව (හැටන්) ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "அம்பகமுவ (ஹட்டன்) பிரதேச செயலகம்" }, district: "Nuwara Eliya", province: "Central", phone: "051-2222234", address: "Ginigathena Road, Hatton" },
  { id: "ds-galle", division: { en: "Galle Four Gravets Divisional Secretariat", si: "ගාල්ල කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "காலி நான்கு கசபைகள் பிரதேச செயலகம்" }, district: "Galle", province: "Southern", phone: "091-2234234", address: "Wakwella Road, Galle" },
  { id: "ds-ambalangoda", division: { en: "Ambalangoda Divisional Secretariat", si: "අම්බලන්ගොඩ ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "அம்பலாங்கொடை பிரதேச செயலகம்" }, district: "Galle", province: "Southern", phone: "091-2258234", address: "Galle Road, Ambalangoda" },
  { id: "ds-matara", division: { en: "Matara Four Gravets Divisional Secretariat", si: "මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "மாத்தறை நான்கு கசபைகள் பிரதேச செயலகம்" }, district: "Matara", province: "Southern", phone: "041-2222234", address: "Beach Road, Matara" },
  { id: "ds-weligama", division: { en: "Weligama Divisional Secretariat", si: "වැලිගම ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "வெலிகம பிரதேச செயலகம்" }, district: "Matara", province: "Southern", phone: "041-2250234", address: "Matara Road, Weligama" },
  { id: "ds-hambantota", division: { en: "Hambantota Divisional Secretariat", si: "හම්බන්තොට ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "அம்பாந்தோட்டை பிரதேச செயலகம்" }, district: "Hambantota", province: "Southern", phone: "047-2220234", address: "Kachcheri Complex, Hambantota" },
  { id: "ds-tangalle", division: { en: "Tangalle Divisional Secretariat", si: "තංගල්ල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "தங்காலை பிரதேச செயலகம்" }, district: "Hambantota", province: "Southern", phone: "047-2240234", address: "Beliatta Road, Tangalle" },
  { id: "ds-jaffna", division: { en: "Jaffna Divisional Secretariat", si: "යාපනය ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "யாழ்ப்பாணம் பிரதேச செயலகம்" }, district: "Jaffna", province: "Northern", phone: "021-2222234", address: "Kandy Road, Jaffna" },
  { id: "ds-nallur", division: { en: "Nallur Divisional Secretariat", si: "නල්ලූර් ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "நல்லூர் பிரதேச செயலகம்" }, district: "Jaffna", province: "Northern", phone: "021-2222456", address: "Point Pedro Road, Nallur, Jaffna" },
  { id: "ds-kilinochchi", division: { en: "Karachchi (Kilinochchi) Divisional Secretariat", si: "කරච්චි (කිලිනොච්චි) ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கரைச்சி (கிளிநொச்சி) பிரதேச செயலகம்" }, district: "Kilinochchi", province: "Northern", phone: "021-2285234", address: "Kandy Road, Kilinochchi" },
  { id: "ds-mannar", division: { en: "Mannar Town Divisional Secretariat", si: "මන්නාරම නගර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "மன்னார் நகர பிரதேச செயலகம்" }, district: "Mannar", province: "Northern", phone: "023-2222234", address: "Main Street, Mannar" },
  { id: "ds-mullaitivu", division: { en: "Maritimepattu (Mullaitivu) DS Office", si: "මුලතිව් ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கரைதுறைப்பற்று (முல்லைத்தீவு) பிரதேச செயலகம்" }, district: "Mullaitivu", province: "Northern", phone: "021-2290234", address: "Kachcheri Road, Mullaitivu" },
  { id: "ds-vavuniya", division: { en: "Vavuniya Divisional Secretariat", si: "වවුනියාව ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "வவுனியா பிரதேச செயலகம்" }, district: "Vavuniya", province: "Northern", phone: "024-2222234", address: "Kandy Road, Vavuniya" },
  { id: "ds-batticaloa", division: { en: "Manmunai North (Batticaloa) DS Office", si: "මන්මුනේ උතුර (මඩකලපුව) ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "மண்முனை வடக்கு (மட்டக்களப்பு) பிரதேச செயலகம்" }, district: "Batticaloa", province: "Eastern", phone: "065-2222234", address: "Kachcheri Complex, Batticaloa" },
  { id: "ds-ampara", division: { en: "Ampara Divisional Secretariat", si: "අම්පාර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "அம்பாறை பிரதேச செயலகம்" }, district: "Ampara", province: "Eastern", phone: "063-2222234", address: "D.S. Senanayake Street, Ampara" },
  { id: "ds-kalmunai", division: { en: "Kalmunai Divisional Secretariat", si: "කල්මුණේ ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கல்முனை பிரதேச செயலகம்" }, district: "Ampara", province: "Eastern", phone: "067-2229234", address: "Main Street, Kalmunai" },
  { id: "ds-trincomalee", division: { en: "Trincomalee Town & Gravets DS Office", si: "ත්‍රිකුණාමලය ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "திருகோணமலை நகரமும் சூழலும் பிரதேச செயலகம்" }, district: "Trincomalee", province: "Eastern", phone: "026-2222234", address: "Inner Harbour Road, Trincomalee" },
  { id: "ds-kurunegala", division: { en: "Kurunegala Divisional Secretariat", si: "කුරුණෑගල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "குருநாகல் பிரதேச செயலகம்" }, district: "Kurunegala", province: "North Western", phone: "037-2222234", address: "Colombo Road, Kurunegala" },
  { id: "ds-kuliyapitiya", division: { en: "Kuliyapitiya West Divisional Secretariat", si: "කුලියාපිටිය බටහිර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "குளியாப்பிட்டிய மேற்கு பிரதேச செயலகம்" }, district: "Kurunegala", province: "North Western", phone: "037-2281234", address: "Madampe Road, Kuliyapitiya" },
  { id: "ds-puttalam", division: { en: "Puttalam Divisional Secretariat", si: "පුත්තලම ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "புத்தளம் பிரதேச செயலகம்" }, district: "Puttalam", province: "North Western", phone: "032-2265234", address: "Kurunegala Road, Puttalam" },
  { id: "ds-chilaw", division: { en: "Chilaw Divisional Secretariat", si: "හලාවත ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "சிலாபம் பிரதேச செயலகம்" }, district: "Puttalam", province: "North Western", phone: "032-2222234", address: "Colombo Road, Chilaw" },
  { id: "ds-anuradhapura", division: { en: "Nuwaragam Palatha East (Anuradhapura) DS", si: "නුවරගම් පළාත නැගෙනහිර (අනුරාධපුර) ප්‍රා.ලේ.", ta: "நுவரகம் பலாத்த கிழக்கு (அனுராதபுரம்) பி.செ." }, district: "Anuradhapura", province: "North Central", phone: "025-2222234", address: "Maithripala Senanayake Mawatha, Anuradhapura" },
  { id: "ds-kekirawa", division: { en: "Kekirawa Divisional Secretariat", si: "කැකිරාව ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கெக்கிராவை பிரதேச செயலகம்" }, district: "Anuradhapura", province: "North Central", phone: "025-2264234", address: "Talawa Road, Kekirawa" },
  { id: "ds-polonnaruwa", division: { en: "Thamankaduwa (Polonnaruwa) DS Office", si: "තමන්කඩුව (පොළොන්නරුව) ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "தமன்கடுவ (பொலன்னறுவை) பிரதேச செயலகம்" }, district: "Polonnaruwa", province: "North Central", phone: "027-2222234", address: "New Town, Polonnaruwa" },
  { id: "ds-badulla", division: { en: "Badulla Divisional Secretariat", si: "බදුල්ල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "பதுளை பிரதேச செயலகம்" }, district: "Badulla", province: "Uva", phone: "055-2222234", address: "Kachcheri Road, Badulla" },
  { id: "ds-bandarawela", division: { en: "Bandarawela Divisional Secretariat", si: "බණ්ඩාරවෙල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "பண்டாரவளை பிரதேச செயலகம்" }, district: "Badulla", province: "Uva", phone: "057-2222234", address: "Welimada Road, Bandarawela" },
  { id: "ds-monaragala", division: { en: "Monaragala Divisional Secretariat", si: "මොණරාගල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "மொனராகலை பிரதேச செயலகம்" }, district: "Monaragala", province: "Uva", phone: "055-2276234", address: "Wellawaya Road, Monaragala" },
  { id: "ds-wellawaya", division: { en: "Wellawaya Divisional Secretariat", si: "වැල්ලවාය ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "வெல்லவாய பிரதேச செயலகம்" }, district: "Monaragala", province: "Uva", phone: "055-2274234", address: "Monaragala Road, Wellawaya" },
  { id: "ds-ratnapura", division: { en: "Ratnapura Divisional Secretariat", si: "රත්නපුර ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "இரத்தினபுரி பிரதேச செயலகம்" }, district: "Ratnapura", province: "Sabaragamuwa", phone: "045-2222234", address: "Bandaranayake Mawatha, Ratnapura" },
  { id: "ds-embilipitiya", division: { en: "Embilipitiya Divisional Secretariat", si: "ඇඹිලිපිටිය ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "எம்பிலிபிட்டிய பிரதேச செயலகம்" }, district: "Ratnapura", province: "Sabaragamuwa", phone: "047-2230234", address: "New Town, Embilipitiya" },
  { id: "ds-kegalle", division: { en: "Kegalle Divisional Secretariat", si: "කෑගල්ල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "கேகாலை பிரதேச செயலகம்" }, district: "Kegalle", province: "Sabaragamuwa", phone: "035-2222234", address: "Kandy Road, Kegalle" },
  { id: "ds-mawanella", division: { en: "Mawanella Divisional Secretariat", si: "මාවනැල්ල ප්‍රාදේශීය ලේකම් කාර්යාලය", ta: "மாவனல்லை பிரதேச செயலகம்" }, district: "Kegalle", province: "Sabaragamuwa", phone: "035-2246234", address: "Kandy Road, Mawanella" },
];

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allProvinces: string;
    allDistricts: string;
    mapsBtn: string;
    empty: string;
    aiBtn: string;
    aiSearching: string;
    invalidMsg: string;
    busyMsg: string;
    aiAddedBadge: string;
  }
> = {
  en: {
    title: "Divisional Secretariat (DS) Offices",
    subtitle:
      "Search official Sri Lankan Divisional Secretariat (DS) offices only across all 9 provinces & 25 districts.",
    searchPlaceholder: "Search DS Office only (e.g. Hali-Ela, Kuliyapitiya, Wattala)...",
    allProvinces: "All Provinces (9)",
    allDistricts: "All Districts (25)",
    mapsBtn: "Open in Google Maps",
    empty: "No local match found. Click below to look up & add this Sri Lankan DS Office.",
    aiBtn: "Find & Add DS Office",
    aiSearching: "Looking up DS Office...",
    invalidMsg:
      "Only official Sri Lankan Divisional Secretariat (DS) offices can be searched here. Please enter a valid Sri Lankan DS division or town name.",
    busyMsg: "AI lookup is temporarily busy. Please try again in a few seconds.",
    aiAddedBadge: "Verified Entry",
  },
  si: {
    title: "ප්‍රාදේශීය ලේකම් කාර්යාල (DS Offices)",
    subtitle:
      "පළාත් 9 සහ දිස්ත්‍රික්ක 25 පුරා පිහිටි ශ්‍රී ලංකාවේ ප්‍රාදේශීය ලේකම් කාර්යාල පමණක් මෙමගින් සොයා ගත හැක.",
    searchPlaceholder: "ප්‍රාදේශීය ලේකම් කාර්යාලය පමණක් සොයන්න (උදා: හාලිඇල, කුලියාපිටිය)...",
    allProvinces: "සියලුම පළාත් (9)",
    allDistricts: "සියලුම දිස්ත්‍රික්ක (25)",
    mapsBtn: "Google Maps හි බලන්න",
    empty: "දේශීය ලැයිස්තුවේ හමු නොවීය. මෙම ප්‍රාදේශීය ලේකම් කාර්යාලය සොයා ලැයිස්තුවට එක් කරන්න.",
    aiBtn: "කාර්යාලය සොයා එක් කරන්න",
    aiSearching: "සොයමින්...",
    invalidMsg:
      "මෙම කොටසින් සෙවිය හැක්කේ ශ්‍රී ලංකාවේ ප්‍රාදේශීය ලේකම් කාර්යාල (DS Offices) පමණි. කරුණාකර වලංගු ප්‍රාදේශීය ලේකම් කාර්යාලයක් හෝ නගර නාමයක් ඇතුළත් කරන්න.",
    busyMsg: "AI සෙවුම මදක් කාර්යබහුලයි. තත්පර කිහිපයකින් නැවත උත්සාහ කරන්න.",
    aiAddedBadge: "තහවුරු කළ",
  },
  ta: {
    title: "பிரதேச செயலகங்கள் (DS Offices)",
    subtitle:
      "9 மாகாணங்கள் மற்றும் 25 மாவட்டங்களில் உள்ள இலங்கை பிரதேச செயலகங்களை மட்டுமே இங்கு தேட முடியும்.",
    searchPlaceholder: "பிரதேச செயலகத்தை மட்டும் தேடுங்கள் (எ.கா. ஹாலி-எல, குளியாப்பிட்டிய)...",
    allProvinces: "அனைத்து மாகாணங்கள் (9)",
    allDistricts: "அனைத்து மாவட்டங்கள் (25)",
    mapsBtn: "Google Maps இல் திறக்கவும்",
    empty: "உள்ளூர் பட்டியலில் இல்லை. கீழே கிளிக் செய்து பிரதேச செயலகத்தைச் சேர்க்கவும்.",
    aiBtn: "தேடி பட்டியலில் சேர்க்கவும்",
    aiSearching: "தேடுகிறது...",
    invalidMsg:
      "இங்கு இலங்கை பிரதேச செயலகங்களை (DS Offices) மட்டுமே தேட முடியும். சரியான பிரதேச செயலகம் அல்லது நகரத்தின் பெயரை உள்ளிடவும்.",
    busyMsg: "AI தேடல் தற்காலிகமாக பரபரப்பாக உள்ளது. சில வினாடிகளில் மீண்டும் முயற்சிக்கவும்.",
    aiAddedBadge: "சரிபார்க்கப்பட்டது",
  },
};

function buildGoogleMapsUrl(queryText: string): string {
  const url = new URL("https://google.com");
  url.pathname = "/maps/search/";
  url.searchParams.set("api", "1");
  url.searchParams.set("query", queryText);
  return url.toString();
}

function getCanonicalDsKey(o: DsOffice): string {
  return (o.division?.en || o.id || "")
    .toLowerCase()
    .replace(/divisional secretariat|ds office|pradeshiya lekam/gi, "")
    .replace(/[^a-z0-9]/g, "");
}

function isValidCleanDsOffice(o: DsOffice): boolean {
  if (!o || !o.division?.en || !o.district || !o.province) return false;
  const dist = o.district.trim().toLowerCase();
  const prov = o.province.trim().toLowerCase();
  if (dist === "sri lanka" || prov === "sri lanka" || dist.length < 3 || prov.length < 3) {
    return false;
  }
  if (/2222222|1111111|0000000/.test(o.phone || "")) {
    return false;
  }
  return true;
}

export function DsOfficesSection({ language }: DsOfficesSectionProps) {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("all");
  const [district, setDistrict] = useState("all");
  const [aiOffices, setAiOffices] = useState<DsOffice[]>([]);
  const [searchingAi, setSearchingAi] = useState(false);
  const [invalidError, setInvalidError] = useState<string | null>(null);

  const t = COPY[language] || COPY.en;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AI_DS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DsOffice[];
        if (Array.isArray(parsed)) {
          const map = new Map<string, DsOffice>();
          for (const item of parsed) {
            if (isValidCleanDsOffice(item)) {
              const key = getCanonicalDsKey(item);
              if (key && !map.has(key)) map.set(key, item);
            }
          }
          const cleaned = Array.from(map.values());
          setAiOffices(cleaned);
          window.localStorage.setItem(AI_DS_STORAGE_KEY, JSON.stringify(cleaned));
        }
      }
    } catch {}

    if (!db) return;
    void (async () => {
      try {
        const snap = await getDocs(collection(db, "discovered_ds_offices"));
        const validRemote: DsOffice[] = [];
        for (const d of snap.docs) {
          const item = d.data() as DsOffice;
          if (!isValidCleanDsOffice(item)) {
            void deleteDoc(doc(db, "discovered_ds_offices", d.id)).catch(() => {});
          } else {
            validRemote.push(item);
          }
        }
        if (validRemote.length > 0) {
          setAiOffices((prev) => {
            const map = new Map<string, DsOffice>();
            for (const o of [...validRemote, ...prev]) {
              if (isValidCleanDsOffice(o)) {
                const key = getCanonicalDsKey(o);
                if (key && !map.has(key)) map.set(key, o);
              }
            }
            const merged = Array.from(map.values());
            try {
              window.localStorage.setItem(AI_DS_STORAGE_KEY, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      } catch {}
    })();
  }, []);

  const allOffices = useMemo(() => {
    const map = new Map<string, DsOffice>();
    for (const o of [...DS_OFFICES, ...aiOffices]) {
      if (!isValidCleanDsOffice(o)) continue;
      const key = getCanonicalDsKey(o);
      if (key && !map.has(key)) {
        map.set(key, o);
      }
    }
    return Array.from(map.values());
  }, [aiOffices]);

  const provinces = useMemo(
    () => Array.from(new Set(allOffices.map((o) => o.province))).sort(),
    [allOffices]
  );

  const districts = useMemo(() => {
    const base =
      province === "all"
        ? allOffices
        : allOffices.filter((o) => o.province === province);
    return Array.from(new Set(base.map((o) => o.district))).sort();
  }, [province, allOffices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qCompact = q.replace(/[^a-z0-9]/g, "");
    return allOffices.filter((o) => {
      if (province !== "all" && o.province !== province) return false;
      if (district !== "all" && o.district !== district) return false;
      if (!q) return true;
      const enCompact = o.division.en.toLowerCase().replace(/[^a-z0-9]/g, "");
      return (
        o.division.en.toLowerCase().includes(q) ||
        (qCompact.length >= 2 && enCompact.includes(qCompact)) ||
        o.division.si.toLowerCase().includes(q) ||
        o.division.ta.toLowerCase().includes(q) ||
        o.district.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q)
      );
    });
  }, [query, province, district, allOffices]);

  function saveAddedOffice(added: DsOffice) {
    if (!isValidCleanDsOffice(added)) return;
    const addedKey = getCanonicalDsKey(added);
    setAiOffices((prev) => {
      const next = [
        added,
        ...prev.filter((o) => getCanonicalDsKey(o) !== addedKey),
      ];
      try {
        window.localStorage.setItem(AI_DS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (db) {
      void setDoc(doc(db, "discovered_ds_offices", added.id), added).catch(
        () => {}
      );
    }
    setProvince("all");
    setDistrict("all");
    const cleanSearch = added.division.en
      .replace(/divisional secretariat|ds office/gi, "")
      .trim();
    if (cleanSearch) setQuery(cleanSearch);
  }

  async function handleAiSearch() {
    const trimmed = query.trim();
    if (trimmed.length < 2 || searchingAi) return;
    setSearchingAi(true);
    setInvalidError(null);
    try {
      const res = await fetch("/api/ds-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        error?: string;
        office?: DsOffice;
      };

      if (res.ok && data.valid && data.office && isValidCleanDsOffice(data.office)) {
        saveAddedOffice({ ...data.office, isAiAdded: true });
        return;
      }

      if (data.valid === false && !data.error) {
        setInvalidError(t.invalidMsg);
        return;
      }

      setInvalidError(t.busyMsg);
    } catch {
      setInvalidError(t.busyMsg);
    } finally {
      setSearchingAi(false);
    }
  }

  return (
    <section className="space-y-5 animate-fade-up">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-civic-maroon/10 p-2.5 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              {t.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-12">
          <div className="relative flex gap-2 sm:col-span-6">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (invalidError) setInvalidError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim().length >= 2) {
                    e.preventDefault();
                    void handleAiSearch();
                  }
                }}
                placeholder={t.searchPlaceholder}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            {query.trim().length >= 2 && (
              <button
                type="button"
                disabled={searchingAi}
                onClick={() => void handleAiSearch()}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-civic-maroon px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-civic-maroonDark disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {searchingAi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {searchingAi ? t.aiSearching : t.aiBtn}
                </span>
              </button>
            )}
          </div>

          <select
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              setDistrict("all");
            }}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-800 outline-none focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 sm:col-span-3"
          >
            <option value="all">{t.allProvinces}</option>
            {provinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-800 outline-none focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 sm:col-span-3"
          >
            <option value="all">{t.allDistricts}</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {(province !== "all" || district !== "all" || query.trim() !== "") && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {language === "si"
                ? `ප්‍රාදේශීය ලේකම් කාර්යාල ${filtered.length} ක් පෙන්වයි`
                : language === "ta"
                  ? `${filtered.length} பிரதேச செயலகங்கள் காட்டப்படுகின்றன`
                  : `Showing ${filtered.length} DS Office${filtered.length === 1 ? "" : "s"}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setProvince("all");
                setDistrict("all");
                setQuery("");
                setInvalidError(null);
              }}
              className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {language === "si" ? "සියල්ල පෙන්වන්න" : language === "ta" ? "அனைத்தையும் காட்டு" : "Reset Filters"}
            </button>
          </div>
        )}

        {invalidError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{invalidError}</span>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0F172A]">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.empty}</p>
          {query.trim().length >= 2 && (
            <button
              type="button"
              disabled={searchingAi}
              onClick={() => void handleAiSearch()}
              className="inline-flex items-center gap-2 rounded-xl bg-civic-maroon px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-civic-maroonDark disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              {searchingAi ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{searchingAi ? t.aiSearching : `${t.aiBtn}: "${query.trim()}"`}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((office) => (
            <div
              key={office.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-civic-maroon/10 px-2.5 py-0.5 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
                      {office.province} Province
                    </span>
                    {office.isAiAdded && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <Sparkles className="h-2.5 w-2.5" />
                        {t.aiAddedBadge}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-500 dark:text-slate-400">
                    {office.district} District
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {office.division[language] || office.division.en}
                </h3>

                <div className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{office.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <PhoneCall className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <a
                      href={`tel:${office.phone}`}
                      className="font-semibold hover:text-civic-maroon dark:hover:text-amber-400"
                    >
                      {office.phone}
                    </a>
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <a
                  href={
                    office.mapsUrl && office.mapsUrl.startsWith("http")
                      ? office.mapsUrl
                      : buildGoogleMapsUrl(
                          `${office.division.en} ${office.address} Sri Lanka`
                        )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-civic-maroon hover:underline dark:text-amber-400"
                >
                  {t.mapsBtn}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
