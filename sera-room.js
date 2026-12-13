(function () {
  'use strict';

  function draw(ctx, options) {
    if (!ctx) return;
    const opts = options || {};
    const night = Boolean(opts.night);
    const frame = Number.isFinite(opts.frame) ? opts.frame : 0;
    const p = night ? {
      wall: '#e1d6cb', wallpaper: '#d2c2b8', flower: '#f3e5cd', flowerCenter: '#b8a485',
      floor: '#bfa088', floorLight: '#c7ac96', floorLine: '#a98a76', floorDark: '#ad8e77',
      trim: '#e8d6be', outline: '#947969', wood: '#b3957e', woodLight: '#c5ab8f', woodDark: '#927563',
      cream: '#f3e4cb', white: '#fff2d7', shadow: '#cbb9a1', pink: '#b9858c', pinkLight: '#c99a9d',
      pinkDark: '#997077', sage: '#9ba28b', sageLight: '#bdc1a0', sageDark: '#79836e',
      sky: '#7e8898', skyLight: '#a4a2a4', distant: '#889890', near: '#697e77', yellow: '#e7be7e'
    } : {
      wall: '#faeadd', wallpaper: '#eed8c9', flower: '#fff9ed', flowerCenter: '#d8bc8c',
      floor: '#e2c19f', floorLight: '#e9caac', floorLine: '#cfa889', floorDark: '#d7b392',
      trim: '#f6dfc1', outline: '#ad8b74', wood: '#c7a17e', woodLight: '#dfbd95', woodDark: '#b18a6e',
      cream: '#fff3d9', white: '#fffbec', shadow: '#e4d1b8', pink: '#dca4a7', pinkLight: '#edbec0',
      pinkDark: '#bf888f', sage: '#abb695', sageLight: '#c9d1ad', sageDark: '#869779',
      sky: '#c8dddc', skyLight: '#e4e9d8', distant: '#b8c5a6', near: '#91ab8d', yellow: '#f1d395'
    };
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function framed(x, y, w, h, color, border) {
      rect(x, y, w, h, border || p.outline);
      rect(x + 1, y + 1, w - 2, h - 2, color);
    }
    function rounded(x, y, w, h, color, step) {
      const s = step == null ? 3 : step;
      rect(x + s, y, w - 2 * s, h, color);
      rect(x, y + s, w, h - 2 * s, color);
    }
    function daisy(x, y) {
      rect(x + 2, y, 2, 6, p.flower);
      rect(x, y + 2, 6, 2, p.flower);
      rect(x + 2, y + 2, 2, 2, p.flowerCenter);
    }
    function cloud(x, y, color) {
      rect(x, y + 5, 35, 5, color);
      rect(x + 5, y + 2, 22, 8, color);
      rect(x + 12, y, 10, 7, color);
    }
    function plant(x, y, scale) {
      const s = scale || 1;
      rect(x + 9 * s, y - 18 * s, 2 * s, 20 * s, p.sageDark);
      rect(x + 3 * s, y - 15 * s, 7 * s, 4 * s, p.sage);
      rect(x, y - 18 * s, 6 * s, 4 * s, p.sageLight);
      rect(x + 11 * s, y - 21 * s, 7 * s, 4 * s, p.sage);
      rect(x + 14 * s, y - 24 * s, 7 * s, 4 * s, p.sageLight);
      rect(x + 8 * s, y - 29 * s, 4 * s, 10 * s, p.sage);
      rect(x + 2 * s, y, 16 * s, 3 * s, p.pinkDark);
      rect(x + 3 * s, y + 3 * s, 14 * s, 10 * s, p.pink);
      rect(x + 5 * s, y + 13 * s, 10 * s, 2 * s, p.pinkDark);
      rect(x + 5 * s, y + 4 * s, 2 * s, 7 * s, p.pinkLight);
    }

    // Warm paper wall with quiet repeating flowers and a narrow ceiling rail.
    rect(0, 0, 480, 292, p.wall);
    for (let x = 15; x < 480; x += 32) rect(x, 7, 1, 198, p.wallpaper);
    for (let y = 23; y < 197; y += 35) {
      for (let x = 13 + (Math.floor(y / 35) % 2) * 16; x < 480; x += 48) daisy(x, y);
    }
    rect(0, 0, 480, 5, p.trim);
    rect(0, 5, 480, 1, p.shadow);

    // The outdoor view is clipped to the window opening.
    framed(33, 27, 153, 124, p.cream, p.outline);
    rect(37, 31, 145, 115, p.white);
    rect(43, 37, 133, 102, p.sky);
    ctx.save();
    ctx.beginPath();
    ctx.rect(43, 37, 133, 102);
    ctx.clip();
    rect(43, 93, 133, 46, p.skyLight);
    if (night) {
      rounded(148, 47, 12, 12, p.cream, 3);
      rect(145, 45, 11, 11, p.sky);
      rect(60, 48, 1, 2, p.cream);
      rect(80, 67, 2, 1, p.cream);
      rect(119, 49, 1, 1, p.cream);
    } else {
      rounded(144, 47, 18, 18, p.yellow, 4);
      const drift = Math.floor(frame / 22) % 180;
      cloud(42 + drift, 63, p.white);
      cloud(42 + drift - 180, 63, p.white);
      cloud(100 + drift, 47, p.cream);
      cloud(100 + drift - 180, 47, p.cream);
    }
    rect(43, 118, 133, 23, p.distant);
    rect(44, 113, 36, 18, p.distant);
    rect(52, 108, 23, 15, p.distant);
    rect(117, 115, 59, 23, p.distant);
    rect(128, 109, 33, 15, p.distant);
    rect(43, 128, 133, 15, p.near);
    rect(43, 123, 24, 14, p.near);
    rect(151, 120, 25, 17, p.near);
    // A tiny distant house, hidden partly behind the lower window rail.
    rect(89, 118, 24, 22, p.cream);
    rect(84, 115, 34, 4, p.pinkDark);
    rect(88, 111, 26, 4, p.pinkDark);
    rect(93, 107, 16, 4, p.pink);
    rect(99, 104, 4, 3, p.pink);
    framed(97, 122, 7, 9, night ? p.yellow : p.sky, p.wood);
    ctx.restore();
    rect(107, 37, 5, 102, p.white);
    rect(43, 91, 133, 5, p.white);
    rect(43, 139, 133, 3, p.shadow);
    rect(29, 148, 161, 6, p.woodLight);
    rect(29, 154, 161, 2, p.wood);

    // Folded gingham curtains, open enough to let the scenery breathe.
    rect(22, 20, 176, 3, p.woodDark);
    rounded(17, 19, 7, 5, p.wood, 1);
    rounded(197, 19, 7, 5, p.wood, 1);
    rect(25, 25, 29, 82, p.pinkDark);
    rect(27, 25, 25, 81, p.pinkLight);
    rect(31, 25, 4, 79, p.pink);
    rect(41, 25, 5, 79, p.pink);
    rect(26, 40, 27, 4, p.pink);
    rect(26, 61, 27, 4, p.pink);
    rect(26, 83, 27, 4, p.pink);
    rect(29, 106, 22, 5, p.cream);
    rect(24, 111, 27, 42, p.pink);
    rect(29, 111, 4, 42, p.pinkLight);
    rect(40, 111, 4, 40, p.pinkLight);
    rect(26, 153, 23, 2, p.pinkDark);

    rect(166, 25, 29, 82, p.pinkDark);
    rect(168, 25, 25, 81, p.pinkLight);
    rect(172, 25, 4, 79, p.pink);
    rect(182, 25, 5, 79, p.pink);
    rect(167, 40, 27, 4, p.pink);
    rect(167, 61, 27, 4, p.pink);
    rect(167, 83, 27, 4, p.pink);
    rect(168, 106, 22, 5, p.cream);
    rect(168, 111, 28, 42, p.pink);
    rect(174, 111, 4, 42, p.pinkLight);
    rect(184, 111, 5, 40, p.pinkLight);
    rect(170, 153, 24, 2, p.pinkDark);

    // A modest framed loaf portrait above the cushion corner.
    framed(222, 44, 56, 69, p.woodLight, p.woodDark);
    framed(226, 48, 48, 61, p.white, p.cream);
    rect(231, 53, 38, 40, p.wall);
    rounded(238, 69, 26, 18, p.wood, 4);
    rounded(240, 70, 22, 14, p.cream, 3);
    rect(242, 66, 7, 9, p.cream);
    rect(253, 66, 7, 9, p.cream);
    rect(247, 77, 2, 2, p.woodDark);
    rect(256, 77, 2, 2, p.woodDark);
    rect(252, 80, 2, 1, p.pinkDark);
    rect(239, 99, 23, 1, p.pink);
    rect(244, 102, 13, 1, p.shadow);
    rect(247, 36, 5, 4, p.outline);
    rect(243, 40, 13, 1, p.wood);

    // Shelf: carefully stacked books, jars and one small potted plant.
    rect(319, 52, 4, 102, p.wood);
    rect(437, 52, 4, 102, p.wood);
    rect(308, 57, 145, 7, p.woodLight);
    rect(308, 64, 145, 2, p.woodDark);
    rect(308, 111, 145, 7, p.woodLight);
    rect(308, 118, 145, 2, p.woodDark);
    rect(317, 150, 129, 6, p.woodLight);
    rect(317, 156, 129, 2, p.woodDark);
    // Little loaf-shaped tin on the upper shelf.
    rounded(321, 39, 30, 18, p.cream, 3);
    rect(324, 36, 24, 4, p.wood);
    rect(329, 44, 14, 8, p.pinkLight);
    rect(332, 46, 8, 1, p.pinkDark);
    rect(334, 49, 4, 1, p.pinkDark);
    plant(382, 42, 1);
    framed(418, 31, 19, 26, p.cream, p.shadow);
    rect(421, 28, 13, 4, p.wood);
    rect(422, 42, 11, 9, p.sageLight);
    // Upright books.
    framed(323, 79, 12, 32, p.pink, p.pinkDark);
    rect(326, 83, 5, 1, p.cream);
    rect(326, 104, 5, 2, p.cream);
    framed(336, 75, 10, 36, p.sage, p.sageDark);
    rect(339, 80, 4, 2, p.cream);
    framed(347, 83, 13, 28, p.cream, p.wood);
    rect(351, 87, 5, 1, p.wood);
    rect(361, 90, 11, 21, p.wood);
    rect(363, 89, 7, 20, p.yellow);
    rect(361, 88, 7, 4, p.yellow);
    // Folded towels and a teacup.
    rounded(389, 102, 31, 8, p.pink, 1);
    rect(391, 100, 26, 4, p.pinkLight);
    rect(392, 106, 24, 1, p.pinkDark);
    rounded(391, 94, 26, 7, p.cream, 1);
    rect(394, 97, 20, 1, p.shadow);
    framed(425, 99, 13, 11, p.cream, p.wood);
    rect(438, 101, 4, 6, p.wood);
    rect(438, 102, 2, 3, p.wall);
    // Lower shelf: neat baskets and a miniature vase.
    framed(327, 132, 33, 18, p.woodLight, p.wood);
    rect(329, 137, 29, 1, p.wood);
    rect(329, 143, 29, 1, p.wood);
    rect(335, 133, 1, 16, p.wood);
    rect(344, 133, 1, 16, p.wood);
    rect(353, 133, 1, 16, p.wood);
    framed(369, 133, 25, 17, p.pinkLight, p.pinkDark);
    rect(377, 136, 9, 3, p.cream);
    rounded(411, 135, 17, 15, p.sage, 3);
    rect(415, 130, 8, 6, p.sage);
    rect(418, 122, 1, 9, p.sageDark);
    daisy(416, 119);

    // Baseboard and alternating long wood planks, unobtrusive under the pet.
    rect(0, 203, 480, 8, p.trim);
    rect(0, 203, 480, 1, p.shadow);
    rect(0, 211, 480, 81, p.floor);
    rect(0, 212, 480, 2, p.floorDark);
    for (let y = 215, row = 0; y < 292; y += 19, row++) {
      if (row % 2 === 0) rect(0, y, 480, 18, p.floorLight);
      rect(0, y + 18, 480, 1, p.floorLine);
      const start = row % 2 ? 30 : 114;
      for (let x = start; x < 480; x += 161) rect(x, y, 1, 18, p.floorLine);
    }
    rect(19, 241, 26, 1, p.floor);
    rect(322, 222, 36, 1, p.floor);
    rect(411, 283, 31, 1, p.floorLine);
    rect(63, 281, 32, 1, p.floorLine);

    // Low sofa, upholstered in strawberry gingham, with a cream quilt.
    rect(34, 228, 131, 4, p.floorDark);
    rect(37, 221, 7, 13, p.woodDark);
    rect(154, 221, 7, 13, p.woodDark);
    rounded(31, 165, 140, 57, p.pinkDark, 4);
    rounded(34, 167, 134, 51, p.pink, 3);
    for (let x = 43; x < 168; x += 18) rect(x, 169, 5, 31, p.pinkLight);
    for (let y = 177; y < 198; y += 15) rect(36, y, 129, 4, p.pinkLight);
    rect(36, 197, 129, 3, p.pinkDark);
    rounded(37, 199, 127, 18, p.pinkLight, 2);
    rect(99, 201, 1, 13, p.pink);
    rect(39, 214, 122, 2, p.pink);
    rounded(26, 189, 16, 33, p.pinkDark, 3);
    rounded(27, 189, 13, 29, p.pinkLight, 3);
    rounded(159, 189, 16, 33, p.pinkDark, 3);
    rounded(161, 189, 13, 29, p.pinkLight, 3);
    rounded(47, 178, 32, 28, p.cream, 3);
    rect(52, 183, 22, 1, p.shadow);
    rect(52, 201, 22, 1, p.shadow);
    rect(51, 184, 1, 16, p.shadow);
    rect(74, 184, 1, 16, p.shadow);
    // A folded blanket cascades over one seat.
    rect(113, 190, 36, 31, p.sage);
    rect(114, 189, 33, 5, p.sageLight);
    rect(118, 190, 2, 29, p.sageLight);
    rect(128, 190, 2, 29, p.sageLight);
    rect(138, 190, 2, 29, p.sageLight);
    rect(113, 204, 35, 2, p.sageLight);
    for (let x = 115; x < 148; x += 5) rect(x, 221, 2, 3, p.sage);

    // Reading table with a little shade lamp; its night state is warm, not neon.
    rect(188, 207, 5, 24, p.woodDark);
    rect(221, 207, 5, 24, p.woodDark);
    framed(182, 192, 49, 17, p.woodLight, p.woodDark);
    rect(186, 196, 40, 1, p.cream);
    rect(204, 201, 6, 2, p.woodDark);
    rect(182, 189, 49, 4, p.wood);
    rect(196, 186, 22, 3, p.woodDark);
    rect(204, 166, 4, 20, p.wood);
    const lampColor = night ? '#ffe4a7' : p.cream;
    rect(193, 151, 27, 5, p.wood);
    rect(190, 156, 33, 6, lampColor);
    rect(187, 162, 39, 7, lampColor);
    rect(187, 168, 39, 2, p.wood);
    rect(194, 153, 25, 3, lampColor);
    rect(194, 159, 2, 7, night ? '#f8d493' : p.shadow);
    rect(214, 159, 2, 7, night ? '#f8d493' : p.shadow);
    if (night) {
      rect(198, 173, 17, 1, '#d8b98c');
      rect(195, 179, 23, 1, '#dac298');
    }

    // Large, calm rug leaves a clear centre for Sera and her interactions.
    rounded(158, 245, 198, 35, p.floorDark, 9);
    rounded(156, 240, 198, 35, p.sageDark, 9);
    rounded(157, 239, 196, 34, p.sageLight, 9);
    rounded(163, 244, 184, 24, p.sage, 6);
    rounded(168, 247, 174, 18, p.sageLight, 4);
    for (let x = 169; x < 345; x += 10) {
      rect(x, 238, 2, 2, p.sage);
      rect(x, 272, 2, 3, p.sage);
    }

    // A food station on its own small woven mat, far from the main sprite.
    rounded(365, 248, 98, 22, p.woodLight, 4);
    rect(368, 252, 92, 1, p.cream);
    rect(368, 262, 92, 1, p.cream);
    for (let x = 371; x < 459; x += 8) rect(x, 249, 1, 17, p.cream);
    rounded(377, 244, 29, 13, p.pinkDark, 3);
    rounded(379, 242, 25, 6, p.pinkLight, 2);
    rect(383, 243, 16, 3, p.woodDark);
    rect(384, 243, 3, 2, p.yellow);
    rect(390, 244, 3, 1, p.yellow);
    rect(396, 243, 2, 2, p.yellow);
    rounded(418, 244, 28, 13, p.sageDark, 3);
    rounded(420, 242, 24, 6, p.sageLight, 2);
    rect(424, 243, 16, 3, p.sky);
    rect(426, 243, 5, 1, p.white);
    // Sealed food jar beside the station; label uses pictorial grains only.
    framed(436, 208, 25, 30, p.cream, p.wood);
    rect(435, 204, 27, 5, p.woodDark);
    rect(438, 204, 22, 2, p.woodLight);
    rect(441, 218, 15, 12, p.pinkLight);
    rect(447, 220, 2, 8, p.woodDark);
    rect(444, 221, 3, 2, p.woodDark);
    rect(449, 224, 3, 2, p.woodDark);
    rect(439, 211, 2, 6, p.white);

    // A tiny potted floor plant balances the left edge without cluttering the rug.
    plant(7, 216, 1);
    ctx.restore();
  }

  window.SeraRoom = { width: 480, height: 292, draw: draw };
}());
