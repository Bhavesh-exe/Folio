#!/usr/bin/env bash
# Regenerate from the approved Blender poster at the project root.
set -euo pipefail
{
cat <<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630">
<defs>
  <linearGradient id="paper" x2="0" y2="1">
    <stop offset="0" stop-color="#fafaf7"/>
    <stop offset=".31" stop-color="#fafaf7"/>
    <stop offset=".50" stop-color="#fafaf7" stop-opacity="0"/>
  </linearGradient>
</defs>
SVG
printf '<image width="1200" height="750" y="-43" xlink:href="data:image/webp;base64,%s"/>' "$(base64 -w0 public/frame.webp)"
cat <<'SVG'
<rect width="1200" height="630" fill="url(#paper)"/>
<path fill="#d62828" d="M68 40h13L67 68H54zm20 0h13L87 68H74z"/>
<g font-family="Liberation Sans, sans-serif" fill="#1e2226">
  <text x="114" y="65" font-weight="700" font-size="30">The Pit Wall</text>
  <text x="1144" text-anchor="end" y="65" font-size="30">Machine learning</text>
  </g>
SVG
node --input-type=module <<'JS'
import {wordmark} from './src/wordmark.ts';
for(const [name,x] of [['Bhavesh',55],['Soni',830]]) {
  console.log(wordmark(name).replace('<svg ', '<svg x="'+x+'" y="91" width="'+(x===55?742:320)+'" height="149" '));
}
JS
cat <<'SVG'
</svg>
SVG
} | rsvg-convert -o public/social.png
