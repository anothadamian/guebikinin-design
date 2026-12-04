// Run with: node check-polaroid.cjs /path/to/node_modules/playwright
const assert = require('node:assert/strict');
const { chromium } = require(process.argv[2]);

(async () => {
  const browser = await chromium.launch();
  try {
    const failures = [];
    for (const [port, variant] of [[3001, 'light-blue'], [3002, 'navy-blue'], [3003, 'yellow']]) {
      for (const [width, height] of [[1920, 1054], [1440, 900], [1024, 768], [390, 844]]) {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.addInitScript(variant => sessionStorage.setItem(`design2-${variant}-demo-v1`, '{"section":"story"}'), variant);
        await page.goto(`http://localhost:${port}`);
        await page.locator('#story').waitFor();
        const sizes = await page.locator('.memory-card').evaluateAll(cards => cards.map(card => {
          const image = card.querySelector('img');
          const front = image.parentElement;
          return { width: card.offsetWidth, height: card.offsetHeight, imageHeight: image.offsetHeight,
            fit: getComputedStyle(image).objectFit, frontOverflow: front.scrollHeight - front.clientHeight };
        }));
        console.log(variant, width, sizes[0]);
        for (const card of sizes) {
          if (variant === 'light-blue' && (card.fit !== 'cover' || card.frontOverflow > 1)) failures.push(`${variant} ${width}: photo must fill its frame without overflowing`);
          if (variant === 'navy-blue' && width > 820 && (card.width > 300 || card.height > 470 || card.frontOverflow > 1)) failures.push(`${variant} ${width}: desktop card too large`);
        }
        const gallery = await page.locator('.memories').evaluate(element => {
          element.scrollIntoView({ block: 'start', behavior: 'instant' });
          const frames = [...element.querySelectorAll('.memory-card')].map(card => card.getBoundingClientRect());
          return { left: frames.map(frame => frame.left), tops: frames.map(frame => frame.top), bottom: Math.max(...frames.map(frame => frame.bottom)),
            top: element.getBoundingClientRect().top, heading: element.querySelector('h3').getBoundingClientRect().top };
        });
        if (width > 820 && (gallery.bottom > height - 30 || gallery.heading < 0)) {
          failures.push(`${variant} ${width}: last card ends at ${Math.round(gallery.bottom)} in ${height}px viewport (gallery starts at ${Math.round(gallery.top)})`);
        }
        if (variant === 'yellow' && width <= 820 && !gallery.left.every((left, index, positions) => index === 0 || (index % 2 ? left > positions[index - 1] + 15 : left < positions[index - 1] - 15))) {
          failures.push('Yellow mobile cards must alternate left and right');
        }
        if (variant !== 'yellow' && width > 820) {
          const singleRow = (tops) => tops.length === 4 && Math.max(...tops) - Math.min(...tops) < 2;
          if (!singleRow(gallery.tops) || gallery.left.at(-1) + sizes.at(-1).width - gallery.left[0] < Math.min(width * .8, 900)) {
            failures.push(`${variant} ${width}: four cards must align and fill the row`);
          }
          const extra = await page.locator('.photo-river').evaluate(grid => {
            const card = grid.firstElementChild.cloneNode(true);
            grid.append(card);
            const startsNextRow = card.getBoundingClientRect().top > grid.firstElementChild.getBoundingClientRect().bottom;
            card.remove();
            return startsNextRow;
          });
          if (!extra) failures.push(`${variant} ${width}: fifth card must wrap`);
        }
        const first = page.locator('.memory-card').first();
        await first.evaluate(card => card.click());
        assert.equal(await first.getAttribute('aria-pressed'), 'true');
        await page.close();
      }
    }
    assert.deepEqual([...new Set(failures)], []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
