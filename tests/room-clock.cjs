// Drive real WebSocket room timers from the smoke test without waiting several minutes.
const interval = global.setInterval;
let tick;
global.setInterval = (fn, delay, ...args) => {
  if (delay === 1000) tick = fn;
  return interval(fn, delay, ...args);
};
process.on('message', (command) => {
  if (command === 'expire') {
    for (let i = 0; i < 500; i++) tick();
  }
});
require('../server');
