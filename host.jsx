// Premiere tarafı. Panel evalScript ile çağırır; dönüş: JSON metni ya da "ERR:mesaj"

function pes_q(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }

function pes_clip(nodeId) {
  var seq = app.project.activeSequence;
  if (!seq) return null;
  var sel = seq.getSelection();
  for (var i = 0; i < sel.length; i++) {
    if (sel[i].mediaType === 'Video' && (!nodeId || sel[i].nodeId === nodeId)) return sel[i];
  }
  return null;
}

function pes_motion(clip) {
  for (var i = 0; i < clip.components.numItems; i++) {
    var c = clip.components[i];
    if (c.matchName === 'AE.ADBE Motion') return c;
  }
  return null;
}

// Seçili klip + oynatma kafası bilgisi
function pes_info() {
  var seq = app.project.activeSequence;
  if (!seq) return 'ERR:Aktif sekans yok.';
  var clip = pes_clip();
  if (!clip) return 'ERR:Timeline\'da bir video klibi seçin.';
  var m = pes_motion(clip);
  if (!m) return 'ERR:Klipte Motion efekti bulunamadı.';
  var ph = seq.getPlayerPosition().seconds;
  if (ph < clip.start.seconds || ph >= clip.end.seconds) return 'ERR:Oynatma kafasını seçili klibin üzerine getirin.';
  var anchor = m.properties[5].getValue(), mpos = m.properties[0].getValue();
  return '{' +
    '"nodeId":' + pes_q(clip.nodeId) +
    ',"path":' + pes_q(clip.projectItem.getMediaPath()) +
    ',"src":' + (clip.inPoint.seconds + (ph - clip.start.seconds)) +   // oynatma kafasındaki kaynak zamanı
    ',"dur":' + (clip.end.seconds - ph) +                                // klip sonuna kadar kalan süre
    ',"seqW":' + seq.frameSizeHorizontal + ',"seqH":' + seq.frameSizeVertical +
    ',"scale":' + m.properties[1].getValue() +
    ',"ax":' + anchor[0] + ',"ay":' + anchor[1] +
    ',"mx":' + mpos[0] + ',"my":' + mpos[1] +
    // Motion'da keyframe varsa Transform ortalaması tek bir Motion değerine göre hesaplanır, kayabilir
    ',"motionKeyed":' + (m.properties[0].isTimeVarying() || m.properties[1].isTimeVarying()) +
    '}';
}

// Klibin QE karşılığı (efekt eklemek için QE gerekiyor). QE listesinde boşluklar da "Empty" öğe olduğundan
// indeksle değil, aynı izde başlangıç zamanıyla eşleştirilir.
function pes_qeItem(clip) {
  var seq = app.project.activeSequence;
  app.enableQE();
  var qs = qe.project.getActiveSequence();
  for (var t = 0; t < seq.videoTracks.numTracks; t++) {
    var tr = seq.videoTracks[t], found = false;
    for (var i = 0; i < tr.clips.numItems; i++) if (tr.clips[i].nodeId === clip.nodeId) found = true;
    if (!found) continue;
    var qt = qs.getVideoTrackAt(t);
    for (var n = 0; n < qt.numItems; n++) {
      var it = qt.getItemAt(n);
      if (it.type === 'Clip' && String(it.start.ticks) === String(clip.start.ticks)) return it;
    }
  }
  return null;
}

// setInterpolationTypeAtKey kodu. Premiere 27'de ölçüldü (anahtarlar arası ara değerlerle):
// 0 doğrusal, 1 ease out, 2 ease in, 3 ease in/out, 4/7/8 hold, 5/6 doğrusal ile aynı.
// Position (2B) parametrelerde 0-3 aynı sonucu veriyor: betikle ease yalnızca Scale'de etkili.
var PES_EASE = 3;

// keys: [[kaynakZamanı, posX, posY, scale%], ...]  Position normalize (0-1), Scale yüzde.
// ease: true ise tüm keyframe'lere ease in/out (Bezier) verilir.
// Klibe yeni bir Transform efekti ekler, keyframe'leri onun üzerine yazar; Motion'a dokunmaz.
function pes_apply(nodeId, keys, doPos, doScale, ease) {
  var clip = pes_clip(nodeId);
  if (!clip) return 'ERR:Takip edilen klip artık seçili değil.';
  var qi = pes_qeItem(clip), fx = qe.project.getVideoEffectByName('Transform');
  if (!qi) return 'ERR:Klip QE tarafında bulunamadı.';
  if (!fx) return 'ERR:Transform efekti bulunamadı.';
  var before = clip.components.numItems;
  qi.addVideoEffect(fx);
  clip = pes_clip(nodeId);
  var tf = clip.components[clip.components.numItems - 1];
  if (clip.components.numItems !== before + 1 || tf.matchName !== 'AE.ADBE Geometry') return 'ERR:Transform efekti eklenemedi.';
  tf.properties[2].setValue(true, true); // Uniform Scale: betikle eklenince kapalı geliyor
  var props = [];
  if (doPos) props.push([tf.properties[1], function (k) { return [k[1], k[2]]; }, false]);   // Position
  if (doScale) props.push([tf.properties[3], function (k) { return k[3]; }, ease]);         // Scale (Uniform Scale açıkken)
  for (var p = 0; p < props.length; p++) {
    var prop = props[p][0], val = props[p][1], ez = props[p][2];
    prop.setTimeVarying(true);
    for (var i = 0; i < keys.length; i++) {
      prop.addKey(keys[i][0]);
      prop.setValueAtKey(keys[i][0], val(keys[i]), !ez && i === keys.length - 1);
    }
    if (ez) for (i = 0; i < keys.length; i++) prop.setInterpolationTypeAtKey(keys[i][0], PES_EASE, i === keys.length - 1);
  }
  return 'OK:' + keys.length;
}

// Transform efektinin parametre listesi (indeksleri doğrulamak için)
function pes_props(nodeId) {
  var clip = pes_clip(nodeId), out = [];
  for (var j = 0; j < clip.components.numItems; j++) {
    var m = clip.components[j], ps = [];
    for (var k = 0; k < m.properties.numItems; k++) { var v; try { v = m.properties[k].getValue(); } catch (e) { v = '?'; } ps.push(k + ':' + m.properties[k].displayName + '=' + v); }
    out.push(m.displayName + ' / ' + m.matchName + ' :: ' + ps.join(' | '));
  }
  return out.join('\n');
}
