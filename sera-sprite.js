(function () {
  'use strict';

  // Original 64 × 64 pixel illustration. All geometry is rasterized to whole pixels.
  const DEFAULT_PALETTE = {
    outline: '#8c7470',
    white: '#fffdf3',
    light: '#f4eee2',
    shade: '#e2d7ce',
    lavender: '#cdbfc4',
    pink: '#dc8b98',
    pinkLight: '#f4b5bb',
    pinkDark: '#b9687d',
    beak: '#e5b56b',
    beakShade: '#c38f52',
    eye: '#463d3b',
    blush: '#edbcb8',
    green: '#b5c59c',
    gold: '#d7bd89',
    goldLight: '#e9d5ac',
    goldShade: '#b69b72',
    featherDark: '#817668'
  };

  function draw(ctx, options) {
    if (!ctx) return;
    const opts = options || {};
    const state = opts.state || 'idle';
    const frame = Number.isFinite(opts.frame) ? opts.frame : 0;
    const unit = Math.max(1, Math.round(opts.scale == null ? 4 : opts.scale));
    const x = Math.round(opts.x || 0);
    const y = Math.round(opts.y || 0);
    const facing = opts.facing < 0 ? -1 : 1;
    const p = Object.assign({}, DEFAULT_PALETTE, opts.palette || {});
    const phase = Math.floor(frame / 7);
    const rest = state === 'loaf' || state === 'sleep';
    const stepping = state === 'walk';
    const stretch = state === 'stretch';
    const eat = state === 'feed';
    const bob = stepping ? phase % 2 : (state === 'pet' && phase % 2 ? 1 : 0);
    const sleepy = state === 'sleep';
    const blink = state === 'blink' || sleepy || state === 'pet' || (state === 'idle' && Math.floor(frame) % 180 > 172);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x + (facing < 0 ? 64 * unit : 0), y);
    ctx.scale(unit * facing, unit);

    function rect(a, b, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h));
    }

    // Scanline rasterization deliberately avoids smooth vector edges.
    function poly(points, color, dx, dy) {
      const ox = dx || 0;
      const oy = dy || 0;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const point of points) {
        minY = Math.min(minY, point[1]);
        maxY = Math.max(maxY, point[1]);
      }
      ctx.fillStyle = color;
      for (let row = Math.floor(minY); row < Math.ceil(maxY); row++) {
        const scan = row + 0.5;
        const crossings = [];
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const a = points[j];
          const b = points[i];
          if ((a[1] <= scan && b[1] > scan) || (b[1] <= scan && a[1] > scan)) {
            crossings.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
          }
        }
        crossings.sort(function (a, b) { return a - b; });
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          const left = Math.round(crossings[i]);
          const right = Math.round(crossings[i + 1]);
          if (right > left) ctx.fillRect(left + ox, row + oy, right - left, 1);
        }
      }
    }

    function sparkle(sx, sy, color) {
      rect(sx, sy - 2, 1, 5, color);
      rect(sx - 2, sy, 5, 1, color);
    }

    // Feet are behind the plumage. Resting hens tuck both away.
    if (!rest && !stretch) {
      const stride = stepping ? (phase % 4 < 2 ? 3 : -2) : 0;
      poly([[29, 49], [32, 49], [32, 54], [36 + stride, 55], [36 + stride, 57], [31, 56], [26, 57], [25, 55], [29, 54]], p.beakShade);
      rect(30, 51, 1, 4, p.beak);
      poly([[42, 49], [45, 49], [45, 54], [49 - stride, 55], [50 - stride, 57], [44, 56], [39, 57], [38, 55], [42, 54]], p.beakShade);
      rect(43, 51, 1, 4, p.beak);
    }

    const tailY = (rest ? 7 : 0) + bob;
    // A tall, slightly backward-sloping Serama tail, with individual feather tips.
    poly([[20, 42], [12, 37], [9, 30], [6, 22], [6, 15], [8, 13], [11, 15], [14, 21], [14, 15], [16, 13], [19, 16], [21, 24], [23, 19], [26, 20], [27, 29], [26, 38], [31, 43]], p.outline, 0, tailY);
    poly([[20, 40], [14, 35], [11, 29], [8, 20], [8, 15], [10, 16], [14, 27], [16, 29], [16, 16], [18, 17], [20, 29], [23, 31], [24, 22], [25, 22], [25, 33], [23, 39], [28, 42]], p.goldLight, 0, tailY);
    poly([[11, 29], [14, 32], [17, 35], [17, 28], [19, 32], [20, 37], [24, 36], [23, 40], [28, 43], [19, 41], [15, 37]], p.shade, 0, tailY);
    poly([[8, 18], [10, 20], [13, 28], [13, 31], [11, 27]], p.featherDark, 0, tailY);
    poly([[17, 18], [18, 20], [20, 30], [19, 33], [18, 28]], p.featherDark, 0, tailY);
    rect(10, 21 + tailY, 1, 5, p.gold);
    rect(18, 21 + tailY, 1, 5, p.gold);
    rect(23, 28 + tailY, 1, 4, p.goldShade);

    const bodyY = (rest ? 3 : 0) + bob;
    const body = [[24, 32], [32, 31], [39, 33], [45, 35], [51, 36], [55, 41], [55, 47], [52, 51], [47, 54], [27, 54], [19, 52], [15, 48], [14, 42], [17, 36]];
    const bodyFill = [[24, 34], [32, 33], [38, 35], [45, 37], [50, 38], [53, 42], [53, 47], [50, 50], [45, 52], [28, 52], [20, 50], [17, 47], [16, 42], [19, 37]];
    poly(body, p.outline, 0, bodyY);
    poly(bodyFill, p.white, 0, bodyY);
    poly([[17, 42], [20, 46], [27, 49], [41, 50], [50, 48], [53, 44], [53, 48], [49, 51], [45, 52], [27, 52], [20, 50], [17, 47]], p.light, 0, bodyY);
    poly([[19, 48], [25, 50], [35, 51], [47, 51], [44, 53], [28, 53], [21, 51]], p.shade, 0, bodyY);
    rect(19, 49 + bodyY, 2, 2, p.shade);
    rect(23, 51 + bodyY, 2, 1, p.lavender);

    // Small rounded wing with layered, clean feather clusters.
    poly([[29, 35], [35, 35], [41, 38], [44, 42], [43, 45], [40, 47], [36, 47], [32, 46], [28, 45], [25, 42], [25, 39]], p.goldShade, 0, bodyY);
    poly([[29, 36], [35, 36], [40, 39], [42, 42], [40, 45], [35, 45], [30, 43], [27, 41], [27, 38]], p.gold, 0, bodyY);
    poly([[28, 37], [34, 37], [39, 39], [37, 40], [32, 39], [28, 39]], p.goldLight, 0, bodyY);
    rect(28, 40 + bodyY, 4, 1, p.goldShade);
    rect(30, 42 + bodyY, 5, 1, p.featherDark);
    rect(34, 44 + bodyY, 5, 1, p.goldShade);
    rect(37, 43 + bodyY, 3, 1, p.goldLight);
    rect(30, 43 + bodyY, 2, 1, p.white);

    // A tiny proud head on the hen's upright chest.
    const headY = (rest ? 6 : eat ? 8 + (phase % 2) * 2 : stretch ? 2 : 0) + bob;
    const headX = eat ? 3 : stretch ? -1 : 0;
    poly([[38, 24], [41, 21], [49, 21], [54, 24], [56, 29], [54, 34], [51, 37], [53, 43], [50, 48], [44, 49], [39, 46], [37, 40], [37, 32]], p.outline, headX, headY);
    poly([[39, 26], [42, 23], [49, 23], [53, 26], [54, 30], [52, 34], [49, 36], [51, 42], [49, 46], [44, 47], [41, 44], [39, 39]], p.white, headX, headY);
    poly([[39, 32], [41, 35], [41, 40], [44, 45], [49, 45], [48, 47], [44, 47], [41, 44], [39, 39]], p.light, headX, headY);
    poly([[40, 26], [43, 23], [49, 23], [52, 25], [48, 26], [44, 28], [42, 33], [40, 34]], p.goldLight, headX, headY);
    poly([[39, 30], [41, 29], [43, 32], [43, 35], [47, 38], [49, 42], [46, 41], [43, 39], [42, 42], [40, 39]], p.gold, headX, headY);
    rect(41 + headX, 32 + headY, 1, 4, p.goldShade);
    rect(43 + headX, 36 + headY, 1, 3, p.goldShade);
    rect(45 + headX, 39 + headY, 1, 2, p.goldShade);
    rect(43 + headX, 38 + headY, 1, 3, p.shade);
    rect(45 + headX, 41 + headY, 2, 1, p.light);

    // Comb: low and softly pink, distinct from a rooster's large red crest.
    poly([[41, 23], [41, 19], [43, 17], [45, 19], [46, 16], [48, 16], [50, 19], [52, 18], [54, 21], [52, 24], [46, 23]], p.pinkDark, headX, headY);
    poly([[42, 22], [42, 19], [43, 19], [45, 21], [47, 18], [48, 18], [49, 21], [52, 20], [52, 22], [48, 22]], p.pink, headX, headY);
    rect(46 + headX, 19 + headY, 2, 1, p.pinkLight);

    // Beak and a little wattle.
    poly([[54, 28], [57, 28], [61, 31], [57, 33], [54, 32]], p.beakShade, headX, headY);
    poly([[55, 29], [58, 29], [59, 31], [55, 31]], p.beak, headX, headY);
    poly([[51, 33], [54, 33], [54, 36], [52, 38], [50, 36]], p.pinkDark, headX, headY);
    rect(51 + headX, 33 + headY, 2, 3, p.pink);
    rect(51 + headX, 33 + headY, 1, 1, p.pinkLight);

    if (blink) {
      rect(47 + headX, 29 + headY, 5, 1, p.eye);
      rect(48 + headX, 30 + headY, 3, 1, p.eye);
    } else {
      rect(48 + headX, 26 + headY, 3, 5, p.eye);
      rect(47 + headX, 27 + headY, 5, 3, p.eye);
      rect(48 + headX, 26 + headY, 1, 2, p.white);
      rect(50 + headX, 30 + headY, 1, 1, p.pinkDark);
    }
    rect(47 + headX, 33 + headY, 3, 1, p.blush);

    if (stretch) {
      // The photograph's signature absurd little foot, stretched out from a loaf.
      poly([[40, 49], [43, 49], [47, 53], [54, 53], [59, 52], [60, 53], [57, 55], [62, 56], [62, 58], [56, 57], [57, 60], [55, 60], [52, 56], [45, 56]], p.beakShade);
      rect(47, 54, 8, 1, p.beak);
      rect(56, 56, 4, 1, p.beak);
      rect(28, 54, 7, 2, p.beak);
    }

    if (state === 'pet') {
      sparkle(32, 18 + (phase % 2), p.pink);
      sparkle(57, 13 - (phase % 2), p.beak);
      rect(29, 24, 1, 2, p.pinkLight);
    }

    if (state === 'fart') {
      const drift = phase % 4;
      const alpha = ctx.globalAlpha;
      ctx.globalAlpha = alpha * (0.65 - drift * 0.1);
      poly([[4 + drift, 40 - drift], [9 + drift, 39 - drift], [12 + drift, 42 - drift], [11 + drift, 46 - drift], [7 + drift, 47 - drift], [3 + drift, 45 - drift]], p.green);
      rect(2, 37 - drift, 3, 3, p.green);
      ctx.globalAlpha = alpha;
    }

    if (eat) {
      rect(56, 53, 2, 2, p.beak);
      rect(60, 50, 2, 2, p.beakShade);
      rect(58, 56, 1, 1, p.beakShade);
    }

    if (sleepy) {
      // A hand-pixelled Z floats above a tucked-in head.
      const zy = 13 - (phase % 3);
      rect(52, zy, 5, 1, p.lavender);
      rect(55, zy + 1, 1, 1, p.lavender);
      rect(54, zy + 2, 1, 1, p.lavender);
      rect(53, zy + 3, 1, 1, p.lavender);
      rect(52, zy + 4, 5, 1, p.lavender);
    }

    ctx.restore();
  }

  window.SeraSprite = { draw: draw, width: 64, height: 64, palette: DEFAULT_PALETTE };
}());
