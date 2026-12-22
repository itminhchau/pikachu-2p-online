/**
 * Difficulty tiers and 10 anime/movie-themed levels for 2-player Pikachu Connect.
 */

(function (global) {
  const App = (global.PikachuApp = global.PikachuApp || {});
  const DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'Dễ',
    subtitle: 'Tân Thủ Kanto',
    badgeColor: '#22C55E',
    timeMult: 1.35,
    hints: 5,
    shuffles: 4,
    comboWindowMs: 4200,
    scoreMult: 1.0,
    gridBonusCols: 0,
    gridBonusRows: 0,
    typeOffset: -4,
    description: 'Thời gian dư dả, ít loại Pokémon, nhiều gợi ý. Phù hợp làm quen cho 2 người.',
  },
  normal: {
    id: 'normal',
    name: 'Trung Bình',
    subtitle: 'Huấn Luyện Viên',
    badgeColor: '#3B82F6',
    timeMult: 1.0,
    hints: 3,
    shuffles: 3,
    comboWindowMs: 3200,
    scoreMult: 1.25,
    gridBonusCols: 0,
    gridBonusRows: 0,
    typeOffset: 0,
    description: 'Cân bằng chuẩn mực: tốc độ vừa phải, đầy đủ hiệu ứng dồn ô qua từng ải.',
  },
  hard: {
    id: 'hard',
    name: 'Khó',
    subtitle: 'Đại Chiến Liên Minh',
    badgeColor: '#F59E0B',
    timeMult: 0.82,
    hints: 2,
    shuffles: 2,
    comboWindowMs: 2600,
    scoreMult: 1.6,
    gridBonusCols: 2,
    gridBonusRows: 0,
    typeOffset: 4,
    description: 'Bàn rộng hơn, nhiều nhân vật dễ nhầm lẫn, thời gian áp lực cao.',
  },
  expert: {
    id: 'expert',
    name: 'Siêu Khó',
    subtitle: 'Huyền Thoại Mewtwo',
    badgeColor: '#EF4444',
    timeMult: 0.68,
    hints: 1,
    shuffles: 2,
    comboWindowMs: 2100,
    scoreMult: 2.2,
    gridBonusCols: 2,
    gridBonusRows: 2,
    typeOffset: 10,
    description: 'Thử thách tối đa! Trích xuất ngẫu nhiên từ 100 Pokémon riêng biệt, bàn siêu lớn và áp lực từng giây.',
  },
};

  const SHIFT_LABELS = {
  static: 'Đứng yên',
  down: 'Rơi xuống',
  up: 'Đẩy lên',
  left: 'Dồn sang trái',
  right: 'Dồn sang phải',
  convergeX: 'Tụ vào tâm (ngang)',
  divergeX: 'Dạt ra hai bên',
  convergeY: 'Tụ vào tâm (dọc)',
  divergeY: 'Tách dọc trên dưới',
  wave: 'Sóng hội tụ 4 chiều',
  alternating: 'Đảo chiều siêu linh',
  chaos: 'Bão xoay 4 hướng',
};

  const LEVELS = [
  {
    level: 1,
    name: 'Thị Trấn Pallet',
    subtitle: 'Nơi Khởi Đầu Giấc Mơ',
    shift: 'static',
    baseRows: 6,
    baseCols: 10,
    baseTypes: 14,
    baseTime: 135,
    themeAccent: '#FACC15',
    story: 'Pikachu và Satoshi bắt đầu hành trình! Bàn cờ đứng yên giúp 2 bạn khởi động ăn ý.',
  },
  {
    level: 2,
    name: 'Rừng Viridian',
    subtitle: 'Cơn Mưa Rừng Sâu',
    shift: 'down',
    baseRows: 6,
    baseCols: 12,
    baseTypes: 16,
    baseTime: 155,
    themeAccent: '#22C55E',
    story: 'Các ô phía trên sẽ rơi xuống sau mỗi cặp được nối. Cẩn thận kẻo mất dấu cặp đang ngắm!',
  },
  {
    level: 3,
    name: 'Hang Đá Mặt Trăng',
    subtitle: 'Trọng Lực Đảo Ngược',
    shift: 'up',
    baseRows: 8,
    baseCols: 10,
    baseTypes: 18,
    baseTime: 170,
    themeAccent: '#A855F7',
    story: 'Năng lượng Đá Mặt Trăng hút các Pokémon trôi ngược lên trên mỗi khi khoảng trống mở ra.',
  },
  {
    level: 4,
    name: 'Nhà Thi Đấu Cerulean',
    subtitle: 'Dòng Xoáy Thủy Triều',
    shift: 'left',
    baseRows: 8,
    baseCols: 12,
    baseTypes: 20,
    baseTime: 185,
    themeAccent: '#38BDF8',
    story: 'Dòng nước của Kasumi đẩy toàn bộ bàn cờ dồn về phía bên trái.',
  },
  {
    level: 5,
    name: 'Đảo Pokémon Khổng Lồ',
    subtitle: 'Cơn Sóng Quần Đảo Cam',
    shift: 'right',
    baseRows: 8,
    baseCols: 12,
    baseTypes: 22,
    baseTime: 190,
    themeAccent: '#FB923C',
    story: 'Ngược lại với Cerulean, sóng biển đẩy tất cả các thẻ dồn về bên phải!',
  },
  {
    level: 6,
    name: 'Tháp Ma Lavender',
    subtitle: 'Bóng Tối Khép Kín',
    shift: 'convergeX',
    baseRows: 8,
    baseCols: 12,
    baseTypes: 24,
    baseTime: 200,
    themeAccent: '#8B5CF6',
    story: 'Gengar trêu đùa kéo cả hai nửa trái và phải cùng khép vào trục giữa bàn đấu.',
  },
  {
    level: 7,
    name: 'Núi Lửa Cinnabar',
    subtitle: 'Dung Nham Bùng Nổ',
    shift: 'divergeX',
    baseRows: 8,
    baseCols: 14,
    baseTypes: 26,
    baseTime: 215,
    themeAccent: '#EF4444',
    story: 'Sức nóng núi lửa đẩy các Pokémon tách dạt ra hai mép trái phải.',
  },
  {
    level: 8,
    name: 'Liên Minh Indigo',
    subtitle: 'Đấu Trường Tứ Kết',
    shift: 'convergeY',
    baseRows: 10,
    baseCols: 12,
    baseTypes: 28,
    baseTime: 230,
    themeAccent: '#3B82F6',
    story: 'Nửa trên rơi xuống, nửa dưới trôi lên — ép chặt về trung tâm sân khấu Liên Minh!',
  },
  {
    level: 9,
    name: 'Đảo Mới: Mewtwo Phản Công',
    subtitle: 'Sóng Siêu Linh Hỗn Chiến',
    shift: 'alternating',
    baseRows: 10,
    baseCols: 12,
    baseTypes: 32,
    baseTime: 245,
    themeAccent: '#C084FC',
    story: 'Mewtwo đảo chiều trọng lực liên tục sau mỗi cặp ghép (Xuống ↔ Lên ↔ Trái ↔ Phải)!',
  },
  {
    level: 10,
    name: 'Đỉnh Núi Bạc',
    subtitle: 'Trạm Chuyển Giao Johto',
    shift: 'chaos',
    baseRows: 10,
    baseCols: 12,
    baseTypes: 34,
    baseTime: 245,
    themeAccent: '#F59E0B',
    story: 'Chạm mốc nửa chặng đường! Vượt qua Đỉnh Núi Bạc để tiến sang các vùng đất mới.',
  },
  {
    level: 11,
    name: 'Thành Phố Goldenrod',
    subtitle: 'Đô Thị Ánh Vàng',
    shift: 'divergeY',
    baseRows: 8,
    baseCols: 12,
    baseTypes: 30,
    baseTime: 215,
    themeAccent: '#EAB308',
    story: 'Các thẻ Pokémon tách dạt ra mép trên và mép dưới màn hình sau mỗi lần nối cặp!',
  },
  {
    level: 12,
    name: 'Tháp Chuông Ecruteak',
    subtitle: 'Ho-Oh Tái Xuất',
    shift: 'convergeX',
    baseRows: 8,
    baseCols: 14,
    baseTypes: 34,
    baseTime: 225,
    themeAccent: '#F97316',
    story: 'Hai nửa bàn đấu khép sát vào trục giữa dưới ánh hào quang của Ho-Oh.',
  },
  {
    level: 13,
    name: 'Thị Trấn Petalburg',
    subtitle: 'Làn Gió Hoenn',
    shift: 'down',
    baseRows: 10,
    baseCols: 12,
    baseTypes: 38,
    baseTime: 235,
    themeAccent: '#22C55E',
    story: 'Bước chân vào vùng Hoenn! Bàn cờ mở rộng và các ô rơi dồn xuống liên tục.',
  },
  {
    level: 14,
    name: 'Tháp Trời Sky Pillar',
    subtitle: 'Vùng Đất Rayquaza',
    shift: 'up',
    baseRows: 10,
    baseCols: 12,
    baseTypes: 42,
    baseTime: 240,
    themeAccent: '#10B981',
    story: 'Luồng khí quyển của Rayquaza cuốn mọi Pokémon bay ngược lên đỉnh tháp.',
  },
  {
    level: 15,
    name: 'Đảo Sắt Iron Island',
    subtitle: 'Thử Thách Lucario',
    shift: 'left',
    baseRows: 10,
    baseCols: 14,
    baseTypes: 46,
    baseTime: 255,
    themeAccent: '#3B82F6',
    story: 'Từ trường trên Đảo Sắt kéo toàn bộ các thẻ Pokémon trượt mạnh về bên trái.',
  },
  {
    level: 16,
    name: 'Đỉnh Spear Pillar',
    subtitle: 'Cổng Không Thời Gian',
    shift: 'right',
    baseRows: 10,
    baseCols: 14,
    baseTypes: 50,
    baseTime: 260,
    themeAccent: '#6366F1',
    story: 'Bàn đấu 140 ô rộng lớn bị bẻ cong về phía phải — đòi hỏi phối hợp nhịp nhàng!',
  },
  {
    level: 17,
    name: 'Thành Phố Castelia',
    subtitle: 'Nhịp Đập Unova',
    shift: 'wave',
    baseRows: 10,
    baseCols: 14,
    baseTypes: 54,
    baseTime: 270,
    themeAccent: '#06B6D4',
    story: 'Sóng hội tụ 4 chiều: bàn cờ liên tục co vào giữa rồi bung ra ngoài!',
  },
  {
    level: 18,
    name: 'Tháp Prism Lumiose',
    subtitle: 'Tia Chớp Kalos',
    shift: 'alternating',
    baseRows: 10,
    baseCols: 14,
    baseTypes: 60,
    baseTime: 275,
    themeAccent: '#EC4899',
    story: '60 loài Pokémon xuất hiện xen kẽ cùng trọng lực đảo 4 hướng liên hoàn.',
  },
  {
    level: 19,
    name: 'Đỉnh Núi Lanakila',
    subtitle: 'Liên Minh Alola',
    shift: 'divergeX',
    baseRows: 10,
    baseCols: 16,
    baseTypes: 66,
    baseTime: 290,
    themeAccent: '#38BDF8',
    story: 'Bàn cờ băng tuyết 160 ô khổng lồ! Các thẻ tách ra hai cánh trái phải liên tục.',
  },
  {
    level: 20,
    name: 'Đấu Trường Vô Địch',
    subtitle: 'Trận Chung Kết Thế Giới',
    shift: 'chaos',
    baseRows: 10,
    baseCols: 16,
    baseTypes: 74,
    baseTime: 310,
    themeAccent: '#EF4444',
    story: 'Ải cuối cùng! Tới 80 cặp Pokémon và gió bão xoay chuyển cả 8 hướng hỗn độn.',
  },
];

