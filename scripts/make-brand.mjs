import sharp from 'sharp';
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#dc2626"/><rect x="60" y="155" width="320" height="320" rx="48" fill="#ffffff"/><text x="220" y="385" font-family="Arial, sans-serif" font-size="220" font-weight="bold" fill="#dc2626" text-anchor="middle">J</text><text x="430" y="300" font-family="Arial, sans-serif" font-size="120" font-weight="bold" fill="#ffffff">JoonJob</text><text x="432" y="370" font-family="Arial, sans-serif" font-size="44" fill="#fde7e7">Assam Jobs • Results • Admit Cards</text></svg>`;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="96" fill="#dc2626"/><text x="256" y="360" font-family="Arial, sans-serif" font-size="300" font-weight="bold" fill="#ffffff" text-anchor="middle">J</text></svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og.png');
await sharp(Buffer.from(logo)).png().toFile('public/logo.png');
console.log('brand images written');
