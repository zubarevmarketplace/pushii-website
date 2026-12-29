import sharp from 'sharp';

// Layout shared by the homepage picture, responsive sources and social preview.
const size = 1254;
const lineup = ['sp-dog-no', 'sp-dog-yes', 'sh-dog-daily', 'sh-dog-par',
  'sh-cat-par', 'sh-cat-daily', 'sp-cat-yes', 'sp-cat-no'];
const layers = [];
for (const [index, sku] of lineup.entries()) {
  const height = sku.startsWith('sp') ? 405 : 445;
  const center = size / 2 + (index - 3.5) * 118;
  const base = Math.round(1025 - 5 * (index - 3.5) ** 2);
  const { data: input, info } = await sharp('public/visuals/bottles/' + sku + '.webp')
    .resize({ height }).png().toBuffer({ resolveWithObject: true });
  const shadow = Buffer.from('<svg width="200" height="50"><ellipse cx="100" cy="25" rx="56" ry="10" fill="#30103e" opacity=".48"/></svg>');
  layers.push({input: await sharp(shadow).blur(7).png().toBuffer(), left: Math.round(center)-100, top: base-51 });
  layers.push({input, left: Math.round(center-info.width/2), top: base-height });
}
await sharp('public/visuals/hero-pets-v2.webp').composite(layers)
  .webp({quality: 93}).toFile('public/visuals/hero-pushii.webp');
