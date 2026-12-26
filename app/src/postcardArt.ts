import { HOME_HERO_SVG } from "./views.js";
export const artwork = {
  "Ngọ Môn": `<svg viewBox="0 0 180 96" class="w-full h-24 block" role="img" aria-label="Bưu thiếp Ngọ Môn">
                    <rect width="180" height="96" fill="var(--lam-nhat)"/>
                    <circle cx="146" cy="20" r="10" fill="var(--the)" stroke="var(--lam)" stroke-width="1.5"/>
                    <!-- Lầu Ngũ Phụng (2 tầng mái) -->
                    <polygon points="44,31 90,19 136,31" fill="var(--muc)"/>
                    <polygon points="70,31 90,22 110,31" fill="var(--lam)"/>
                    <rect x="52" y="31" width="76" height="8" fill="var(--the)" stroke="var(--muc)" stroke-width="1"/>
                    <polygon points="28,48 42,38 138,38 152,48" fill="var(--muc)"/>
                    <!-- Nền đài Ngọ Môn mở 5 lối đi -->
                    <rect x="16" y="48" width="148" height="24" fill="var(--lam)"/>
                    <!-- 2 cửa vòm Dịch môn ngoài cùng -->
                    <path d="M34 72 V61 a5 5 0 0 1 10 0 V72 Z" fill="var(--muc)"/>
                    <path d="M136 72 V61 a5 5 0 0 1 10 0 V72 Z" fill="var(--muc)"/>
                    <!-- 2 cửa Giáp môn thẳng hai bên -->
                    <rect x="65" y="57" width="10" height="15" fill="var(--muc)"/>
                    <rect x="105" y="57" width="10" height="15" fill="var(--muc)"/>
                    <!-- Cửa Ngọ Môn chính giữa -->
                    <rect x="83" y="55" width="14" height="17" fill="var(--do-son)"/>
                    <rect y="72" width="180" height="24" fill="var(--muc)"/>
                    <text x="10" y="88" fill="var(--the)" font-size="12" font-family="'Source Serif 4 Variable', Georgia, serif">Ngọ Môn · Đại Nội</text>
                  </svg>`,
  "Kỳ Đài": HOME_HERO_SVG,
  "Bún bò Huế": `<svg viewBox="0 0 180 96" class="w-full h-24 block" role="img" aria-label="Bưu thiếp Bún bò Huế">
                    <rect width="180" height="96" fill="var(--lam-nhat)"/>
                    <path d="M36 44 Q90 88 144 44 Z" fill="var(--lam)"/>
                    <ellipse cx="90" cy="44" rx="54" ry="14" fill="var(--the)" stroke="var(--muc)" stroke-width="1.5"/>
                    <ellipse cx="90" cy="44" rx="46" ry="10" fill="var(--do-nhat)"/>
                    <circle cx="72" cy="43" r="6" fill="var(--do-son)"/>
                    <circle cx="106" cy="42" r="5.5" fill="var(--lam)"/>
                    <text x="10" y="88" fill="var(--muc)" font-size="12" font-family="'Source Serif 4 Variable', Georgia, serif">Bún bò Huế · Ẩm thực</text>
                  </svg>`,
};
export type Art = keyof typeof artwork;
