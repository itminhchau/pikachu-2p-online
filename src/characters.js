/**
 * 100 completely unique Pokémon characters (Gen 1 - Gen 9) from National Pokédex.
 * Every character has a unique species & unique National Dex pokeId.
 * Defaults to Official Artwork PNG (Online) with crisp SVG fallback if offline.
 */
(function (global) {
  const App = (global.PikachuApp = global.PikachuApp || {});

  const CHARACTERS = [
    {
      id: 'pikachu',
      name: 'Pikachu',
      movie: 'Gen 1 (#0025) • Bạn đồng hành của Satoshi',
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
      id: 'pichu',
      name: 'Pichu',
      movie: 'Gen 2 (#0172) • Pikachu & Pichu',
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
      movie: 'Gen 1 (#0026) • Tiến hóa của Pikachu',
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
      movie: 'Gen 1 (#0001) • Khởi đầu hệ Cỏ',
      type: 'Cỏ/Độc',
      bg: '#DCFCE7',
      accent: '#16A34A',
      pokeId: 1,
      svg: `
        <path d="M22 25 C22 12 32 8 32 8 C32 8 42 12 42 25 Z" fill="#22C55E" stroke="#14532D" stroke-width="2"/>
        <path d="M27 17 Q32 13 37 17" fill="none" stroke="#15803D" stroke-width="2"/>
        <ellipse cx="32" cy="39" rx="18" ry="15" fill="#5EEAD4" stroke="#115E59" stroke-width="2"/>
        <polygon points="18,29 22,22 26,28" fill="#5EEAD4" stroke="#115E59" stroke-width="2"/>
        <polygon points="46,29 42,22 38,28" fill="#5EEAD4" stroke="#115E59" stroke-width="2"/>
        <ellipse cx="24" cy="39" rx="3.4" ry="4" fill="#DC2626"/>
        <circle cx="24" cy="38.5" r="1.4" fill="#FFF"/>
        <ellipse cx="40" cy="39" rx="3.4" ry="4" fill="#DC2626"/>
        <circle cx="40" cy="38.5" r="1.4" fill="#FFF"/>
        <path d="M26 47 Q32 51 38 47" fill="none" stroke="#115E59" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    { id: 'ivysaur', name: 'Ivysaur', movie: 'Gen 1 (#0002) • Tiến hóa cấp 2', type: 'Cỏ/Độc', bg: '#DCFCE7', accent: '#15803D', pokeId: 2 },
    { id: 'venusaur', name: 'Venusaur', movie: 'Gen 1 (#0003) • Tiến hóa cuối', type: 'Cỏ/Độc', bg: '#DCFCE7', accent: '#166534', pokeId: 3 },
    {
      id: 'charmander',
      name: 'Charmander',
      movie: 'Gen 1 (#0004) • Khởi đầu hệ Lửa',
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
        <path d="M44 45 Q52 46 53 36" fill="none" stroke="#FB923C" stroke-width="4" stroke-linecap="round"/>
        <path d="M53 37 C48 31 52 21 55 18 C58 24 60 32 53 37 Z" fill="#EF4444"/>
        <path d="M53.5 35 C51 31 53 25 55 23 C57 27 57 32 53.5 35 Z" fill="#FDE047"/>
      `,
    },
    { id: 'charmeleon', name: 'Charmeleon', movie: 'Gen 1 (#0005) • Thằn lằn lửa', type: 'Lửa', bg: '#FEE2E2', accent: '#DC2626', pokeId: 5 },
    {
      id: 'charizard',
      name: 'Charizard',
      movie: 'Gen 1 (#0006) • Rồng lửa của Satoshi',
      type: 'Lửa/Bay',
      bg: '#FEE2E2',
      accent: '#EA580C',
      pokeId: 6,
      svg: `
        <path d="M18 32 L6 16 L16 20 L12 10 L24 26 Z" fill="#0D9488" stroke="#134E4A" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M46 32 L58 16 L48 20 L52 10 L40 26 Z" fill="#0D9488" stroke="#134E4A" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="23,23 19,11 28,20" fill="#F97316" stroke="#9A3412" stroke-width="1.8"/>
        <polygon points="41,23 45,11 36,20" fill="#F97316" stroke="#9A3412" stroke-width="1.8"/>
        <ellipse cx="32" cy="36" rx="15" ry="16" fill="#F97316" stroke="#9A3412" stroke-width="2"/>
        <ellipse cx="32" cy="48" rx="9" ry="6" fill="#FDE68A"/>
        <path d="M22 31 L28 34 L22 35 Z" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.2"/>
        <path d="M42 31 L36 34 L42 35 Z" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.2"/>
        <path d="M25 41 Q32 45 39 41" fill="none" stroke="#7C2D12" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'squirtle',
      name: 'Squirtle',
      movie: 'Gen 1 (#0007) • Khởi đầu hệ Nước',
      type: 'Nước',
      bg: '#E0F2FE',
      accent: '#0284C7',
      pokeId: 7,
      svg: `
        <circle cx="32" cy="36" r="17" fill="#38BDF8" stroke="#075985" stroke-width="2"/>
        <ellipse cx="32" cy="50" rx="12" ry="5" fill="#FDE68A" stroke="#92400E" stroke-width="1.5"/>
        <circle cx="24" cy="34" r="3" fill="#0F172A"/>
        <circle cx="25" cy="33" r="1.1" fill="#FFF"/>
        <circle cx="40" cy="34" r="3" fill="#0F172A"/>
        <circle cx="41" cy="33" r="1.1" fill="#FFF"/>
        <path d="M26 43 Q32 47 38 43" fill="none" stroke="#075985" stroke-width="2.2" stroke-linecap="round"/>
      `,
    },
    { id: 'wartortle', name: 'Wartortle', movie: 'Gen 1 (#0008) • Rùa tai cánh', type: 'Nước', bg: '#DBEAFE', accent: '#2563EB', pokeId: 8 },
    { id: 'blastoise', name: 'Blastoise', movie: 'Gen 1 (#0009) • Pháo thủy lực', type: 'Nước', bg: '#DBEAFE', accent: '#1D4ED8', pokeId: 9 },
    { id: 'caterpie', name: 'Caterpie', movie: 'Gen 1 (#0010) • Sâu xanh đầu tiên', type: 'Côn Trùng', bg: '#DCFCE7', accent: '#22C55E', pokeId: 10 },
    { id: 'butterfree', name: 'Butterfree', movie: 'Gen 1 (#0012) • Bướm chia tay của Satoshi', type: 'Côn Trùng/Bay', bg: '#EDE9FE', accent: '#7C3AED', pokeId: 12 },
    { id: 'pidgeot', name: 'Pidgeot', movie: 'Gen 1 (#0018) • Chim ưng gió', type: 'Thường/Bay', bg: '#FEF3C7', accent: '#D97706', pokeId: 18 },
    {
      id: 'vulpix',
      name: 'Vulpix',
      movie: 'Gen 1 (#0037) • Cáo lửa 6 đuôi',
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
    { id: 'ninetales', name: 'Ninetales', movie: 'Gen 1 (#0038) • Cáo chín đuôi', type: 'Lửa', bg: '#FEF3C7', accent: '#F59E0B', pokeId: 38 },
    {
      id: 'jigglypuff',
      name: 'Jigglypuff',
      movie: 'Gen 1 (#0039) • Ca sĩ cầm micro',
      type: 'Tiên/Thường',
      bg: '#FCE7F3',
      accent: '#EC4899',
      pokeId: 39,
      svg: `
        <polygon points="14,26 12,11 25,19" fill="#F9A8D4" stroke="#9D174D" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="50,26 52,11 39,19" fill="#F9A8D4" stroke="#9D174D" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="32" cy="36" r="18" fill="#FBCFE8" stroke="#9D174D" stroke-width="2"/>
        <circle cx="24" cy="35" r="5" fill="#FFF" stroke="#9D174D" stroke-width="1.2"/>
        <circle cx="24" cy="35" r="3.4" fill="#06B6D4"/>
        <circle cx="40" cy="35" r="5" fill="#FFF" stroke="#9D174D" stroke-width="1.2"/>
        <circle cx="40" cy="35" r="3.4" fill="#06B6D4"/>
        <path d="M29 43 Q32 45 35 43" fill="none" stroke="#9D174D" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    { id: 'oddish', name: 'Oddish', movie: 'Gen 1 (#0043) • Củ cải đêm', type: 'Cỏ/Độc', bg: '#DCFCE7', accent: '#16A34A', pokeId: 43 },
    { id: 'diglett', name: 'Diglett', movie: 'Gen 1 (#0050) • Chuột chũi đất', type: 'Đất', bg: '#FFEDD5', accent: '#9A3412', pokeId: 50 },
    {
      id: 'meowth',
      name: 'Meowth',
      movie: 'Gen 1 (#0052) • Đội Hỏa Tiễn',
      type: 'Thường',
      bg: '#FEF3C7',
      accent: '#D97706',
      pokeId: 52,
      svg: `
        <polygon points="15,27 10,10 26,20" fill="#1F2937" stroke="#78350F" stroke-width="2"/>
        <polygon points="49,27 54,10 38,20" fill="#1F2937" stroke="#78350F" stroke-width="2"/>
        <ellipse cx="32" cy="38" rx="18" ry="15" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/>
        <ellipse cx="32" cy="25" rx="4.5" ry="6.5" fill="#FACC15" stroke="#92400E" stroke-width="1.8"/>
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
      movie: 'Gen 1 (#0054) • Vịt ngơ của Kasumi',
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
        <ellipse cx="32" cy="42" rx="11" ry="6.5" fill="#FED7AA" stroke="#9A3412" stroke-width="1.8"/>
      `,
    },
    { id: 'growlithe', name: 'Growlithe', movie: 'Gen 1 (#0058) • Chó cảnh sát Jenny', type: 'Lửa', bg: '#FFEDD5', accent: '#EA580C', pokeId: 58 },
    { id: 'arcanine', name: 'Arcanine', movie: 'Gen 1 (#0059) • Mãnh thú lửa', type: 'Lửa', bg: '#FFEDD5', accent: '#C2410C', pokeId: 59 },
    { id: 'poliwag', name: 'Poliwag', movie: 'Gen 1 (#0060) • Nòng nọc xoáy', type: 'Nước', bg: '#E0F2FE', accent: '#0284C7', pokeId: 60 },
    { id: 'abra', name: 'Abra', movie: 'Gen 1 (#0063) • Tâm linh dịch chuyển', type: 'Siêu Linh', bg: '#FEF9C3', accent: '#CA8A04', pokeId: 63 },
    { id: 'alakazam', name: 'Alakazam', movie: 'Gen 1 (#0065) • Bậc thầy hai thìa', type: 'Siêu Linh', bg: '#FEF3C7', accent: '#B45309', pokeId: 65 },
    { id: 'machamp', name: 'Machamp', movie: 'Gen 1 (#0068) • Võ sĩ 4 tay', type: 'Giác Đấu', bg: '#E2E8F0', accent: '#64748B', pokeId: 68 },
    { id: 'geodude', name: 'Geodude', movie: 'Gen 1 (#0074) • Đá cuội của Takeshi', type: 'Đá/Đất', bg: '#E2E8F0', accent: '#78716C', pokeId: 74 },
    { id: 'ponyta', name: 'Ponyta', movie: 'Gen 1 (#0077) • Ngựa bờm lửa', type: 'Lửa', bg: '#FFEDD5', accent: '#F97316', pokeId: 77 },
    {
      id: 'slowpoke',
      name: 'Slowpoke',
      movie: 'Gen 1 (#0079) • Chậm chạp đáng yêu',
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
      `,
    },
    { id: 'magnemite', name: 'Magnemite', movie: 'Gen 1 (#0081) • Nam châm điện', type: 'Điện/Thép', bg: '#E2E8F0', accent: '#64748B', pokeId: 81 },
    { id: 'haunter', name: 'Haunter', movie: 'Gen 1 (#0093) • Ma tháp Lavender', type: 'Ma/Độc', bg: '#EDE9FE', accent: '#7C3AED', pokeId: 93 },
    {
      id: 'gengar',
      name: 'Gengar',
      movie: 'Gen 1 (#0094) • Bóng ma tinh nghịch',
      type: 'Ma/Độc',
      bg: '#EDE9FE',
      accent: '#7C3AED',
      pokeId: 94,
      svg: `
        <path d="M16 26 L10 10 L25 20 L30 12 L34 19 L39 12 L42 20 L54 10 L48 26 C53 38 47 54 32 54 C17 54 11 38 16 26 Z" fill="#6D28D9" stroke="#3B0764" stroke-width="2" stroke-linejoin="round"/>
        <path d="M20 30 L29 34 L22 37 Z" fill="#EF4444"/>
        <path d="M44 30 L35 34 L42 37 Z" fill="#EF4444"/>
        <path d="M20 42 Q32 52 44 42 Q32 45 20 42 Z" fill="#FFFFFF" stroke="#3B0764" stroke-width="1.5"/>
      `,
    },
    { id: 'onix', name: 'Onix', movie: 'Gen 1 (#0095) • Rắn đá khổng lồ', type: 'Đá/Đất', bg: '#E2E8F0', accent: '#64748B', pokeId: 95 },
    { id: 'cubone', name: 'Cubone', movie: 'Gen 1 (#0104) • Mũ sọ xương', type: 'Đất', bg: '#FEF3C7', accent: '#B45309', pokeId: 104 },
    { id: 'koffing', name: 'Koffing', movie: 'Gen 1 (#0109) • Quả cầu khói độc', type: 'Độc', bg: '#F3E8FF', accent: '#9333EA', pokeId: 109 },
    { id: 'chansey', name: 'Chansey', movie: 'Gen 1 (#0113) • Y tá Joy', type: 'Thường', bg: '#FCE7F3', accent: '#F472B6', pokeId: 113 },
    { id: 'scyther', name: 'Scyther', movie: 'Gen 1 (#0123) • Bọ ngựa lưỡi hái', type: 'Côn Trùng/Bay', bg: '#DCFCE7', accent: '#16A34A', pokeId: 123 },
    {
      id: 'magikarp',
      name: 'Magikarp',
      movie: 'Gen 1 (#0129) • Cá chép tung tăng',
      type: 'Nước',
      bg: '#FEE2E2',
      accent: '#EF4444',
      pokeId: 129,
      svg: `
        <polygon points="24,22 26,11 32,18 38,11 40,22" fill="#FACC15" stroke="#A16207" stroke-width="1.6"/>
        <ellipse cx="32" cy="37" rx="17" ry="15" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
        <circle cx="26" cy="32" r="4.5" fill="#FFF"/>
        <circle cx="26" cy="32" r="1.6" fill="#1F2937"/>
        <path d="M33 43 Q28 52 22 50" fill="none" stroke="#FACC15" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M41 43 Q46 52 52 50" fill="none" stroke="#FACC15" stroke-width="2.8" stroke-linecap="round"/>
      `,
    },
    {
      id: 'gyarados',
      name: 'Gyarados',
      movie: 'Gen 1 (#0130) • Rồng biển giận dữ',
      type: 'Nước/Bay',
      bg: '#DBEAFE',
      accent: '#1D4ED8',
      pokeId: 130,
      svg: `
        <polygon points="22,22 26,10 32,18 38,10 42,22" fill="#3B82F6" stroke="#1E3A8A" stroke-width="1.8"/>
        <ellipse cx="32" cy="37" rx="16" ry="15" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
        <path d="M21 29 L29 33 L22 35 Z" fill="#EF4444"/>
        <path d="M43 29 L35 33 L42 35 Z" fill="#EF4444"/>
        <ellipse cx="32" cy="44" rx="10" ry="6" fill="#991B1B"/>
      `,
    },
    {
      id: 'lapras',
      name: 'Lapras',
      movie: 'Gen 1 (#0131) • Cưỡi sóng đại dương',
      type: 'Nước/Băng',
      bg: '#E0F2FE',
      accent: '#0284C7',
      pokeId: 131,
      svg: `
        <path d="M18 39 C18 28 46 28 46 39 C46 50 18 50 18 39 Z" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
        <path d="M26 42 C26 24 30 14 35 14 C40 14 42 20 38 24 C36 26 36 36 38 44 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="2"/>
        <circle cx="37" cy="18" r="1.8" fill="#0F172A"/>
      `,
    },
    {
      id: 'ditto',
      name: 'Ditto',
      movie: 'Gen 1 (#0132) • Biến hình vạn năng',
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
      id: 'eevee',
      name: 'Eevee',
      movie: 'Gen 1 (#0133) • Cáo tiến hóa đa hệ',
      type: 'Thường',
      bg: '#FDE68A',
      accent: '#92400E',
      pokeId: 133,
      svg: `
        <ellipse cx="17" cy="20" rx="5.5" ry="13" transform="rotate(-25 17 20)" fill="#B45309" stroke="#78350F" stroke-width="2"/>
        <ellipse cx="47" cy="20" rx="5.5" ry="13" transform="rotate(25 47 20)" fill="#B45309" stroke="#78350F" stroke-width="2"/>
        <path d="M16 44 Q22 54 32 52 Q42 54 48 44 Q42 39 32 42 Q22 39 16 44 Z" fill="#FEF3C7"/>
        <circle cx="32" cy="34" r="14" fill="#C2783B" stroke="#78350F" stroke-width="2"/>
        <circle cx="26" cy="33" r="3" fill="#1F2937"/>
        <circle cx="38" cy="33" r="3" fill="#1F2937"/>
      `,
    },
    { id: 'vaporeon', name: 'Vaporeon', movie: 'Gen 1 (#0134) • Tiến hóa hệ Nước', type: 'Nước', bg: '#E0F2FE', accent: '#0284C7', pokeId: 134 },
    { id: 'jolteon', name: 'Jolteon', movie: 'Gen 1 (#0135) • Tiến hóa hệ Điện', type: 'Điện', bg: '#FEF9C3', accent: '#EAB308', pokeId: 135 },
    { id: 'flareon', name: 'Flareon', movie: 'Gen 1 (#0136) • Tiến hóa hệ Lửa', type: 'Lửa', bg: '#FFEDD5', accent: '#EA580C', pokeId: 136 },
    { id: 'porygon', name: 'Porygon', movie: 'Gen 1 (#0137) • Pokémon đa giác', type: 'Thường', bg: '#FCE7F3', accent: '#EC4899', pokeId: 137 },
    {
      id: 'snorlax',
      name: 'Snorlax',
      movie: 'Gen 1 (#0143) • Khổng lồ ham ngủ',
      type: 'Thường',
      bg: '#D1FAE5',
      accent: '#0F766E',
      pokeId: 143,
      svg: `
        <polygon points="16,25 14,12 25,18" fill="#134E4A" stroke="#0F172A" stroke-width="2"/>
        <polygon points="48,25 50,12 39,18" fill="#134E4A" stroke="#0F172A" stroke-width="2"/>
        <circle cx="32" cy="37" r="19" fill="#115E59" stroke="#0F172A" stroke-width="2"/>
        <path d="M18 39 C18 28 24 24 28 27 L32 23 L36 27 C40 24 46 28 46 39 C46 50 40 54 32 54 C24 54 18 50 18 39 Z" fill="#FEF3C7"/>
        <line x1="22" y1="33" x2="28" y2="33" stroke="#1F2937" stroke-width="2.5"/>
        <line x1="36" y1="33" x2="42" y2="33" stroke="#1F2937" stroke-width="2.5"/>
      `,
    },
    { id: 'articuno', name: 'Articuno', movie: 'Gen 1 (#0144) • Thần chim Băng', type: 'Băng/Bay', bg: '#E0F2FE', accent: '#0EA5E9', pokeId: 144 },
    { id: 'zapdos', name: 'Zapdos', movie: 'Gen 1 (#0145) • Thần chim Sấm', type: 'Điện/Bay', bg: '#FEF9C3', accent: '#F59E0B', pokeId: 145 },
    { id: 'moltres', name: 'Moltres', movie: 'Gen 1 (#0146) • Thần chim Lửa', type: 'Lửa/Bay', bg: '#FFEDD5', accent: '#EA580C', pokeId: 146 },
    {
      id: 'dragonite',
      name: 'Dragonite',
      movie: 'Gen 1 (#0149) • Rồng đưa thư',
      type: 'Rồng/Bay',
      bg: '#FFEDD5',
      accent: '#EA580C',
      pokeId: 149,
      svg: `
        <ellipse cx="32" cy="37" rx="16" ry="17" fill="#FB923C" stroke="#9A3412" stroke-width="2"/>
        <ellipse cx="32" cy="48" rx="9" ry="6" fill="#FEF3C7"/>
        <circle cx="25" cy="32" r="2.8" fill="#1F2937"/>
        <circle cx="39" cy="32" r="2.8" fill="#1F2937"/>
        <ellipse cx="32" cy="39" rx="7" ry="4" fill="#FDBA74"/>
      `,
    },
    {
      id: 'mewtwo',
      name: 'Mewtwo',
      movie: 'Gen 1 (#0150) • Phim: Mewtwo Phản Công',
      type: 'Siêu Linh',
      bg: '#F3E8FF',
      accent: '#9333EA',
      pokeId: 150,
      svg: `
        <path d="M22 25 L19 11 L28 20 Z" fill="#E9D5FF" stroke="#581C87" stroke-width="2"/>
        <path d="M42 25 L45 11 L36 20 Z" fill="#E9D5FF" stroke="#581C87" stroke-width="2"/>
        <ellipse cx="32" cy="32" rx="14" ry="13" fill="#E9D5FF" stroke="#581C87" stroke-width="2"/>
        <ellipse cx="32" cy="50" rx="11" ry="7" fill="#A855F7" stroke="#581C87" stroke-width="2"/>
      `,
    },
    {
      id: 'mew',
      name: 'Mew',
      movie: 'Gen 1 (#0151) • Huyền thoại khởi thủy',
      type: 'Siêu Linh',
      bg: '#FCE7F3',
      accent: '#F472B6',
      pokeId: 151,
      svg: `
        <polygon points="18,27 14,13 26,20" fill="#F9A8D4" stroke="#BE185D" stroke-width="2"/>
        <polygon points="44,27 48,13 36,20" fill="#F9A8D4" stroke="#BE185D" stroke-width="2"/>
        <circle cx="31" cy="34" r="14" fill="#FBCFE8" stroke="#BE185D" stroke-width="2"/>
        <ellipse cx="25" cy="33" rx="3.2" ry="4.2" fill="#38BDF8"/>
        <ellipse cx="37" cy="33" rx="3.2" ry="4.2" fill="#38BDF8"/>
      `,
    },
    { id: 'chikorita', name: 'Chikorita', movie: 'Gen 2 (#0152) • Khởi đầu Johto', type: 'Cỏ', bg: '#DCFCE7', accent: '#22C55E', pokeId: 152 },
    { id: 'cyndaquil', name: 'Cyndaquil', movie: 'Gen 2 (#0155) • Nhím lửa Johto', type: 'Lửa', bg: '#FFEDD5', accent: '#F97316', pokeId: 155 },
    { id: 'totodile', name: 'Totodile', movie: 'Gen 2 (#0158) • Cá sấu Johto', type: 'Nước', bg: '#E0F2FE', accent: '#0284C7', pokeId: 158 },
    {
      id: 'togepi',
      name: 'Togepi',
      movie: 'Gen 2 (#0175) • Bé trứng của Kasumi',
      type: 'Tiên',
      bg: '#FEF9C3',
      accent: '#F59E0B',
      pokeId: 175,
      svg: `
        <circle cx="32" cy="29" r="13" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/>
        <path d="M16 37 L21 32 L26 37 L32 31 L38 37 L43 32 L48 37 C48 49 41 55 32 55 C23 55 16 49 16 37 Z" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
        <circle cx="27" cy="27" r="2.2" fill="#1F2937"/>
        <circle cx="37" cy="27" r="2.2" fill="#1F2937"/>
      `,
    },
    { id: 'mareep', name: 'Mareep', movie: 'Gen 2 (#0179) • Cừu bông tích điện', type: 'Điện', bg: '#FEF9C3', accent: '#EAB308', pokeId: 179 },
    { id: 'marill', name: 'Marill', movie: 'Gen 2 (#0183) • Chuột nước xanh', type: 'Nước/Tiên', bg: '#DBEAFE', accent: '#3B82F6', pokeId: 183 },
    { id: 'sudowoodo', name: 'Sudowoodo', movie: 'Gen 2 (#0185) • Cây giả hệ Đá', type: 'Đá', bg: '#FFEDD5', accent: '#B45309', pokeId: 185 },
    { id: 'espeon', name: 'Espeon', movie: 'Gen 2 (#0196) • Tiến hóa Nhật Quang', type: 'Siêu Linh', bg: '#F3E8FF', accent: '#A855F7', pokeId: 196 },
    { id: 'umbreon', name: 'Umbreon', movie: 'Gen 2 (#0197) • Tiến hóa Nguyệt Ảnh', type: 'Bóng Tối', bg: '#E2E8F0', accent: '#475569', pokeId: 197 },
    {
      id: 'wobbuffet',
      name: 'Wobbuffet',
      movie: 'Gen 2 (#0202) • Đội Hỏa Tiễn',
      type: 'Siêu Linh',
      bg: '#DBEAFE',
      accent: '#2563EB',
      pokeId: 202,
      svg: `
        <path d="M22 52 C18 38 20 15 32 15 C44 15 46 38 42 52 Z" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2"/>
        <path d="M24 27 L29 30 L24 33" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M40 27 L35 30 L40 33" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M24 40 L28 38 L32 41 L36 38 L40 40" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round"/>
      `,
    },
    { id: 'scizor', name: 'Scizor', movie: 'Gen 2 (#0212) • Chiến giáp đỏ', type: 'Côn Trùng/Thép', bg: '#FEE2E2', accent: '#DC2626', pokeId: 212 },
    { id: 'heracross', name: 'Heracross', movie: 'Gen 2 (#0214) • Bọ cánh cứng của Satoshi', type: 'Côn Trùng/Giác Đấu', bg: '#DBEAFE', accent: '#1D4ED8', pokeId: 214 },
    { id: 'tyranitar', name: 'Tyranitar', movie: 'Gen 2 (#0248) • Bạo chúa núi đá', type: 'Đá/Bóng Tối', bg: '#DCFCE7', accent: '#15803D', pokeId: 248 },
    {
      id: 'lugia',
      name: 'Lugia',
      movie: 'Gen 2 (#0249) • Thần biển cả',
      type: 'Siêu Linh/Bay',
      bg: '#E0F2FE',
      accent: '#0369A1',
      pokeId: 249,
      svg: `
        <path d="M16 40 L7 22 L22 30 Z" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2"/>
        <path d="M48 40 L57 22 L42 30 Z" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2"/>
        <path d="M24 22 C24 12 40 12 40 22 L42 46 C42 53 22 53 22 46 Z" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2"/>
        <ellipse cx="32" cy="44" rx="8" ry="8" fill="#3B82F6"/>
      `,
    },
    {
      id: 'ho-oh',
      name: 'Ho-Oh',
      movie: 'Gen 2 (#0250) • Phượng hoàng cầu vồng',
      type: 'Lửa/Bay',
      bg: '#FEE2E2',
      accent: '#DC2626',
      pokeId: 250,
      svg: `
        <path d="M18 36 L6 24 L14 38 L8 44 L22 44 Z" fill="#EF4444"/>
        <path d="M46 36 L58 24 L50 38 L56 44 L42 44 Z" fill="#22C55E"/>
        <ellipse cx="32" cy="37" rx="13" ry="15" fill="#DC2626" stroke="#7F1D1D" stroke-width="2"/>
        <polygon points="28,33 36,33 32,40" fill="#FACC15"/>
      `,
    },
    {
      id: 'celebi',
      name: 'Celebi',
      movie: 'Gen 2 (#0251) • Thần rừng thời gian',
      type: 'Siêu Linh/Cỏ',
      bg: '#ECFCCB',
      accent: '#65A30D',
      pokeId: 251,
      svg: `
        <path d="M32 10 C22 18 16 26 18 36 C20 43 44 43 46 36 C48 26 42 18 32 10 Z" fill="#A3E635" stroke="#3F6212" stroke-width="2"/>
        <circle cx="26" cy="30" r="4" fill="#38BDF8"/>
        <circle cx="38" cy="30" r="4" fill="#38BDF8"/>
      `,
    },
    { id: 'treecko', name: 'Treecko', movie: 'Gen 3 (#0252) • Tắc kè xanh Hoenn', type: 'Cỏ', bg: '#DCFCE7', accent: '#16A34A', pokeId: 252 },
    { id: 'torchic', name: 'Torchic', movie: 'Gen 3 (#0255) • Gà con lửa Hoenn', type: 'Lửa', bg: '#FFEDD5', accent: '#F97316', pokeId: 255 },
    { id: 'mudkip', name: 'Mudkip', movie: 'Gen 3 (#0258) • Cá bùn Hoenn', type: 'Nước', bg: '#E0F2FE', accent: '#0284C7', pokeId: 258 },
    { id: 'gardevoir', name: 'Gardevoir', movie: 'Gen 3 (#0282) • Hiệp sĩ siêu linh', type: 'Siêu Linh/Tiên', bg: '#DCFCE7', accent: '#10B981', pokeId: 282 },
    { id: 'sableye', name: 'Sableye', movie: 'Gen 3 (#0302) • Yêu tinh mắt ngọc', type: 'Bóng Tối/Ma', bg: '#EDE9FE', accent: '#7C3AED', pokeId: 302 },
    {
      id: 'rayquaza',
      name: 'Rayquaza',
      movie: 'Gen 3 (#0384) • Rồng bầu trời',
      type: 'Rồng/Bay',
      bg: '#DCFCE7',
      accent: '#15803D',
      pokeId: 384,
      svg: `
        <ellipse cx="32" cy="36" rx="16" ry="15" fill="#22C55E" stroke="#14532D" stroke-width="2"/>
        <path d="M22 33 L29 35 L23 37 Z" fill="#FACC15"/>
        <path d="M42 33 L35 35 L41 37 Z" fill="#FACC15"/>
        <path d="M22 44 Q32 49 42 44" fill="#EF4444"/>
      `,
    },
    {
      id: 'jirachi',
      name: 'Jirachi',
      movie: 'Gen 3 (#0385) • Ngôi sao ước nguyện',
      type: 'Thép/Siêu Linh',
      bg: '#FEF9C3',
      accent: '#EAB308',
      pokeId: 385,
      svg: `
        <polygon points="14,32 11,16 25,24 32,12 39,24 53,16 50,32" fill="#FDE047" stroke="#A16207" stroke-width="2"/>
        <circle cx="32" cy="35" r="13" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
        <circle cx="26" cy="34" r="2.2" fill="#0F172A"/>
        <circle cx="38" cy="34" r="2.2" fill="#0F172A"/>
      `,
    },
    {
      id: 'piplup',
      name: 'Piplup',
      movie: 'Gen 4 (#0393) • Chim cánh cụt của Hikari',
      type: 'Nước',
      bg: '#E0F2FE',
      accent: '#0284C7',
      pokeId: 393,
      svg: `
        <circle cx="32" cy="34" r="17" fill="#38BDF8" stroke="#0369A1" stroke-width="2"/>
        <path d="M19 32 C19 22 28 22 32 28 C36 22 45 22 45 32 C45 45 38 49 32 49 C26 49 19 45 19 32 Z" fill="#FFFFFF"/>
        <polygon points="28,36 36,36 32,42" fill="#FACC15"/>
      `,
    },
    { id: 'shinx', name: 'Shinx', movie: 'Gen 4 (#0403) • Sư tử con tia chớp', type: 'Điện', bg: '#DBEAFE', accent: '#2563EB', pokeId: 403 },
    { id: 'pachirisu', name: 'Pachirisu', movie: 'Gen 4 (#0417) • Sóc điện trắng xanh', type: 'Điện', bg: '#E0F2FE', accent: '#0EA5E9', pokeId: 417 },
    { id: 'buneary', name: 'Buneary', movie: 'Gen 4 (#0427) • Thỏ bông của Hikari', type: 'Thường', bg: '#FFEDD5', accent: '#B45309', pokeId: 427 },
    { id: 'garchomp', name: 'Garchomp', movie: 'Gen 4 (#0445) • Cá mập đất Cynthia', type: 'Rồng/Đất', bg: '#DBEAFE', accent: '#1D4ED8', pokeId: 445 },
    { id: 'munchlax', name: 'Munchlax', movie: 'Gen 4 (#0446) • Tiền tiến hóa Snorlax', type: 'Thường', bg: '#D1FAE5', accent: '#0D9488', pokeId: 446 },
    { id: 'riolu', name: 'Riolu', movie: 'Gen 4 (#0447) • Chú chó Aura', type: 'Giác Đấu', bg: '#DBEAFE', accent: '#3B82F6', pokeId: 447 },
    {
      id: 'lucario',
      name: 'Lucario',
      movie: 'Gen 4 (#0448) • Chiến binh Aura',
      type: 'Giác Đấu/Thép',
      bg: '#DBEAFE',
      accent: '#2563EB',
      pokeId: 448,
      svg: `
        <polygon points="20,25 14,9 27,20" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
        <polygon points="44,25 50,9 37,20" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
        <circle cx="32" cy="33" r="14" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2"/>
        <path d="M20 29 L44 29 L41 37 L32 34 L23 37 Z" fill="#1E293B"/>
        <circle cx="26" cy="32" r="2.2" fill="#EF4444"/>
        <circle cx="38" cy="32" r="2.2" fill="#EF4444"/>
      `,
    },
    { id: 'snivy', name: 'Snivy', movie: 'Gen 5 (#0495) • Rắn lá Unova', type: 'Cỏ', bg: '#DCFCE7', accent: '#16A34A', pokeId: 495 },
    { id: 'oshawott', name: 'Oshawott', movie: 'Gen 5 (#0501) • Rái cá vỏ sò', type: 'Nước', bg: '#E0F2FE', accent: '#0284C7', pokeId: 501 },
    { id: 'zorua', name: 'Zorua', movie: 'Gen 5 (#0570) • Cáo ảo ảnh', type: 'Bóng Tối', bg: '#FEE2E2', accent: '#991B1B', pokeId: 570 },
    { id: 'froakie', name: 'Froakie', movie: 'Gen 6 (#0656) • Ếch bong bóng Kalos', type: 'Nước', bg: '#E0F2FE', accent: '#0284C7', pokeId: 656 },
    {
      id: 'greninja',
      name: 'Greninja',
      movie: 'Gen 6 (#0658) • Ninja nước huyền thoại',
      type: 'Nước/Bóng Tối',
      bg: '#DBEAFE',
      accent: '#1D4ED8',
      pokeId: 658,
      svg: `
        <polygon points="18,27 10,12 26,20" fill="#1E293B"/>
        <polygon points="46,27 54,12 38,20" fill="#1E293B"/>
        <ellipse cx="32" cy="31" rx="15" ry="13" fill="#2563EB" stroke="#1E3A8A" stroke-width="2"/>
        <path d="M16 42 Q32 36 48 42 Q44 53 32 52 Q20 53 16 42 Z" fill="#FB7185"/>
      `,
    },
    { id: 'sylveon', name: 'Sylveon', movie: 'Gen 6 (#0700) • Tiên ruy-băng hồng', type: 'Tiên', bg: '#FCE7F3', accent: '#EC4899', pokeId: 700 },
    { id: 'dedenne', name: 'Dedenne', movie: 'Gen 6 (#0702) • Chuột ăng-ten điện', type: 'Điện/Tiên', bg: '#FFEDD5', accent: '#EA580C', pokeId: 702 },
    { id: 'rowlet', name: 'Rowlet', movie: 'Gen 7 (#0722) • Cú tròn Alola', type: 'Cỏ/Bay', bg: '#DCFCE7', accent: '#16A34A', pokeId: 722 },
    { id: 'mimikyu', name: 'Mimikyu', movie: 'Gen 7 (#0778) • Bóng ma mặc áo choàng', type: 'Ma/Tiên', bg: '#FEF9C3', accent: '#A16207', pokeId: 778 },
    {
      id: 'marshadow',
      name: 'Marshadow',
      movie: 'Gen 7 (#0802) • Bóng tối Phim Tớ Chọn Cậu',
      type: 'Giác Đấu/Ma',
      bg: '#E2E8F0',
      accent: '#475569',
      pokeId: 802,
      svg: `
        <circle cx="32" cy="36" r="16" fill="#334155" stroke="#0F172A" stroke-width="2"/>
        <path d="M18 33 Q32 28 46 33 Q44 45 32 45 Q20 45 18 33 Z" fill="#1E293B"/>
        <ellipse cx="25" cy="36" rx="3.5" ry="4.5" fill="#F97316"/>
        <ellipse cx="39" cy="36" rx="3.5" ry="4.5" fill="#F97316"/>
      `,
    },
    {
      id: 'zeraora',
      name: 'Zeraora',
      movie: 'Gen 7 (#0807) • Thần sấm sét',
      type: 'Điện',
      bg: '#FEF08A',
      accent: '#CA8A04',
      pokeId: 807,
      svg: `
        <polygon points="18,27 11,11 26,21" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>
        <polygon points="46,27 53,11 38,21" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>
        <circle cx="32" cy="36" r="15" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>
        <path d="M23 32 L28 34 L24 36 Z" fill="#38BDF8"/>
        <path d="M41 32 L36 34 L40 36 Z" fill="#38BDF8"/>
      `,
    },
    { id: 'scorbunny', name: 'Scorbunny', movie: 'Gen 8 (#0813) • Thỏ lửa của Go', type: 'Lửa', bg: '#FEE2E2', accent: '#EF4444', pokeId: 813 },
    { id: 'sprigatito', name: 'Sprigatito', movie: 'Gen 9 (#0906) • Mèo cỏ của Liko', type: 'Cỏ', bg: '#DCFCE7', accent: '#22C55E', pokeId: 906 },
    { id: 'tinkaton', name: 'Tinkaton', movie: 'Gen 9 (#0959) • Thợ rèn búa khổng lồ', type: 'Tiên/Thép', bg: '#FCE7F3', accent: '#EC4899', pokeId: 959 },
  ];

  function buildFallbackSvg(char) {
    if (char.svg) {
      return `<svg class="poke-svg" viewBox="0 0 64 64" aria-hidden="true">${char.svg}</svg>`;
    }
    const initials = char.name.slice(0, 2).toUpperCase();
    return `
      <svg class="poke-svg" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="${char.accent}" fill-opacity="0.22" stroke="${char.accent}" stroke-width="3"/>
        <path d="M10 32 H54" stroke="${char.accent}" stroke-width="2.5" stroke-opacity="0.6"/>
        <circle cx="32" cy="32" r="9" fill="#0F172A" stroke="${char.accent}" stroke-width="2.5"/>
        <text x="32" y="36" text-anchor="middle" font-size="11" font-weight="900" fill="#F8FAFC" font-family="sans-serif">${initials}</text>
      </svg>
    `;
  }

  /**
   * Generates HTML markup for a character avatar.
   * Default 'official' uses PokéAPI official artwork PNG with instant SVG fallback if offline.
   */
  function getCharacterHTML(char, artMode = 'official') {
    const svgMarkup = buildFallbackSvg(char);
    if (artMode === 'official' && char.pokeId) {
      const url = artworkUrl(char);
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

  function artworkUrl(char) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${char.pokeId}.png`;
  }

  App.artworkUrl = artworkUrl;
  App.buildFallbackSvg = buildFallbackSvg;
  App.CHARACTERS = CHARACTERS;
  App.getCharacterHTML = getCharacterHTML;
})(typeof window !== 'undefined' ? window : globalThis);
