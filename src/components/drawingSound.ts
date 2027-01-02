// Real recorded pencil texture, with movement-responsive volume and a short
// fade when the tool stops. Drawing still works when audio is unavailable.
export function createDrawingSound() {
  let context: AudioContext | null = null;
  let gain: GainNode | null = null;
  let buffer: AudioBuffer | null = null;
  let source: AudioBufferSourceNode | null = null;
  let loading: Promise<ArrayBuffer | null> | null = null;
  let decoding = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let idleTimer: ReturnType<typeof setTimeout> | null = null;
  let level = 0;
  let rate = 1;

  function prepare() {
    if (!loading && typeof window !== "undefined") {
      loading = fetch("/sounds/pencil-scratch.mp3")
        .then(response => response.ok ? response.arrayBuffer() : null)
        .catch(() => null);
    }
    return loading;
  }
  function apply() {
    if (!context || !gain || context.state === "closed") return;
    const now = context.currentTime;
    if (buffer && level > 0 && !source) {
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
    }
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(level, now, level > 0 ? .018 : .014);
    if (source) source.playbackRate.setTargetAtTime(rate, now, .035);
  }
  function unlock() {
    if (typeof window === "undefined") return;
    try {
      if (!context) {
        const Constructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Constructor) return;
        context = new Constructor();
        gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
      }
      const activeContext = context;
      if (activeContext.state === "suspended") void activeContext.resume().catch(() => {});
      if (!buffer && !decoding) {
        decoding = true;
        void prepare()?.then(data => data && activeContext.decodeAudioData(data.slice(0)))
          .then(decoded => {
            if (activeContext !== context) return;
            if (decoded) { buffer = decoded; apply(); }
            decoding = false;
          }).catch(() => { if (activeContext === context) decoding = false; });
      }
    } catch { /* No audio support must never interfere with drawing. */ }
  }
  function stop() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    level = 0;
    apply();
    // Stop the silent source after the fade rather than leaving a loop running.
    if (idleTimer !== null) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      idleTimer = null;
      if (!source) return;
      try { source.stop(); } catch { /* Already stopped. */ }
      source.disconnect();
      source = null;
    }, 90);
  }
  function stroke(tool: string, distance: number) {
    if (!context) return;
    if (timer !== null) clearTimeout(timer);
    if (idleTimer !== null) clearTimeout(idleTimer);
    idleTimer = null;
    const velocity = Math.min(1, Math.max(.15, distance / 28));
    level = (tool === "marker" ? .66 : tool === "eraser" ? .58 : .93) * (.48 + velocity * .42);
    rate = (tool === "marker" ? .8 : tool === "eraser" ? .67 : 1) * (.85 + velocity * .3);
    apply();
    timer = setTimeout(stop, 125);
  }
  function dispose() {
    stop();
    if (idleTimer !== null) clearTimeout(idleTimer);
    idleTimer = null;
    if (source) { try { source.stop(); } catch {} source.disconnect(); source = null; }
    const current = context;
    context = null;
    buffer = null;
    gain = null;
    decoding = false;
    loading = null;
    if (current && current.state !== "closed") void current.close().catch(() => {});
  }
  return { prepare, unlock, stroke, stop, dispose };
}
