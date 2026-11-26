// Takip çekirdeği: gri kareler üzerinde çok ölçekli normalize çapraz korelasyon (NCC).
// Kare: { data: Uint8Array (gri), w, h }
(function (root) {
  var GRID = 32; // şablon en fazla 32x32 örnekle karşılaştırılır (hız için)

  // Kutuyu gw x gh ızgaraya örnekler, ortalaması 0 / normu 1 olacak şekilde normalize eder.
  function grab(f, cx, cy, w, h, gw, gh, out) {
    var k = 0, sum = 0, W1 = f.w - 1, H1 = f.h - 1, d = f.data;
    for (var j = 0; j < gh; j++) {
      var y = cy - h / 2 + (j + 0.5) * h / gh - 0.5;
      y = y < 0 ? 0 : y > H1 ? H1 : y;
      var y0 = y | 0, y1 = y0 < H1 ? y0 + 1 : y0, fy = y - y0, r0 = y0 * f.w, r1 = y1 * f.w;
      for (var i = 0; i < gw; i++) {
        var x = cx - w / 2 + (i + 0.5) * w / gw - 0.5;
        x = x < 0 ? 0 : x > W1 ? W1 : x;
        var x0 = x | 0, x1 = x0 < W1 ? x0 + 1 : x0, fx = x - x0;
        // bilinear: alt-piksel konum ve küçük ölçek farkları skora yansısın
        var v = (d[r0 + x0] * (1 - fx) + d[r0 + x1] * fx) * (1 - fy) + (d[r1 + x0] * (1 - fx) + d[r1 + x1] * fx) * fy;
        out[k++] = v; sum += v;
      }
    }
    var mean = sum / k, ss = 0;
    for (k = 0; k < out.length; k++) { out[k] -= mean; ss += out[k] * out[k]; }
    var n = Math.sqrt(ss) || 1;
    for (k = 0; k < out.length; k++) out[k] /= n;
    return out;
  }

  // box: nesne kutusu {x,y,w,h}, margin: her karede aranacak en fazla kayma (px)
  function createTracker(f0, box, margin) {
    var gw = Math.max(4, Math.min(GRID, Math.round(box.w)));
    var gh = Math.max(4, Math.min(GRID, Math.round(box.h)));
    var cx = box.x + box.w / 2, cy = box.y + box.h / 2, s = 1;
    var tpl = grab(f0, cx, cy, box.w, box.h, gw, gh, new Float32Array(gw * gh));
    var orig = Float32Array.from(tpl), buf = new Float32Array(gw * gh);

    function score(f, x, y, sc) {
      grab(f, x, y, box.w * sc, box.h * sc, gw, gh, buf);
      var d = 0;
      for (var i = 0; i < buf.length; i++) d += buf[i] * tpl[i];
      return d;
    }

    return {
      update: function (f) {
        var R = Math.max(2, Math.round(margin * s));
        // 1) kaba: mevcut ölçekte seyrek ızgara, en iyi 3 adayı tut
        var step = Math.max(2, Math.round(R / 10)), top = [], dx, dy, v, i;
        for (dy = -R; dy <= R; dy += step)
          for (dx = -R; dx <= R; dx += step) {
            v = score(f, cx + dx, cy + dy, s);
            if (top.length < 3 || v > top[2].v) {
              top.push({ v: v, x: cx + dx, y: cy + dy, s: s });
              top.sort(function (p, q) { return q.v - p.v; });
              if (top.length > 3) top.pop();
            }
          }
        // 2) her aday için 3 ölçekte adımı yarılayarak tepe tırmanma (1px'e kadar)
        var best = { v: -2, x: cx, y: cy, s: s };
        for (var ti = 0; ti < top.length; ti++) {
          var scales = [s, s * 0.97, s * 1.03]; // önce mevcut ölçek: eşitlikte değişmesin
          for (var si = 0; si < 3; si++) {
            var sc = Math.min(5, Math.max(0.2, scales[si]));
            var b = { v: score(f, top[ti].x, top[ti].y, sc), x: top[ti].x, y: top[ti].y, s: sc };
            for (var st = step >> 1 || 1; st >= 1; st = st > 1 ? st >> 1 : 0) {
              for (var moved = true, guard = 0; moved && guard < 8; guard++) {
                moved = false;
                var bx = b.x, by = b.y;
                for (dy = -st; dy <= st; dy += st)
                  for (dx = -st; dx <= st; dx += st) {
                    if (!dx && !dy) continue;
                    v = score(f, bx + dx, by + dy, sc);
                    if (v > b.v) { b = { v: v, x: bx + dx, y: by + dy, s: sc }; moved = true; }
                  }
              }
            }
            if (b.v > best.v) best = b;
          }
        }
        cx = best.x; cy = best.y; s = best.s;
        // görünüm değişimine uyum: şablon = %50 ilk kare + %50 son eşleşme (ilk kareye bağlı kalır, ölçek kaymaz)
        if (best.v > 0.6) {
          score(f, cx, cy, s);
          var ss = 0;
          for (i = 0; i < tpl.length; i++) { tpl[i] = 0.5 * orig[i] + 0.5 * (0.8 * tpl[i] + 0.2 * buf[i]); ss += tpl[i] * tpl[i]; }
          ss = Math.sqrt(ss) || 1;
          for (i = 0; i < tpl.length; i++) tpl[i] /= ss;
        }
        return { cx: cx, cy: cy, s: s, score: best.v };
      }
    };
  }

  // merkezli hareketli ortalama, kenarlarda pencere daralır
  function smooth(a, r) {
    var out = [];
    for (var i = 0; i < a.length; i++) {
      var lo = Math.max(0, i - r), hi = Math.min(a.length - 1, i + r), sum = 0;
      for (var j = lo; j <= hi; j++) sum += a[j];
      out.push(sum / (hi - lo + 1));
    }
    return out;
  }

  // trk: [{cx,cy,s}] takip çözünürlüğünde. Keyframe'ler klibe eklenen Transform efekti içindir:
  // Transform klip alanında çalışır, ardından klibin Motion'ı uygulanır; ikisi birlikte nesneyi sekans ortasına getirir.
  // o: k (medya px / takip px), clipW/H (medya px), seqW/H, mx/my (Motion Position, normalize),
  //    ax/ay (Motion Anchor, normalize), sm (Motion Scale %), t0 (kaynak sn), fps, radius,
  //    fixScale (sadece Position yazılacaksa Transform ölçeği %100 kalır)
  // Dönen: [[zaman, posX, posY, scale%]] — Transform Position normalize (0-1), Scale yüzde.
  function buildKeys(trk, o) {
    var xs = smooth(trk.map(function (p) { return p.cx; }), o.radius);
    var ys = smooth(trk.map(function (p) { return p.cy; }), o.radius);
    var ss = smooth(trk.map(function (p) { return p.s; }), o.radius);
    var sM = o.sm / 100;
    // Motion'ın sekans ortasına taşıdığı klip noktası: nesne Transform'dan sonra buraya gelmeli
    var qx = o.ax * o.clipW + (0.5 - o.mx) * o.seqW / sM;
    var qy = o.ay * o.clipH + (0.5 - o.my) * o.seqH / sM;
    var keys = [];
    for (var i = 0; i < trk.length; i++) {
      var sT = o.fixScale ? 1 : 1 / ss[i]; // Transform anchor'ı varsayılan: klip ortası
      keys.push([
        o.t0 + i / o.fps,
        (qx - sT * (xs[i] * o.k - o.clipW / 2)) / o.clipW,
        (qy - sT * (ys[i] * o.k - o.clipH / 2)) / o.clipH,
        100 * sT
      ]);
    }
    return keys;
  }

  var api = { createTracker: createTracker, smooth: smooth, buildKeys: buildKeys };
  // CEP mixed-context'te panelde de `module` tanımlı; o yüzden ikisine birden bağla
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.Pes = api;
})(this);
