const QRCode = require('qrcode');

// Generates a member entry-pass QR code as a base64 data URL.
// The payload encodes the member id + pass code so it can be verified at the gate.
async function generateQrDataUrl(payload) {
  const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return QRCode.toDataURL(data, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 320,
    color: { dark: '#1B5E20', light: '#FFFFFF' },
  });
}

// Short, human-friendly unique member id: BIAHS-26-XXXXXX
function makeMemberId(seq) {
  return `BIAHS-26-${String(seq).padStart(6, '0')}`;
}

module.exports = { generateQrDataUrl, makeMemberId };