/**
 * Computes concrete level parameters for a given level number (1-20) and difficulty key.
 */
function getLevelConfig(levelNum, difficultyKey) {
  const lvl = LEVELS.find((l) => l.level === levelNum) || LEVELS[0];
  const diff = DIFFICULTIES[difficultyKey] || DIFFICULTIES.normal;

  let rows = lvl.baseRows + diff.gridBonusRows;
  let cols = lvl.baseCols + diff.gridBonusCols;

  // Keep easy slightly smaller on early levels so beginners aren't overwhelmed
  if (difficultyKey === 'easy') {
    rows = Math.max(6, lvl.baseRows - (lvl.level >= 8 ? 2 : 0));
    cols = Math.max(8, lvl.baseCols - 2);
  }

  // Ensure total tiles is always even
  if ((rows * cols) % 2 !== 0) {
    cols += 1;
  }

  const maxPairs = (rows * cols) / 2;
  const uniqueTypes = Math.max(
    8,
    Math.min(100, maxPairs, lvl.baseTypes + diff.typeOffset)
  );
  const totalTime = Math.round(lvl.baseTime * diff.timeMult);

  return {
    ...lvl,
    difficulty: diff,
    rows,
    cols,
    uniqueTypes,
    totalTime,
    shiftLabel: SHIFT_LABELS[lvl.shift] || lvl.shift,
  };
}

  App.DIFFICULTIES = DIFFICULTIES;
  App.SHIFT_LABELS = SHIFT_LABELS;
  App.LEVELS = LEVELS;
  App.getLevelConfig = getLevelConfig;
})(typeof window !== 'undefined' ? window : globalThis);
