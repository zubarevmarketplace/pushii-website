import sharp from 'sharp';

// v07 front views. Heights and bases are measured on the 1254 px podium.
const lineup = [
  ['sh-dog-par', 393, 948, 404], ['sh-cat-par', 861, 948, 404],
  ['sh-dog-daily', 565, 996, 463], ['sh-cat-daily', 689, 996, 463],
  ['sp-dog-no-closed', 297, 969, 333], ['sp-cat-no-closed', 957, 969, 333],
  ['sp-dog-yes-closed', 473, 1040, 360], ['sp-cat-yes-closed', 781, 1040, 360],
];
const layers = [];
for (const [sku, center, base, height] of lineup) {
  const {data: input, info} = await sharp('public/visuals/v07/' + sku + '.webp')
    .trim({ threshold: 8 }).resize({height}).png().toBuffer({resolveWithObject:true});
  const shadow = Buffer.from(`<svg width="280" height="90"><ellipse cx="140" cy="45" rx="${info.width*.55}" ry="14" fill="#38144d" opacity=".58"/></svg>`);
  layers.push({input: await sharp(shadow).blur(10).png().toBuffer(), left:center-140, top:base-51});
  layers.push({input, left:Math.round(center-info.width/2), top:base-height});
}
await sharp('public/visuals/hero-pets-v2.webp').composite(layers)
  .webp({quality:94}).toFile('public/visuals/hero-v07.webp');
