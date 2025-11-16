import QRCode from 'qrcode';
import fs from 'fs';

const url = 'https://3000-insuwtxayqgtzvo7d8sgr-535202dd.manusvm.computer';

// Generate QR code as SVG
const svg = await QRCode.toString(url, { type: 'svg', width: 400 });
fs.writeFileSync('client/public/qr-code.svg', svg);

// Generate QR code as PNG
await QRCode.toFile('client/public/qr-code.png', url, { width: 400 });

console.log('QR codes generated successfully!');
console.log('SVG: client/public/qr-code.svg');
console.log('PNG: client/public/qr-code.png');
console.log('URL:', url);
