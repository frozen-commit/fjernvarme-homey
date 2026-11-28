'use strict';

/**
 * MitID animated QR frames -> SVG data URIs for the settings webview.
 *
 * MitID alternates two frames (p=1 / p=2) ~1x/second; the app must see both,
 * each carrying half of the channel binding.
 */

const qrcode = require('./vendor/qrcode');

function frameSvg(frame, { scale = 4, border = 2 } = {}) {
  const qr = qrcode(0, 'M');
  qr.addData(JSON.stringify(frame));
  qr.make();
  const count = qr.getModuleCount();
  const size = (count + border * 2) * scale;
  let path = '';
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!qr.isDark(row, col)) continue;
      const x = (col + border) * scale;
      const y = (row + border) * scale;
      path += `M${x} ${y}h${scale}v${scale}h-${scale}z`;
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">` +
    `<rect width="${size}" height="${size}" fill="#ffffff"/>` +
    `<path d="${path}" fill="#000000"/>` +
    '</svg>'
  );
}

function frameDataUri(frame, opts) {
  return `data:image/svg+xml;base64,${Buffer.from(frameSvg(frame, opts), 'utf8').toString('base64')}`;
}

/** @returns {string[]} data URIs, one per frame */
function framesToDataUris(frames) {
  return (frames || []).map((frame) => frameDataUri(frame));
}

module.exports = { framesToDataUris, frameSvg, frameDataUri };
