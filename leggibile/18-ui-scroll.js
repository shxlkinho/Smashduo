/* ============ SCORRIMENTO (funziona anche col telefono girato) ============ */
let dragMoved = false;
function dragScroll(el, axis = "x") {
  let st = null,
    vel = 0,
    raf = 0;
  el.addEventListener("pointerdown", (e) => {
    cancelAnimationFrame(raf);
    const [x, y] = toApp(e.clientX, e.clientY);
    st = {
      x,
      y,
      sl: el.scrollLeft,
      stp: el.scrollTop,
      lx: x,
      ly: y,
      t: performance.now(),
    };
    dragMoved = false;
    vel = 0;
  });
  addEventListener("pointermove", (e) => {
    if (!st) return;
    const [x, y] = toApp(e.clientX, e.clientY);
    const d = axis === "x" ? x - st.x : y - st.y;
    if (Math.abs(d) > 12) dragMoved = true;
    if (!dragMoved) return;
    if (axis === "x") el.scrollLeft = st.sl - d;
    else {
      el.scrollTop = st.stp - d;
    }
    const now = performance.now(),
      dt = Math.max(1, now - st.t);
    vel = (axis === "x" ? st.lx - x : st.ly - y) / dt;
    st.lx = x;
    st.ly = y;
    st.t = now;
  });
  const end = () => {
    if (!st) return;
    st = null;
    if (dragMoved) {
      const step = () => {
        vel *= 0.94;
        if (Math.abs(vel) < 0.02) return;
        if (axis === "x") el.scrollLeft += vel * 16;
        else el.scrollTop += vel * 16;
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
  };
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
  el.addEventListener(
    "click",
    (e) => {
      if (dragMoved) {
        e.stopPropagation();
        e.preventDefault();
        dragMoved = false;
      }
    },
    true,
  );
  el.addEventListener(
    "wheel",
    (e) => {
      if (axis === "x") el.scrollLeft += e.deltaY + e.deltaX;
      else el.scrollTop += e.deltaY;
    },
    { passive: true },
  );
}
["#courtRow", "#shopRow", "#passRow"].forEach((s) => dragScroll($(s), "x"));
dragScroll(
  $("#cOpts"),
  "y",
); /* opzioni del creatore: scorrono, così Salva resta sempre visibile */
/* testo lungo nel dettaglio personaggio: scorre trascinando */
{
  const box = $("#dinfo");
  let st = null;
  box.addEventListener("pointerdown", (e) => {
    const [, y] = toApp(e.clientX, e.clientY);
    st = { y, o: +(box.dataset.o || 0) };
  });
  addEventListener("pointermove", (e) => {
    if (!st) return;
    const [, y] = toApp(e.clientX, e.clientY);
    const inner = box.firstElementChild;
    const max = Math.max(0, inner.offsetHeight - box.clientHeight);
    const o = clamp(st.o + (y - st.y), -max, 0);
    box.dataset.o = o;
    inner.style.transform = `translateY(${o}px)`;
  });
  addEventListener("pointerup", () => (st = null));
}
