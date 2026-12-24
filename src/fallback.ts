/** Decorative, static-first airflow for the poster-only stage. */
export function fallbackFlow(): string {
  return `<svg class="fallback-flow" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <g class="fallback-flow__light">
      <path d="M-120 390 C180 386 345 382 500 359 S760 307 963 323 S1250 355 1560 340" />
      <path d="M-120 419 C194 416 360 410 516 389 S765 345 965 359 S1250 386 1560 376" />
      <path d="M-120 450 C180 447 352 443 503 427 S730 391 920 403 S1218 425 1560 415" />
      <path d="M-120 488 C182 486 347 483 495 475 S720 453 910 458 S1222 478 1560 471" />
      <path d="M-120 574 C175 575 340 577 495 589 S719 611 900 607 S1214 587 1560 590" />
      <path d="M-120 608 C183 610 352 613 508 631 S750 664 940 652 S1238 628 1560 637" />
      <path d="M-120 643 C174 647 340 651 497 674 S748 711 950 697 S1254 675 1560 684" />
    </g>
    <g class="fallback-flow__dark">
      <path d="M-120 373 C181 370 350 365 505 340 S758 286 960 303 S1250 335 1560 320" />
      <path d="M-120 468 C181 465 349 461 500 449 S727 418 918 427 S1218 448 1560 439" />
      <path d="M-120 555 C179 555 345 557 497 565 S721 584 908 581 S1220 565 1560 567" />
      <path d="M-120 626 C180 629 348 632 502 653 S750 686 944 675 S1242 651 1560 660" />
    </g>
    <path class="fallback-flow__red" d="M-120 525 C185 524 345 524 495 526 S722 533 910 531 S1225 520 1560 523" />
  </svg>`;
}
