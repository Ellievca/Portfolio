const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`░▒▓█▀▄■□▪▫●○◆◇◈◊※†‡';

function scramble(el) {
  const original = el.dataset.text;
  let frame = 0;
  const scrambleFrames = 2;  
  const resolveRate = 3;      
  const totalFrames = scrambleFrames + original.length * resolveRate;

  clearInterval(el._scramble);
  el._scramble = setInterval(() => {
    const charsResolved = Math.floor(Math.max(0, frame - scrambleFrames) / resolveRate);

    el.textContent = original
      .split('')
      .map((char, i) => {
        if (char === ' ') return ' ';
        if (i < charsResolved) return original[i];
        return chars[Math.floor(Math.random() * chars.length)];
      })
      .join('');

    if (frame >= totalFrames) {
      el.textContent = original;
      clearInterval(el._scramble);
    }
    frame++;
  }, 50);
}

export function initScramble() {
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.dataset.text = link.textContent;
    link.addEventListener('mouseenter', () => scramble(link));
  });
}
