// Пи (snake.svg), киім кигізу үшін
const PI_BODY = `<style>
.eyes{transform-origin:35px 28px;animation:blink 4s infinite}
.tongue{transform-origin:35px 44px;animation:flick 3.2s ease-in-out infinite}
@keyframes blink{0%,26%,32%,81%,87%,100%{transform:scaleY(1)}29%,84%{transform:scaleY(.06)}}
@keyframes flick{0%,15%,42%,100%{transform:scaleY(0)}22%,35%{transform:scaleY(1.15) rotate(5deg)}28%{transform:scaleY(.6) rotate(-6deg)}}
@media(prefers-reduced-motion:reduce){.eyes,.tongue{animation:none}}
</style>
<g stroke="#116b47" stroke-width="3.5" stroke-linejoin="round">
<path fill="#53d949" d="M57 75Q87 79 94 51Q104 99 49 95H24Q4 94 6 80Q7 68 25 68Z"/>
<path fill="#27b65b" d="M50 72C72 57 89 72 82 85Q77 96 48 95H29Q14 95 14 84Q14 76 26 74Z"/>
<path fill="#67e34b" d="M28 43C44 57 14 61 20 78C25 93 67 89 70 79Q71 70 49 72Q66 57 55 39Z"/>
</g>
<path fill="#eaff95" d="M31 48C43 60 17 68 26 79Q31 86 48 85Q38 79 46 69Q55 56 47 48"/>
<g class="face"><g transform="rotate(-8 36 29)">
<path fill="#6ae048" stroke="#116b47" stroke-width="3.5" d="M6 31Q5 5 34 5T65 29C75 49 53 56 35 56S-5 49 6 31Z"/>
<path fill="#ebffa1" d="M6 40Q10 31 22 35Q35 41 51 35Q63 32 65 40C60 57 11 58 6 40"/>
<path d="M16 17Q21 11 31 11" fill="none" stroke="#bcfa7f" stroke-width="4" stroke-linecap="round"/>
<g class="eyes"><g fill="#182c42" stroke="white" stroke-width="3"><ellipse cx="20" cy="28" rx="8" ry="10"/><ellipse cx="51" cy="28" rx="8" ry="10"/></g>
<circle cx="18" cy="25" r="2.5" fill="white"/><circle cx="49" cy="25" r="2.5" fill="white"/>
</g><path d="M28 41Q35 48 43 41" fill="none" stroke="#182c42" stroke-linecap="round" stroke-width="3"/>
<path class="tongue" d="M35 45V55M30 59L35 54L40 59" stroke="#ff516d" stroke-width="3.5" stroke-linecap="round" fill="none"/>
<!--head--></g>
</g><g fill="#1eaa54"><circle cx="51" cy="62" r="3"/><circle cx="45" cy="68" r="2"/><circle cx="61" cy="79" r="3"/></g>`;
