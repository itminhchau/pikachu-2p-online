/**
 * 36 iconic characters from the Pikachu / Pokémon anime & movies.
 * Each character includes Vietnamese/English names, movie/anime trivia,
 * theme color, type badge, optional PokéAPI ID, and custom crisp SVG art.
 */

(function (global) {
  const App = (global.PikachuApp = global.PikachuApp || {});
  const CHARACTERS = [
  {
    id: 'pikachu',
    name: 'Pikachu',
    movie: 'Bạn đồng hành của Satoshi',
    type: 'Điện',
    bg: '#FFF3B0',
    accent: '#F59E0B',
    pokeId: 25,
    svg: `
      <ellipse cx="32" cy="39" rx="18" ry="16" fill="#FFD93D" stroke="#92400E" stroke-width="2"/>
      <path d="M16 27 L9 9 L23 20 Z" fill="#FFD93D" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M11.5 15.5 L9 9 L15 13.5 Z" fill="#1F2937"/>
      <path d="M48 27 L55 9 L41 20 Z" fill="#FFD93D" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M52.5 15.5 L55 9 L49 13.5 Z" fill="#1F2937"/>
      <circle cx="24" cy="36" r="3.2" fill="#1F2937"/>
      <circle cx="25" cy="35" r="1.1" fill="#FFF"/>
      <circle cx="40" cy="36" r="3.2" fill="#1F2937"/>
      <circle cx="41" cy="35" r="1.1" fill="#FFF"/>
      <ellipse cx="19" cy="42" rx="4" ry="3.2" fill="#EF4444"/>
      <ellipse cx="45" cy="42" rx="4" ry="3.2" fill="#EF4444"/>
      <path d="M30 40 L34 40 L32 42 Z" fill="#1F2937"/>
      <path d="M27 44 Q32 48 37 44" fill="none" stroke="#92400E" stroke-width="2" stroke-linecap="round"/>
      <path d="M49 45 L58 37 L54 37 L60 28 L52 31 L55 40 Z" fill="#FACC15" stroke="#92400E" stroke-width="1.5" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'ash-pikachu',
    name: 'Pikachu Mũ Satoshi',
    movie: 'Phim: Tớ Chọn Cậu!',
    type: 'Điện',
    bg: '#FEE2E2',
    accent: '#DC2626',
    pokeId: 25,
    svg: `
      <ellipse cx="32" cy="41" rx="17" ry="15" fill="#FFD93D" stroke="#92400E" stroke-width="2"/>
      <path d="M16 30 L8 14 L22 24 Z" fill="#FFD93D" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M10.5 19 L8 14 L13.5 17.5 Z" fill="#1F2937"/>
      <path d="M48 30 L56 14 L42 24 Z" fill="#FFD93D" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M53.5 19 L56 14 L50.5 17.5 Z" fill="#1F2937"/>
      <!-- Ash Cap -->
      <path d="M15 28 C16 14 48 14 49 28 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="2"/>
      <path d="M23 27 C24 18 40 18 41 27 Z" fill="#FFFFFF"/>
      <path d="M27 24 A5 5 0 0 1 37 24" fill="none" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M14 28 Q32 32 52 28 L49 32 Q32 35 16 31 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5"/>
      <circle cx="24" cy="39" r="3" fill="#1F2937"/>
      <circle cx="25" cy="38" r="1" fill="#FFF"/>
      <circle cx="40" cy="39" r="3" fill="#1F2937"/>
      <circle cx="41" cy="38" r="1" fill="#FFF"/>
      <ellipse cx="19" cy="45" rx="3.8" ry="2.8" fill="#EF4444"/>
      <ellipse cx="45" cy="45" rx="3.8" ry="2.8" fill="#EF4444"/>
      <path d="M28 46 Q32 50 36 46" fill="none" stroke="#92400E" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'detective-pikachu',
    name: 'Thám Tử Pikachu',
    movie: 'Phim: Thám Tử Pikachu',
    type: 'Điện',
    bg: '#FEF3C7',
    accent: '#B45309',
    pokeId: 25,
    svg: `
      <ellipse cx="32" cy="41" rx="17" ry="15" fill="#FCD34D" stroke="#78350F" stroke-width="2"/>
      <path d="M15 32 L10 17 L21 26 Z" fill="#FCD34D" stroke="#78350F" stroke-width="2"/>
      <path d="M49 32 L54 17 L43 26 Z" fill="#FCD34D" stroke="#78350F" stroke-width="2"/>
      <!-- Deerstalker Hat -->
      <path d="M16 28 C18 13 46 13 48 28 Z" fill="#A16207" stroke="#451A03" stroke-width="2"/>
      <path d="M12 28 Q32 23 52 28 Q32 32 12 28 Z" fill="#854D0E" stroke="#451A03" stroke-width="1.8"/>
      <line x1="25" y1="18" x2="25" y2="27" stroke="#78350F" stroke-width="1.2"/>
      <line x1="39" y1="18" x2="39" y2="27" stroke="#78350F" stroke-width="1.2"/>
      <circle cx="24" cy="39" r="3" fill="#1F2937"/>
      <circle cx="25" cy="38" r="1" fill="#FFF"/>
      <circle cx="40" cy="39" r="3" fill="#1F2937"/>
      <circle cx="41" cy="38" r="1" fill="#FFF"/>
      <ellipse cx="19" cy="44" rx="3.5" ry="2.6" fill="#EF4444"/>
      <ellipse cx="45" cy="44" rx="3.5" ry="2.6" fill="#EF4444"/>
      <path d="M29 45 Q32 47 36 44" fill="none" stroke="#78350F" stroke-width="2" stroke-linecap="round"/>
      <!-- Magnifying glass -->
      <circle cx="51" cy="48" r="6" fill="#BAE6FD" fill-opacity="0.7" stroke="#475569" stroke-width="2"/>
      <line x1="55" y1="53" x2="59" y2="58" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
    `,
  },
  {
    id: 'pichu',
    name: 'Pichu',
    movie: 'Phim: Pikachu và Pichu',
    type: 'Điện',
    bg: '#FEF9C3',
    accent: '#EAB308',
    pokeId: 172,
    svg: `
      <path d="M18 28 L8 10 L26 20 Z" fill="#1F2937" stroke="#1F2937" stroke-width="2" stroke-linejoin="round"/>
      <path d="M17 24 L12 14 L22 20 Z" fill="#FDE047"/>
      <path d="M46 28 L56 10 L38 20 Z" fill="#1F2937" stroke="#1F2937" stroke-width="2" stroke-linejoin="round"/>
      <path d="M47 24 L52 14 L42 20 Z" fill="#FDE047"/>
      <circle cx="32" cy="38" r="16" fill="#FEF08A" stroke="#854D0E" stroke-width="2"/>
      <path d="M24 51 L28 48 L32 52 L36 48 L40 51 L32 56 Z" fill="#1F2937"/>
      <circle cx="25" cy="36" r="3" fill="#1F2937"/>
      <circle cx="26" cy="35" r="1" fill="#FFF"/>
      <circle cx="39" cy="36" r="3" fill="#1F2937"/>
      <circle cx="40" cy="35" r="1" fill="#FFF"/>
      <circle cx="20" cy="41" r="3.6" fill="#FB7185"/>
      <circle cx="44" cy="41" r="3.6" fill="#FB7185"/>
      <path d="M29 42 Q32 45 35 42" fill="none" stroke="#854D0E" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'raichu',
    name: 'Raichu',
    movie: 'Đối thủ của Pikachu',
    type: 'Điện',
    bg: '#FFEDD5',
    accent: '#EA580C',
    pokeId: 26,
    svg: `
      <path d="M16 26 C8 18 10 8 20 14 C23 16 22 22 22 22 Z" fill="#78350F" stroke="#451A03" stroke-width="2"/>
      <path d="M14 21 C11 17 12 12 17 15 Z" fill="#FDE047"/>
      <path d="M48 26 C56 18 54 8 44 14 C41 16 42 22 42 22 Z" fill="#78350F" stroke="#451A03" stroke-width="2"/>
      <path d="M50 21 C53 17 52 12 47 15 Z" fill="#FDE047"/>
      <ellipse cx="32" cy="38" rx="18" ry="16" fill="#FB923C" stroke="#7C2D12" stroke-width="2"/>
      <ellipse cx="32" cy="47" rx="11" ry="6" fill="#FEF3C7"/>
      <circle cx="24" cy="34" r="3" fill="#1F2937"/>
      <circle cx="25" cy="33" r="1" fill="#FFF"/>
      <circle cx="40" cy="34" r="3" fill="#1F2937"/>
      <circle cx="41" cy="33" r="1" fill="#FFF"/>
      <circle cx="19" cy="40" r="4" fill="#FACC15"/>
      <circle cx="45" cy="40" r="4" fill="#FACC15"/>
      <path d="M29 41 Q32 44 35 41" fill="none" stroke="#7C2D12" stroke-width="2" stroke-linecap="round"/>
      <path d="M50 48 L58 34 L53 26 L60 28 L55 37 Z" fill="#FACC15" stroke="#78350F" stroke-width="1.5"/>
    `,
  },
  {
    id: 'bulbasaur',
    name: 'Bulbasaur',
    movie: 'Bạn đồng hành vùng Kanto',
    type: 'Cỏ',
    bg: '#DCFCE7',
    accent: '#16A34A',
    pokeId: 1,
    svg: `
      <path d="M22 25 C22 12 32 8 32 8 C32 8 42 12 42 25 Z" fill="#22C55E" stroke="#14532D" stroke-width="2"/>
      <path d="M27 17 Q32 13 37 17" fill="none" stroke="#15803D" stroke-width="2"/>
      <ellipse cx="32" cy="39" rx="18" ry="15" fill="#5EEAD4" stroke="#115E59" stroke-width="2"/>
      <polygon points="18,29 22,22 26,28" fill="#5EEAD4" stroke="#115E59" stroke-width="2"/>
      <polygon points="46,29 42,22 38,28" fill="#5EEAD4" stroke="#115E59" stroke-width="2"/>
      <circle cx="21" cy="33" r="2.2" fill="#0F766E"/>
      <circle cx="43" cy="32" r="2.5" fill="#0F766E"/>
      <ellipse cx="24" cy="39" rx="3.4" ry="4" fill="#DC2626"/>
      <circle cx="24" cy="38.5" r="1.4" fill="#FFF"/>
      <ellipse cx="40" cy="39" rx="3.4" ry="4" fill="#DC2626"/>
      <circle cx="40" cy="38.5" r="1.4" fill="#FFF"/>
      <path d="M26 47 Q32 51 38 47" fill="none" stroke="#115E59" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'charmander',
    name: 'Charmander',
    movie: 'Bạn đồng hành vùng Kanto',
    type: 'Lửa',
    bg: '#FFEDD5',
    accent: '#F97316',
    pokeId: 4,
    svg: `
      <circle cx="30" cy="35" r="16" fill="#FB923C" stroke="#9A3412" stroke-width="2"/>
      <ellipse cx="30" cy="48" rx="10" ry="7" fill="#FDE68A"/>
      <circle cx="23" cy="33" r="3" fill="#0F172A"/>
      <circle cx="24" cy="32" r="1.1" fill="#FFF"/>
      <circle cx="37" cy="33" r="3" fill="#0F172A"/>
      <circle cx="38" cy="32" r="1.1" fill="#FFF"/>
      <path d="M25 41 Q30 45 35 41" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
      <!-- Tail flame -->
      <path d="M44 45 Q52 46 53 36" fill="none" stroke="#FB923C" stroke-width="4" stroke-linecap="round"/>
      <path d="M53 37 C48 31 52 21 55 18 C58 24 60 32 53 37 Z" fill="#EF4444"/>
      <path d="M53.5 35 C51 31 53 25 55 23 C57 27 57 32 53.5 35 Z" fill="#FDE047"/>
    `,
  },
  {
    id: 'charizard',
    name: 'Charizard',
    movie: 'Chiến binh mạnh nhất của Satoshi',
    type: 'Lửa/Bay',
    bg: '#FEE2E2',
    accent: '#EA580C',
    pokeId: 6,
    svg: `
      <!-- Wings -->
      <path d="M18 32 L6 16 L16 20 L12 10 L24 26 Z" fill="#0D9488" stroke="#134E4A" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M46 32 L58 16 L48 20 L52 10 L40 26 Z" fill="#0D9488" stroke="#134E4A" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Horns -->
      <polygon points="23,23 19,11 28,20" fill="#F97316" stroke="#9A3412" stroke-width="1.8"/>
      <polygon points="41,23 45,11 36,20" fill="#F97316" stroke="#9A3412" stroke-width="1.8"/>
      <ellipse cx="32" cy="36" rx="15" ry="16" fill="#F97316" stroke="#9A3412" stroke-width="2"/>
      <ellipse cx="32" cy="48" rx="9" ry="6" fill="#FDE68A"/>
      <path d="M22 31 L28 34 L22 35 Z" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.2"/>
      <path d="M42 31 L36 34 L42 35 Z" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.2"/>
      <path d="M25 41 Q32 45 39 41" fill="none" stroke="#7C2D12" stroke-width="2" stroke-linecap="round"/>
      <polygon points="27,42 29,45 30,42" fill="#FFF"/>
      <polygon points="37,42 35,45 34,42" fill="#FFF"/>
    `,
  },
  {
    id: 'squirtle',
    name: 'Squirtle Kính Ngầu',
    movie: 'Biệt Đội Squirtle Squad',
    type: 'Nước',
    bg: '#E0F2FE',
    accent: '#0284C7',
    pokeId: 7,
    svg: `
      <circle cx="32" cy="36" r="17" fill="#38BDF8" stroke="#075985" stroke-width="2"/>
      <ellipse cx="32" cy="50" rx="12" ry="5" fill="#FDE68A" stroke="#92400E" stroke-width="1.5"/>
      <!-- Cool Squirtle Squad Shades -->
      <polygon points="15,30 30,30 27,38 17,37" fill="#111827" stroke="#F8FAFC" stroke-width="1.2"/>
      <polygon points="34,30 49,30 47,37 37,38" fill="#111827" stroke="#F8FAFC" stroke-width="1.2"/>
      <line x1="29" y1="32" x2="35" y2="32" stroke="#111827" stroke-width="2.5"/>
      <line x1="18" y1="32" x2="22" y2="32" stroke="#FFF" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="37" y1="32" x2="41" y2="32" stroke="#FFF" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M26 43 Q32 47 38 43" fill="none" stroke="#075985" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'jigglypuff',
    name: 'Jigglypuff',
    movie: 'Ca sĩ cầm micro chuyên vẽ bậy',
    type: 'Tiên',
    bg: '#FCE7F3',
    accent: '#EC4899',
    pokeId: 39,
    svg: `
      <polygon points="14,26 12,11 25,19" fill="#F9A8D4" stroke="#9D174D" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="50,26 52,11 39,19" fill="#F9A8D4" stroke="#9D174D" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="32" cy="36" r="18" fill="#FBCFE8" stroke="#9D174D" stroke-width="2"/>
      <path d="M29 19 C28 26 36 27 37 22 C35 20 31 20 29 19 Z" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.5"/>
      <circle cx="24" cy="35" r="5" fill="#FFF" stroke="#9D174D" stroke-width="1.2"/>
      <circle cx="24" cy="35" r="3.4" fill="#06B6D4"/>
      <circle cx="25" cy="34" r="1.3" fill="#FFF"/>
      <circle cx="40" cy="35" r="5" fill="#FFF" stroke="#9D174D" stroke-width="1.2"/>
      <circle cx="40" cy="35" r="3.4" fill="#06B6D4"/>
      <circle cx="41" cy="34" r="1.3" fill="#FFF"/>
      <path d="M29 43 Q32 45 35 43" fill="none" stroke="#9D174D" stroke-width="2" stroke-linecap="round"/>
      <!-- Marker / Mic -->
      <line x1="48" y1="43" x2="55" y2="54" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="47" cy="41" r="4" fill="#64748B" stroke="#1E293B" stroke-width="1.5"/>
    `,
  },
  {
    id: 'meowth',
    name: 'Meowth',
    movie: 'Đội Hỏa Tiễn (Team Rocket)',
    type: 'Thường',
    bg: '#FEF3C7',
    accent: '#D97706',
    pokeId: 52,
    svg: `
      <polygon points="15,27 10,10 26,20" fill="#1F2937" stroke="#78350F" stroke-width="2"/>
      <polygon points="49,27 54,10 38,20" fill="#1F2937" stroke="#78350F" stroke-width="2"/>
      <ellipse cx="32" cy="38" rx="18" ry="15" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/>
      <!-- Koban coin -->
      <ellipse cx="32" cy="25" rx="4.5" ry="6.5" fill="#FACC15" stroke="#92400E" stroke-width="1.8"/>
      <line x1="30" y1="24" x2="34" y2="24" stroke="#92400E" stroke-width="1.4"/>
      <line x1="30" y1="27" x2="34" y2="27" stroke="#92400E" stroke-width="1.4"/>
      <!-- Whiskers -->
      <line x1="9" y1="36" x2="17" y2="38" stroke="#78350F" stroke-width="1.8"/>
      <line x1="9" y1="42" x2="17" y2="41" stroke="#78350F" stroke-width="1.8"/>
      <line x1="55" y1="36" x2="47" y2="38" stroke="#78350F" stroke-width="1.8"/>
      <line x1="55" y1="42" x2="47" y2="41" stroke="#78350F" stroke-width="1.8"/>
      <ellipse cx="24" cy="36" rx="3.2" ry="4" fill="#FFF" stroke="#78350F" stroke-width="1.3"/>
      <line x1="24" y1="33" x2="24" y2="39" stroke="#1F2937" stroke-width="2"/>
      <ellipse cx="40" cy="36" rx="3.2" ry="4" fill="#FFF" stroke="#78350F" stroke-width="1.3"/>
      <line x1="40" y1="33" x2="40" y2="39" stroke="#1F2937" stroke-width="2"/>
      <path d="M26 44 Q32 49 38 44" fill="#FB7185" stroke="#78350F" stroke-width="1.6"/>
    `,
  },
  {
    id: 'psyduck',
    name: 'Psyduck',
    movie: 'Vịt đau đầu của Kasumi',
    type: 'Nước',
    bg: '#FEF08A',
    accent: '#CA8A04',
    pokeId: 54,
    svg: `
      <path d="M28 16 L32 9 L33 16 L38 11 L35 18 Z" fill="#1F2937"/>
      <ellipse cx="32" cy="35" rx="17" ry="18" fill="#FDE047" stroke="#A16207" stroke-width="2"/>
      <circle cx="23" cy="29" r="5" fill="#FFF" stroke="#A16207" stroke-width="1.5"/>
      <circle cx="23" cy="29" r="1.4" fill="#1F2937"/>
      <circle cx="41" cy="29" r="5" fill="#FFF" stroke="#A16207" stroke-width="1.5"/>
      <circle cx="41" cy="29" r="1.4" fill="#1F2937"/>
      <!-- Big duck bill -->
      <ellipse cx="32" cy="42" rx="11" ry="6.5" fill="#FED7AA" stroke="#9A3412" stroke-width="1.8"/>
      <circle cx="28" cy="39" r="1" fill="#9A3412"/>
      <circle cx="36" cy="39" r="1" fill="#9A3412"/>
      <path d="M24 44 Q32 46 40 44" fill="none" stroke="#9A3412" stroke-width="1.5"/>
    `,
  },
  {
    id: 'togepi',
    name: 'Togepi',
    movie: 'Bé trứng của Kasumi',
    type: 'Tiên',
    bg: '#FEF9C3',
    accent: '#F59E0B',
    pokeId: 175,
    svg: `
      <!-- Spikes -->
      <polygon points="18,22 14,11 25,18" fill="#FEF3C7" stroke="#92400E" stroke-width="1.8"/>
      <polygon points="27,18 32,7 37,18" fill="#FEF3C7" stroke="#92400E" stroke-width="1.8"/>
      <polygon points="46,22 50,11 39,18" fill="#FEF3C7" stroke="#92400E" stroke-width="1.8"/>
      <circle cx="32" cy="29" r="13" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/>
      <!-- Eggshell -->
      <path d="M16 37 L21 32 L26 37 L32 31 L38 37 L43 32 L48 37 C48 49 41 55 32 55 C23 55 16 49 16 37 Z" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
      <polygon points="23,44 26,41 28,46" fill="#EF4444"/>
      <polygon points="39,43 42,46 37,48" fill="#3B82F6"/>
      <circle cx="27" cy="27" r="2.2" fill="#1F2937"/>
      <circle cx="37" cy="27" r="2.2" fill="#1F2937"/>
      <path d="M29 30 Q32 33 35 30" fill="none" stroke="#92400E" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'eevee',
    name: 'Eevee',
    movie: 'Phim: Sức Mạnh Của Chúng Ta',
    type: 'Thường',
    bg: '#FDE68A',
    accent: '#92400E',
    pokeId: 133,
    svg: `
      <ellipse cx="17" cy="20" rx="5.5" ry="13" transform="rotate(-25 17 20)" fill="#B45309" stroke="#78350F" stroke-width="2"/>
      <ellipse cx="17" cy="20" rx="2.5" ry="8" transform="rotate(-25 17 20)" fill="#451A03"/>
      <ellipse cx="47" cy="20" rx="5.5" ry="13" transform="rotate(25 47 20)" fill="#B45309" stroke="#78350F" stroke-width="2"/>
      <ellipse cx="47" cy="20" rx="2.5" ry="8" transform="rotate(25 47 20)" fill="#451A03"/>
      <!-- Fluffy collar -->
      <path d="M16 44 Q22 54 32 52 Q42 54 48 44 Q42 39 32 42 Q22 39 16 44 Z" fill="#FEF3C7" stroke="#92400E" stroke-width="1.8"/>
      <circle cx="32" cy="34" r="14" fill="#C2783B" stroke="#78350F" stroke-width="2"/>
      <circle cx="26" cy="33" r="3" fill="#1F2937"/>
      <circle cx="27" cy="32" r="1.1" fill="#FFF"/>
      <circle cx="38" cy="33" r="3" fill="#1F2937"/>
      <circle cx="39" cy="32" r="1.1" fill="#FFF"/>
      <ellipse cx="32" cy="37" rx="1.6" ry="1.1" fill="#451A03"/>
      <path d="M29 40 Q32 42 35 40" fill="none" stroke="#451A03" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'snorlax',
    name: 'Snorlax',
    movie: 'Gã khổng lồ ham ngủ',
    type: 'Thường',
    bg: '#D1FAE5',
    accent: '#0F766E',
    pokeId: 143,
    svg: `
      <polygon points="16,25 14,12 25,18" fill="#134E4A" stroke="#0F172A" stroke-width="2"/>
      <polygon points="48,25 50,12 39,18" fill="#134E4A" stroke="#0F172A" stroke-width="2"/>
      <circle cx="32" cy="37" r="19" fill="#115E59" stroke="#0F172A" stroke-width="2"/>
      <path d="M18 39 C18 28 24 24 28 27 L32 23 L36 27 C40 24 46 28 46 39 C46 50 40 54 32 54 C24 54 18 50 18 39 Z" fill="#FEF3C7" stroke="#78350F" stroke-width="1.5"/>
      <line x1="22" y1="33" x2="28" y2="33" stroke="#1F2937" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="36" y1="33" x2="42" y2="33" stroke="#1F2937" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M26 42 Q32 45 38 42" fill="none" stroke="#1F2937" stroke-width="2" stroke-linecap="round"/>
      <polygon points="27,42 29,39 30,42" fill="#FFF"/>
      <polygon points="37,42 35,39 34,42" fill="#FFF"/>
    `,
  },
  {
    id: 'gengar',
    name: 'Gengar',
    movie: 'Tháp Ma Lavender & Biệt đội Satoshi',
    type: 'Ma/Độc',
    bg: '#EDE9FE',
    accent: '#7C3AED',
    pokeId: 94,
    svg: `
      <path d="M16 26 L10 10 L25 20 L30 12 L34 19 L39 12 L42 20 L54 10 L48 26 C53 38 47 54 32 54 C17 54 11 38 16 26 Z" fill="#6D28D9" stroke="#3B0764" stroke-width="2" stroke-linejoin="round"/>
      <!-- Evil red eyes -->
      <path d="M20 30 L29 34 L22 37 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1"/>
      <path d="M44 30 L35 34 L42 37 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1"/>
      <circle cx="25" cy="34" r="1.1" fill="#1F2937"/>
      <circle cx="39" cy="34" r="1.1" fill="#1F2937"/>
      <!-- Wide grin -->
      <path d="M20 42 Q32 52 44 42 Q32 45 20 42 Z" fill="#FFFFFF" stroke="#3B0764" stroke-width="1.5"/>
      <line x1="26" y1="44" x2="26" y2="47" stroke="#3B0764" stroke-width="1.3"/>
      <line x1="32" y1="44" x2="32" y2="48" stroke="#3B0764" stroke-width="1.3"/>
      <line x1="38" y1="44" x2="38" y2="47" stroke="#3B0764" stroke-width="1.3"/>
    `,
  },
  {
    id: 'mewtwo',
    name: 'Mewtwo',
    movie: 'Boss: Mewtwo Phản Công',
    type: 'Siêu Linh',
    bg: '#F3E8FF',
    accent: '#9333EA',
    pokeId: 150,
    svg: `
      <path d="M22 25 L19 11 L28 20 Z" fill="#E9D5FF" stroke="#581C87" stroke-width="2"/>
      <path d="M42 25 L45 11 L36 20 Z" fill="#E9D5FF" stroke="#581C87" stroke-width="2"/>
      <path d="M22 44 C14 48 12 56 22 54" fill="none" stroke="#9333EA" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="32" cy="32" rx="14" ry="13" fill="#E9D5FF" stroke="#581C87" stroke-width="2"/>
      <ellipse cx="32" cy="50" rx="11" ry="7" fill="#A855F7" stroke="#581C87" stroke-width="2"/>
      <path d="M22 30 L29 33 L23 35 Z" fill="#A855F7"/>
      <path d="M42 30 L35 33 L41 35 Z" fill="#A855F7"/>
      <circle cx="26" cy="33" r="1.2" fill="#FFF"/>
      <circle cx="38" cy="33" r="1.2" fill="#FFF"/>
      <path d="M28 39 L36 39" stroke="#581C87" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'mew',
    name: 'Mew',
    movie: 'Phim: Mewtwo Phản Công',
    type: 'Siêu Linh',
    bg: '#FCE7F3',
    accent: '#F472B6',
    pokeId: 151,
    svg: `
      <path d="M45 45 C57 42 56 20 45 18 C39 17 44 26 51 27" fill="none" stroke="#F472B6" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="18,27 14,13 26,20" fill="#F9A8D4" stroke="#BE185D" stroke-width="2"/>
      <polygon points="44,27 48,13 36,20" fill="#F9A8D4" stroke="#BE185D" stroke-width="2"/>
      <circle cx="31" cy="34" r="14" fill="#FBCFE8" stroke="#BE185D" stroke-width="2"/>
      <ellipse cx="25" cy="33" rx="3.2" ry="4.2" fill="#38BDF8" stroke="#0369A1" stroke-width="1"/>
      <circle cx="26" cy="31.5" r="1.2" fill="#FFF"/>
      <ellipse cx="37" cy="33" rx="3.2" ry="4.2" fill="#38BDF8" stroke="#0369A1" stroke-width="1"/>
      <circle cx="38" cy="31.5" r="1.2" fill="#FFF"/>
      <path d="M29 40 Q31 42 33 40" fill="none" stroke="#BE185D" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'lugia',
    name: 'Lugia',
    movie: 'Phim: Sức Mạnh Của Một Người',
    type: 'Siêu Linh/Bay',
    bg: '#E0F2FE',
    accent: '#0369A1',
    pokeId: 249,
    svg: `
      <path d="M16 40 L7 22 L22 30 Z" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2"/>
      <path d="M48 40 L57 22 L42 30 Z" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2"/>
      <path d="M24 22 C24 12 40 12 40 22 L42 46 C42 53 22 53 22 46 Z" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2"/>
      <ellipse cx="32" cy="44" rx="8" ry="8" fill="#3B82F6"/>
      <!-- Blue eye masks -->
      <path d="M22 22 L29 26 L23 30 Z" fill="#1D4ED8"/>
      <path d="M42 22 L35 26 L41 30 Z" fill="#1D4ED8"/>
      <circle cx="26" cy="26" r="1.5" fill="#FFF"/>
      <circle cx="38" cy="26" r="1.5" fill="#FFF"/>
      <path d="M28 32 Q32 34 36 32" fill="none" stroke="#1E3A8A" stroke-width="1.6"/>
    `,
  },
  {
    id: 'celebi',
    name: 'Celebi',
    movie: 'Phim: Tiếng Vọng Thời Gian',
    type: 'Siêu Linh/Cỏ',
    bg: '#ECFCCB',
    accent: '#65A30D',
    pokeId: 251,
    svg: `
      <!-- Wings -->
      <ellipse cx="17" cy="36" rx="8" ry="4" transform="rotate(-25 17 36)" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.5"/>
      <ellipse cx="47" cy="36" rx="8" ry="4" transform="rotate(25 47 36)" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.5"/>
      <!-- Onion head -->
      <path d="M32 10 C22 18 16 26 18 36 C20 43 44 43 46 36 C48 26 42 18 32 10 Z" fill="#A3E635" stroke="#3F6212" stroke-width="2"/>
      <ellipse cx="32" cy="48" rx="7" ry="6" fill="#BEF264" stroke="#3F6212" stroke-width="2"/>
      <path d="M23 23 L19 16" stroke="#3F6212" stroke-width="2" stroke-linecap="round"/>
      <path d="M41 23 L45 16" stroke="#3F6212" stroke-width="2" stroke-linecap="round"/>
      <circle cx="24" cy="17" r="2" fill="#38BDF8"/>
      <circle cx="40" cy="17" r="2" fill="#38BDF8"/>
      <circle cx="26" cy="30" r="4" fill="#38BDF8" stroke="#1E3A8A" stroke-width="1.4"/>
      <circle cx="27" cy="29" r="1.4" fill="#FFF"/>
      <circle cx="38" cy="30" r="4" fill="#38BDF8" stroke="#1E3A8A" stroke-width="1.4"/>
      <circle cx="39" cy="29" r="1.4" fill="#FFF"/>
      <path d="M29 36 Q32 38 35 36" fill="none" stroke="#3F6212" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'lucario',
    name: 'Lucario',
    movie: 'Phim: Lucario & Bí Ẩn Của Mew',
    type: 'Giác Đấu/Thép',
    bg: '#DBEAFE',
    accent: '#2563EB',
    pokeId: 448,
    svg: `
      <polygon points="20,25 14,9 27,20" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
      <polygon points="44,25 50,9 37,20" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
      <path d="M16 32 L10 40 L18 39 Z" fill="#1E293B"/>
      <path d="M48 32 L54 40 L46 39 Z" fill="#1E293B"/>
      <circle cx="32" cy="33" r="14" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2"/>
      <!-- Aura mask -->
      <path d="M20 29 L44 29 L41 37 L32 34 L23 37 Z" fill="#1E293B"/>
      <circle cx="26" cy="32" r="2.2" fill="#EF4444"/>
      <circle cx="38" cy="32" r="2.2" fill="#EF4444"/>
      <ellipse cx="32" cy="49" rx="10" ry="6" fill="#FEF3C7" stroke="#1E3A8A" stroke-width="1.8"/>
      <polygon points="30,45 34,45 32,49" fill="#94A3B8" stroke="#334155" stroke-width="1.2"/>
    `,
  },
  {
    id: 'piplup',
    name: 'Piplup',
    movie: 'Bạn đồng hành của Hikari',
    type: 'Nước',
    bg: '#E0F2FE',
    accent: '#0284C7',
    pokeId: 393,
    svg: `
      <circle cx="32" cy="34" r="17" fill="#38BDF8" stroke="#0369A1" stroke-width="2"/>
      <path d="M19 32 C19 22 28 22 32 28 C36 22 45 22 45 32 C45 45 38 49 32 49 C26 49 19 45 19 32 Z" fill="#FFFFFF"/>
      <path d="M28 22 L32 17 L36 22" fill="#0284C7"/>
      <circle cx="25" cy="32" r="3" fill="#0F172A"/>
      <circle cx="26" cy="31" r="1" fill="#FFF"/>
      <circle cx="39" cy="32" r="3" fill="#0F172A"/>
      <circle cx="40" cy="31" r="1" fill="#FFF"/>
      <polygon points="28,36 36,36 32,42" fill="#FACC15" stroke="#B45309" stroke-width="1.5" stroke-linejoin="round"/>
      <ellipse cx="32" cy="52" rx="11" ry="4" fill="#0284C7"/>
      <circle cx="28" cy="52" r="2" fill="#FFF"/>
      <circle cx="36" cy="52" r="2" fill="#FFF"/>
    `,
  },
  {
    id: 'greninja',
    name: 'Satoshi-Greninja',
    movie: 'Form đặc biệt của Satoshi',
    type: 'Nước/Bóng Tối',
    bg: '#DBEAFE',
    accent: '#1D4ED8',
    pokeId: 658,
    svg: `
      <polygon points="18,27 10,12 26,20" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
      <polygon points="46,27 54,12 38,20" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
      <path d="M32 12 L28 24 L36 24 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.5"/>
      <ellipse cx="32" cy="31" rx="15" ry="13" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
      <path d="M21 28 L29 31 L22 33 Z" fill="#FFFFFF"/>
      <path d="M43 28 L35 31 L42 33 Z" fill="#FFFFFF"/>
      <circle cx="25" cy="31" r="1.3" fill="#DC2626"/>
      <circle cx="39" cy="31" r="1.3" fill="#DC2626"/>
      <!-- Pink tongue scarf -->
      <path d="M16 42 Q32 36 48 42 Q44 53 32 52 Q20 53 16 42 Z" fill="#FB7185" stroke="#9F1239" stroke-width="2"/>
    `,
  },
  {
    id: 'jirachi',
    name: 'Jirachi',
    movie: 'Phim: Ngôi Sao Ước Nguyện',
    type: 'Thép/Siêu Linh',
    bg: '#FEF9C3',
    accent: '#EAB308',
    pokeId: 385,
    svg: `
      <!-- Star Head -->
      <polygon points="14,32 11,16 25,24 32,12 39,24 53,16 50,32" fill="#FDE047" stroke="#A16207" stroke-width="2" stroke-linejoin="round"/>
      <rect x="13" y="14" width="4" height="6" fill="#38BDF8"/>
      <rect x="47" y="14" width="4" height="6" fill="#38BDF8"/>
      <rect x="30" y="10" width="4" height="6" fill="#38BDF8"/>
      <circle cx="32" cy="35" r="13" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
      <path d="M23 36 L25 40 L27 36" fill="#38BDF8"/>
      <path d="M37 36 L39 40 L41 36" fill="#38BDF8"/>
      <circle cx="26" cy="34" r="2.2" fill="#0F172A"/>
      <circle cx="38" cy="34" r="2.2" fill="#0F172A"/>
      <path d="M29 41 Q32 43 35 41" fill="none" stroke="#475569" stroke-width="1.6"/>
    `,
  },
  {
    id: 'zeraora',
    name: 'Zeraora',
    movie: 'Phim: Sức Mạnh Của Chúng Ta',
    type: 'Điện',
    bg: '#FEF08A',
    accent: '#CA8A04',
    pokeId: 807,
    svg: `
      <polygon points="18,27 11,11 26,21" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>
      <polygon points="46,27 53,11 38,21" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>
      <polygon points="28,22 32,12 36,22" fill="#FACC15" stroke="#854D0E" stroke-width="1.6"/>
      <circle cx="32" cy="36" r="15" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>
      <path d="M18 39 L24 37 L21 44 Z" fill="#1F2937"/>
      <path d="M46 39 L40 37 L43 44 Z" fill="#1F2937"/>
      <ellipse cx="32" cy="40" rx="6" ry="5" fill="#FEF9C3"/>
      <path d="M23 32 L28 34 L24 36 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="1"/>
      <path d="M41 32 L36 34 L40 36 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="1"/>
      <path d="M29 43 Q32 45 35 43" fill="none" stroke="#854D0E" stroke-width="1.8"/>
    `,
  },
  {
    id: 'ho-oh',
    name: 'Ho-Oh',
    movie: 'Phượng hoàng cầu vồng (Tập 1 & Movie 20)',
    type: 'Lửa/Bay',
    bg: '#FEE2E2',
    accent: '#DC2626',
    pokeId: 250,
    svg: `
      <path d="M18 36 L6 24 L14 38 L8 44 L22 44 Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.6"/>
      <path d="M46 36 L58 24 L50 38 L56 44 L42 44 Z" fill="#22C55E" stroke="#166534" stroke-width="1.6"/>
      <path d="M24 22 L32 10 L40 22 Z" fill="#FACC15" stroke="#A16207" stroke-width="1.8"/>
      <ellipse cx="32" cy="37" rx="13" ry="15" fill="#DC2626" stroke="#7F1D1D" stroke-width="2"/>
      <ellipse cx="32" cy="45" rx="8" ry="6" fill="#FFFFFF"/>
      <polygon points="28,33 36,33 32,40" fill="#FACC15" stroke="#92400E" stroke-width="1.5"/>
      <circle cx="26" cy="29" r="2.2" fill="#1F2937"/>
      <circle cx="38" cy="29" r="2.2" fill="#1F2937"/>
    `,
  },
  {
    id: 'rayquaza',
    name: 'Rayquaza',
    movie: 'Phim: Định Mệnh Deoxys',
    type: 'Rồng/Bay',
    bg: '#DCFCE7',
    accent: '#15803D',
    pokeId: 384,
    svg: `
      <polygon points="18,24 10,14 23,19" fill="#16A34A" stroke="#14532D" stroke-width="2"/>
      <polygon points="46,24 54,14 41,19" fill="#16A34A" stroke="#14532D" stroke-width="2"/>
      <ellipse cx="32" cy="36" rx="16" ry="15" fill="#22C55E" stroke="#14532D" stroke-width="2"/>
      <path d="M20 26 Q32 22 44 26" fill="none" stroke="#FACC15" stroke-width="2.5"/>
      <path d="M22 33 L29 35 L23 37 Z" fill="#FACC15"/>
      <path d="M42 33 L35 35 L41 37 Z" fill="#FACC15"/>
      <circle cx="26" cy="35" r="1.2" fill="#1F2937"/>
      <circle cx="38" cy="35" r="1.2" fill="#1F2937"/>
      <path d="M22 44 Q32 49 42 44" fill="#EF4444" stroke="#14532D" stroke-width="1.8"/>
    `,
  },
  {
    id: 'lapras',
    name: 'Lapras',
    movie: 'Đồng hành Quần Đảo Cam',
    type: 'Nước/Băng',
    bg: '#E0F2FE',
    accent: '#0284C7',
    pokeId: 131,
    svg: `
      <path d="M18 39 C18 28 46 28 46 39 C46 50 18 50 18 39 Z" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
      <path d="M24 34 L27 25 L32 32 L37 25 L40 34" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>
      <path d="M26 42 C26 24 30 14 35 14 C40 14 42 20 38 24 C36 26 36 36 38 44 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="2"/>
      <polygon points="34,14 36,9 38,14" fill="#F8FAFC" stroke="#0369A1" stroke-width="1.2"/>
      <circle cx="37" cy="18" r="1.8" fill="#0F172A"/>
      <circle cx="37.5" cy="17.5" r="0.6" fill="#FFF"/>
      <ellipse cx="32" cy="46" rx="9" ry="5" fill="#FEF3C7"/>
    `,
  },
  {
    id: 'dragonite',
    name: 'Dragonite',
    movie: 'Phim: Mewtwo Phản Công (Người đưa thư)',
    type: 'Rồng/Bay',
    bg: '#FFEDD5',
    accent: '#EA580C',
    pokeId: 149,
    svg: `
      <path d="M24 22 Q18 12 14 14" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M40 22 Q46 12 50 14" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M16 34 L7 25 L14 40 Z" fill="#14B8A6" stroke="#115E59" stroke-width="1.6"/>
      <path d="M48 34 L57 25 L50 40 Z" fill="#14B8A6" stroke="#115E59" stroke-width="1.6"/>
      <ellipse cx="32" cy="37" rx="16" ry="17" fill="#FB923C" stroke="#9A3412" stroke-width="2"/>
      <ellipse cx="32" cy="48" rx="9" ry="6" fill="#FEF3C7"/>
      <circle cx="25" cy="32" r="2.8" fill="#1F2937"/>
      <circle cx="26" cy="31" r="1" fill="#FFF"/>
      <circle cx="39" cy="32" r="2.8" fill="#1F2937"/>
      <circle cx="40" cy="31" r="1" fill="#FFF"/>
      <ellipse cx="32" cy="39" rx="7" ry="4" fill="#FDBA74" stroke="#9A3412" stroke-width="1.3"/>
      <path d="M28 40 Q32 42 36 40" fill="none" stroke="#9A3412" stroke-width="1.6"/>
    `,
  },
  {
    id: 'vulpix',
    name: 'Vulpix',
    movie: 'Bạn đồng hành của Takeshi (Brock)',
    type: 'Lửa',
    bg: '#FFEDD5',
    accent: '#C2410C',
    pokeId: 37,
    svg: `
      <circle cx="25" cy="18" r="5" fill="#F97316" stroke="#9A3412" stroke-width="1.5"/>
      <circle cx="32" cy="15" r="5.5" fill="#EA580C" stroke="#9A3412" stroke-width="1.5"/>
      <circle cx="39" cy="18" r="5" fill="#F97316" stroke="#9A3412" stroke-width="1.5"/>
      <polygon points="16,29 12,15 24,23" fill="#B45309" stroke="#78350F" stroke-width="2"/>
      <polygon points="48,29 52,15 40,23" fill="#B45309" stroke="#78350F" stroke-width="2"/>
      <circle cx="32" cy="37" r="15" fill="#C2410C" stroke="#7C2D12" stroke-width="2"/>
      <ellipse cx="26" cy="36" rx="2.8" ry="3.5" fill="#1F2937"/>
      <circle cx="27" cy="34.5" r="1" fill="#FFF"/>
      <ellipse cx="38" cy="36" rx="2.8" ry="3.5" fill="#1F2937"/>
      <circle cx="39" cy="34.5" r="1" fill="#FFF"/>
      <path d="M29 43 Q32 45 35 43" fill="none" stroke="#451A03" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'wobbuffet',
    name: 'Wobbuffet',
    movie: 'Đội Hỏa Tiễn ("Sooo-nansu!")',
    type: 'Siêu Linh',
    bg: '#DBEAFE',
    accent: '#2563EB',
    pokeId: 202,
    svg: `
      <path d="M22 52 C18 38 20 15 32 15 C44 15 46 38 42 52 Z" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2"/>
      <!-- Squinting eyes -->
      <path d="M24 27 L29 30 L24 33" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40 27 L35 30 L40 33" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Jagged mouth -->
      <path d="M24 40 L28 38 L32 41 L36 38 L40 40" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Tail with eyes -->
      <ellipse cx="50" cy="44" rx="5" ry="7" fill="#1E293B"/>
      <circle cx="49" cy="42" r="1.2" fill="#FFF"/>
      <circle cx="52" cy="42" r="1.2" fill="#FFF"/>
    `,
  },
  {
    id: 'ditto',
    name: 'Ditto',
    movie: 'Thám tử Pikachu & Biến hình',
    type: 'Thường',
    bg: '#F3E8FF',
    accent: '#C084FC',
    pokeId: 132,
    svg: `
      <path d="M16 42 C12 34 17 24 24 25 C26 17 34 17 36 24 C43 19 50 26 48 34 C53 40 49 50 40 50 C34 52 24 52 16 42 Z" fill="#D8B4FE" stroke="#7E22CE" stroke-width="2"/>
      <circle cx="26" cy="34" r="2.2" fill="#1F2937"/>
      <circle cx="38" cy="34" r="2.2" fill="#1F2937"/>
      <path d="M23 41 Q32 46 41 41" fill="none" stroke="#1F2937" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'slowpoke',
    name: 'Slowpoke',
    movie: 'Phim: Sức Mạnh Của Một Người',
    type: 'Nước/Siêu Linh',
    bg: '#FCE7F3',
    accent: '#EC4899',
    pokeId: 79,
    svg: `
      <ellipse cx="20" cy="24" rx="5" ry="6" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.8"/>
      <ellipse cx="44" cy="24" rx="5" ry="6" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.8"/>
      <ellipse cx="32" cy="38" rx="18" ry="15" fill="#F9A8D4" stroke="#9D174D" stroke-width="2"/>
      <ellipse cx="32" cy="43" rx="13" ry="8" fill="#FEF3C7" stroke="#9D174D" stroke-width="1.5"/>
      <circle cx="24" cy="31" r="3.6" fill="#FFF" stroke="#9D174D" stroke-width="1.2"/>
      <circle cx="23" cy="31" r="1.2" fill="#1F2937"/>
      <circle cx="40" cy="31" r="3.6" fill="#FFF" stroke="#9D174D" stroke-width="1.2"/>
      <circle cx="41" cy="31" r="1.2" fill="#1F2937"/>
      <path d="M27 43 Q32 47 37 43" fill="none" stroke="#9D174D" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'magikarp',
    name: 'Magikarp',
    movie: 'Cá chép huyền thoại',
    type: 'Nước',
    bg: '#FEE2E2',
    accent: '#EF4444',
    pokeId: 129,
    svg: `
      <!-- Crown fin -->
      <polygon points="24,22 26,11 32,18 38,11 40,22" fill="#FACC15" stroke="#A16207" stroke-width="1.6"/>
      <ellipse cx="32" cy="37" rx="17" ry="15" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
      <path d="M15 37 L7 31 L7 43 Z" fill="#FFFFFF" stroke="#991B1B" stroke-width="1.6"/>
      <circle cx="26" cy="32" r="4.5" fill="#FFF" stroke="#991B1B" stroke-width="1.2"/>
      <circle cx="26" cy="32" r="1.6" fill="#1F2937"/>
      <ellipse cx="37" cy="40" rx="5" ry="4" fill="#FCA5A5" stroke="#991B1B" stroke-width="1.5"/>
      <!-- Whiskers -->
      <path d="M33 43 Q28 52 22 50" fill="none" stroke="#FACC15" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M41 43 Q46 52 52 50" fill="none" stroke="#FACC15" stroke-width="2.8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'gyarados',
    name: 'Gyarados',
    movie: 'Rồng biển giận dữ',
    type: 'Nước/Bay',
    bg: '#DBEAFE',
    accent: '#1D4ED8',
    pokeId: 130,
    svg: `
      <polygon points="22,22 26,10 32,18 38,10 42,22" fill="#3B82F6" stroke="#1E3A8A" stroke-width="1.8"/>
      <ellipse cx="32" cy="37" rx="16" ry="15" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
      <path d="M21 29 L29 33 L22 35 Z" fill="#EF4444"/>
      <path d="M43 29 L35 33 L42 35 Z" fill="#EF4444"/>
      <circle cx="25" cy="33" r="1.3" fill="#FFF"/>
      <circle cx="39" cy="33" r="1.3" fill="#FFF"/>
      <!-- Roaring mouth -->
      <ellipse cx="32" cy="44" rx="10" ry="6" fill="#991B1B" stroke="#1E3A8A" stroke-width="1.6"/>
      <polygon points="25,40 27,44 29,40" fill="#FFF"/>
      <polygon points="39,40 37,44 35,40" fill="#FFF"/>
      <path d="M18 44 Q10 48 9 42" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M46 44 Q54 48 55 42" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'marshadow',
    name: 'Marshadow',
    movie: 'Phim: Tớ Chọn Cậu!',
    type: 'Giác Đấu/Ma',
    bg: '#E2E8F0',
    accent: '#475569',
    pokeId: 802,
    svg: `
      <path d="M22 21 L28 11 L32 18 L36 11 L42 21 Z" fill="#334155" stroke="#0F172A" stroke-width="1.8"/>
      <circle cx="32" cy="36" r="16" fill="#334155" stroke="#0F172A" stroke-width="2"/>
      <!-- Helmet visor -->
      <path d="M18 33 Q32 28 46 33 Q44 45 32 45 Q20 45 18 33 Z" fill="#1E293B"/>
      <ellipse cx="25" cy="36" rx="3.5" ry="4.5" fill="#F97316"/>
      <circle cx="25" cy="36" r="1.8" fill="#FDE047"/>
      <ellipse cx="39" cy="36" rx="3.5" ry="4.5" fill="#F97316"/>
      <circle cx="39" cy="36" r="1.8" fill="#FDE047"/>
      <ellipse cx="32" cy="51" rx="8" ry="4" fill="#64748B"/>
    `,
  },
];

/**
 * Generates HTML markup for a character avatar.
 * Mode 'svg' renders crisp inline anime SVG; 'official' attempts PokéAPI official art with instant SVG fallback.
 */
function getCharacterHTML(char, artMode = 'svg') {
  const svgMarkup = `<svg class="poke-svg" viewBox="0 0 64 64" aria-hidden="true">${char.svg}</svg>`;
  if (artMode === 'official' && char.pokeId) {
    const url = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${char.pokeId}.png`;
    return `
      <div class="poke-art-wrap">
        <img class="poke-img" src="${url}" alt="${char.name}" loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
        <div class="poke-svg-fallback" style="display:none;">${svgMarkup}</div>
      </div>
    `;
  }
  return `<div class="poke-art-wrap">${svgMarkup}</div>`;
}

  App.CHARACTERS = CHARACTERS;
  App.getCharacterHTML = getCharacterHTML;
})(typeof window !== 'undefined' ? window : globalThis);
