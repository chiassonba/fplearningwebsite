(() => {
  "use strict";
  const ns = "http://www.w3.org/1998/Math/MathML";
  const node = (tag, ...children) => {
    const element = document.createElementNS(ns, tag);
    element.append(...children);
    return element;
  };
  const mathToken = value => typeof value === "object"
    ? node("mfrac", ...value.parts.map(mathToken))
    : node("mrow", ...String(value).split(/([xy][₁₂]|[−=+×()])/).filter(Boolean).map(text => {
      if (/^[xy][₁₂]$/.test(text)) return node("msub", node("mi", text[0]), node("mn", text[1] === "₁" ? "1" : "2"));
      return node(/^[−=+×()]$/.test(text) ? "mo" : /^\d+(?:\.\d+)?$/.test(text) ? "mn" : /^[a-zA-Z]$/.test(text) ? "mi" : "mtext", text);
    }));
  const fraction = (numerator, denominator) => ({parts:[numerator, denominator]});
  const exact = value => {
    const [n,d] = String(value).split("/");
    return d === undefined ? n : fraction(n,d);
  };
  const coordinateFraction = fraction("y₂ − y₁", "x₂ − x₁");
  const reference = ["m", [fraction("rise", "run")], [coordinateFraction]];
  const signed = value => String(value).replace(/^-/, "−");
  const subtract = (b,a) => signed(b) + " − " + (Number(a) < 0 ? "(" + signed(a) + ")" : signed(a));
  const fromPoints = (x1,y1,x2,y2,m) => {
    const rise = y2-y1, run = x2-x1;
    const lines = ["m", [coordinateFraction], [fraction(subtract(y2,y1),subtract(x2,x1))]];
    if (run) lines.push([fraction(signed(rise),signed(run))], [exact(m)]);
    else lines.splice(2); // The slope formula applies only when the run is nonzero.
    return {lines, note: !run ? "The run is zero, so the vertical line’s slope is undefined." : ""};
  };
  function render(step) {
    const block = document.createElement("div");
    block.className = "fpl-slope-calculation";
    block.style.cssText = "font-size:1.25rem;line-height:1.45;margin:.3rem 0 .55rem";
    const anchor=step.lines[0];
    for (const [i,line] of step.lines.slice(1).entries()) {
      const row = document.createElement("div");
      const terms = Array.isArray(line) ? line : [line];
      row.append(node("math", node("mstyle", node("mrow", i?node("mphantom",mathToken(anchor)):mathToken(anchor), node("mo","="), ...terms.map(mathToken)))));
      row.firstChild.firstChild.setAttribute("displaystyle", "true");
      block.append(row);
    }
    if (step.note) {
      const note = document.createElement("p");
      note.style.fontSize = "1rem";
      note.textContent = step.note;
      block.append(note);
    }
    return block;
  }
  const printable = atom => typeof atom === "object"
    ? atom.parts.map(value => { const text = printable(value); return typeof value === "object" || /\s/.test(text) ? "(" + text + ")" : text; }).join("/")
    : atom;
  const plain = step => typeof step === "string" ? step : step.lines.slice(1).map((line,i) =>
    (i ? "= " : printable(step.lines[0])+" = ") + (Array.isArray(line) ? line.map(printable).join(" ") : line)).concat(step.note || []).join("\n");
  function arrows(x1,y1,x2,y2) {
    const length = Math.hypot(x2-x1,y2-y1);
    if (length < 1) return [];
    const ux = (x2-x1)/length, uy = (y2-y1)/length;
    return [[x1,y1,1], [x2,y2,-1]].map(([x,y,s]) => {
      const bx = x+s*ux*11, by = y+s*uy*11;
      return (bx-uy*5)+","+(by+ux*5)+" "+x+","+y+" "+(bx+uy*5)+","+(by-ux*5);
    });
  }
  globalThis.FPLSlopeMath = {fraction,exact,reference,fromPoints,render,plain,arrows};
})();
