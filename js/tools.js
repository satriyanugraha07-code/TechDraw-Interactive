// --- PAPAN GAMBAR & SIMULATOR ALAT ---

window.resizeBoardCanvas = () => {}; // Global ref for app.js

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('drawing-canvas-element');
  const wrapper = document.getElementById('board-canvas-wrapper');
  if (!canvas || !wrapper) return;

  const ctx = canvas.getContext('2d');
  
  // State
  let drawHistory = [];
  let isDrawing = false;
  let startX = 0, startY = 0;
  let currentX = 0, currentY = 0;
  let drawMode = 'drag'; // 'drag' or 'draw'
  let activePencil = 'hb'; // 'hb', '2b', '2h'
  let pencilSettings = {
    '2h': { width: 1, color: '#94a3b8', label: '2H (Tipis/Bantu)' },
    'hb': { width: 2, color: '#475569', label: 'HB (Sedang)' },
    '2b': { width: 3.5, color: '#0f172a', label: '2B (Tebal/Utama)' }
  };

  const toolData = {
    tsquare: {
      name: "Penggaris T-Square",
      usage: "Digunakan sebagai landasan utama untuk menggambar garis horizontal lurus di atas papan gambar secara paralel.",
      fact: "Geser secara vertikal pada tepi kiri meja untuk menggambar garis sejajar. Ini adalah rel dasar menggambar manual!"
    },
    'triangle-45': {
      name: "Segitiga 45°-45°",
      usage: "Digunakan untuk membentuk garis tegak lurus (90°) atau garis bersudut diagonal 45° dengan menyandarkannya di atas penggaris T-Square.",
      fact: "Segitiga siku sama kaki ini wajib digunakan berpasangan dengan segitiga 30°-60° untuk menggambar proyeksi."
    },
    'triangle-30-60': {
      name: "Segitiga 30°-60°",
      usage: "Digunakan untuk membentuk garis bersudut 30°, 60°, atau 90° dengan presisi tinggi.",
      fact: "Bentuk siku-siku sembarang ini sangat berguna dalam menggambar proyeksi isometrik (sudut 30°)."
    },
    compass: {
      name: "Jangka Gambar (Compass)",
      usage: "Digunakan untuk menggambar lingkaran sempurna atau busur lingkaran dengan jari-jari ukuran tertentu.",
      fact: "Kaki jarum ditancapkan sebagai titik pusat lingkaran, sementara kaki pensil diputar secara melingkar. Geser radius di panel kontrol!"
    },
    protractor: {
      name: "Busur Derajat (Protractor)",
      usage: "Digunakan untuk mengukur besar sudut objek gambar secara presisi dari skala 0° hingga 180°.",
      fact: "Sangat membantu untuk menggambar sudut-sudut non-istimewa yang tidak dapat dijangkau oleh penggaris segitiga berpasangan."
    },
    template: {
      name: "Mal Gambar & Sablon (Templates)",
      usage: "Digunakan sebagai cetakan instan untuk mempermudah menggambar lengkungan kurva bebas, bentuk lingkaran kecil, elips, serta huruf & angka standar.",
      fact: "Mempercepat penyelesaian detail etiket gambar atau simbol baut, roda gigi, dan teks keterangan agar seragam."
    }
  };

  // Resize canvas to match container
  window.resizeBoardCanvas = () => {
    const rect = wrapper.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    redrawCanvas();
  };

  window.addEventListener('resize', window.resizeBoardCanvas);

  // Redraw all elements
  const redrawCanvas = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw borders (margin kertas gambar A4)
    const leftMargin = 40; // 20mm
    const otherMargin = 10; // 5mm
    
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(leftMargin, otherMargin, canvas.width - leftMargin - otherMargin, canvas.height - 2 * otherMargin);

    // Draw drawing history (supports lines and circles)
    drawHistory.forEach(item => {
      ctx.beginPath();
      ctx.strokeStyle = item.color;
      ctx.lineWidth = item.width;
      ctx.lineCap = 'round';
      if (item.type === 'circle') {
        ctx.arc(item.cx, item.cy, item.r, item.startAngle, item.endAngle);
      } else {
        ctx.moveTo(item.x1, item.y1);
        ctx.lineTo(item.x2, item.y2);
      }
      ctx.stroke();
    });

    // Draw active drawing line
    if (isDrawing) {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(currentX, currentY);
      ctx.strokeStyle = pencilSettings[activePencil].color;
      ctx.lineWidth = pencilSettings[activePencil].width;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };

  // --- RULERS DATA ---
  const rulers = {
    tsquare: {
      el: document.getElementById('ruler-tsquare'),
      dragging: false,
      offsetY: 0,
      y: 200
    },
    triangle45: {
      el: document.getElementById('ruler-triangle-45'),
      dragging: false,
      offsetX: 0,
      offsetY: 0,
      x: 150,
      y: 80,
      rotation: 0
    },
    triangle3060: {
      el: document.getElementById('ruler-triangle-30-60'),
      dragging: false,
      offsetX: 0,
      offsetY: 0,
      x: 320,
      y: 120,
      rotation: 0
    },
    compass: {
      el: document.getElementById('ruler-compass'),
      dragging: false,
      offsetX: 0,
      offsetY: 0,
      x: 200,
      y: 100,
      rotation: 0,
      radius: 60
    },
    protractor: {
      el: document.getElementById('ruler-protractor'),
      dragging: false,
      offsetX: 0,
      offsetY: 0,
      x: 180,
      y: 160,
      rotation: 0
    },
    template: {
      el: document.getElementById('ruler-template'),
      dragging: false,
      offsetX: 0,
      offsetY: 0,
      x: 140,
      y: 120,
      rotation: 0
    }
  };

  // Make T-Square draggable vertically
  const initTSquareDrag = () => {
    const tsq = rulers.tsquare;
    if (!tsq.el) return;

    tsq.el.addEventListener('pointerdown', (e) => {
      if (isDemoRunning) return;
      if (drawMode !== 'drag') return;
      if (e.target.classList.contains('rotate-handle')) return;
      
      tsq.dragging = true;
      tsq.el.setPointerCapture(e.pointerId);
      const rect = tsq.el.getBoundingClientRect();
      tsq.offsetY = e.clientY - rect.top;
      e.stopPropagation();
    });

    tsq.el.addEventListener('pointermove', (e) => {
      if (!tsq.dragging) return;
      const wrapperRect = wrapper.getBoundingClientRect();
      let newY = e.clientY - wrapperRect.top - tsq.offsetY;
      
      newY = Math.max(0, Math.min(canvas.height - 40, newY));
      tsq.y = newY;
      tsq.el.style.transform = `translate(0px, ${newY}px)`;
    });

    const stopDrag = (e) => {
      if (tsq.dragging) {
        tsq.dragging = false;
        try { tsq.el.releasePointerCapture(e.pointerId); } catch(err) {}
      }
    };
    tsq.el.addEventListener('pointerup', stopDrag);
    tsq.el.addEventListener('pointercancel', stopDrag);
  };

  // Make Triangles, Compass, and Protractor Draggable & Rotatable
  const initDraggableRuler = (key, triangleHeight = null) => {
    const tri = rulers[key];
    if (!tri.el) return;

    const handle = tri.el.querySelector('.rotate-handle');

    tri.el.addEventListener('pointerdown', (e) => {
      if (isDemoRunning) return;
      if (drawMode !== 'drag') return;
      if (e.target.classList.contains('rotate-handle')) return;

      tri.dragging = true;
      tri.el.setPointerCapture(e.pointerId);
      
      const rect = tri.el.getBoundingClientRect();
      tri.offsetX = e.clientX - rect.left;
      tri.offsetY = e.clientY - rect.top;
      
      tri.el.classList.add('dragging');
      e.stopPropagation();
    });

    tri.el.addEventListener('pointermove', (e) => {
      if (!tri.dragging) return;
      
      const wrapperRect = wrapper.getBoundingClientRect();
      let newX = e.clientX - wrapperRect.left - tri.offsetX;
      let newY = e.clientY - wrapperRect.top - tri.offsetY;

      // Snapping to T-Square top edge (only for triangles)
      if (triangleHeight !== null && tri.rotation === 0) {
        const bottomY = newY + triangleHeight;
        const tsqTopY = rulers.tsquare.y;

        if (Math.abs(bottomY - tsqTopY) < 15) {
          newY = tsqTopY - triangleHeight;
        }
      }

      tri.x = newX;
      tri.y = newY;
      
      if (key === 'compass') {
        updateCompassTransform();
      } else {
        tri.el.style.transform = `translate(${newX}px, ${newY}px) rotate(${tri.rotation}deg)`;
      }
    });

    const stopDrag = (e) => {
      if (tri.dragging) {
        tri.dragging = false;
        tri.el.classList.remove('dragging');
        try { tri.el.releasePointerCapture(e.pointerId); } catch(err) {}
      }
    };
    tri.el.addEventListener('pointerup', stopDrag);
    tri.el.addEventListener('pointercancel', stopDrag);

    if (handle) {
      handle.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
      });
      handle.addEventListener('click', (e) => {
        if (isDemoRunning) return;
        tri.rotation = (tri.rotation + 45) % 360;
        if (key === 'compass') {
          updateCompassTransform();
        } else {
          tri.el.style.transform = `translate(${tri.x}px, ${tri.y}px) rotate(${tri.rotation}deg)`;
        }
        e.stopPropagation();
      });
    }
  };

  // Update Compass SVG width (stretching legs)
  const updateCompassVisual = (radius) => {
    const dx = radius / 2;
    const compEl = rulers.compass.el;
    if (!compEl) return;
    const svg = compEl.querySelector('svg');
    if (!svg) return;
    
    const needleLeg = svg.querySelector('.compass-needle-leg');
    const needleTip = svg.querySelector('.compass-needle-tip');
    const pencilLeg = svg.querySelector('.compass-pencil-leg');
    const pencilHolder = svg.querySelector('.compass-pencil-holder');
    const pencilTip = svg.querySelector('.compass-pencil-tip');
    
    const needleIndicator = svg.querySelector('.compass-needle-indicator');
    const pencilIndicator = svg.querySelector('.compass-pencil-indicator');
    
    const nx = 60 - dx - 3;
    const px = 60 + dx;
    
    if (needleLeg) needleLeg.setAttribute('x2', 60 - dx);
    if (needleTip) {
      needleTip.setAttribute('x1', 60 - dx);
      needleTip.setAttribute('x2', nx);
    }
    if (pencilLeg) pencilLeg.setAttribute('x2', 60 + dx);
    if (pencilHolder) pencilHolder.setAttribute('x', px - 4);
    if (pencilTip) {
      pencilTip.setAttribute('points', `${px - 2},107 ${px + 2},107 ${px},115`);
    }
    if (needleIndicator) needleIndicator.setAttribute('cx', nx);
    if (pencilIndicator) pencilIndicator.setAttribute('cx', px);
  };

  const updateCompassTransform = () => {
    const comp = rulers.compass;
    if (!comp.el) return;
    const dx = comp.radius / 2;
    const nx = 60 - dx - 3;
    
    comp.el.style.transformOrigin = `${nx}px 115px`;
    comp.el.style.transform = `translate(${comp.x}px, ${comp.y}px) rotate(${comp.rotation}deg)`;
  };

  // Compass draw animations
  const runCompassDrawAnimation = (drawArcOnly = false) => {
    const comp = rulers.compass;
    if (!comp.el) return;
    
    const btnCircle = document.getElementById('btn-compass-draw');
    const btnArc = document.getElementById('btn-compass-draw-arc');
    if (btnCircle) btnCircle.disabled = true;
    if (btnArc) btnArc.disabled = true;
    
    const startAngleDeg = comp.rotation;
    const targetSweep = drawArcOnly ? 180 : 360;
    
    const duration = 1200; // ms
    const startTime = performance.now();
    
    const cx = comp.x + (60 - comp.radius/2 - 3);
    const cy = comp.y + 115;
    const r = comp.radius;
    
    const startAngleRad = startAngleDeg * Math.PI / 180;
    
    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Rotate visual compass
      comp.rotation = startAngleDeg + progress * targetSweep;
      updateCompassTransform();
      
      const currentAngleRad = startAngleRad + (progress * targetSweep * Math.PI / 180);
      
      // Render
      redrawCanvas();
      
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngleRad, currentAngleRad);
      ctx.strokeStyle = pencilSettings[activePencil].color;
      ctx.lineWidth = pencilSettings[activePencil].width;
      ctx.lineCap = 'round';
      ctx.stroke();
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Save to draw history
        drawHistory.push({
          type: 'circle',
          cx: cx,
          cy: cy,
          r: r,
          startAngle: startAngleRad,
          endAngle: currentAngleRad,
          color: pencilSettings[activePencil].color,
          width: pencilSettings[activePencil].width
        });
        
        if (btnCircle) btnCircle.disabled = false;
        if (btnArc) btnArc.disabled = false;
        
        comp.rotation = comp.rotation % 360;
        updateCompassTransform();
        redrawCanvas();
      }
    };
    
    requestAnimationFrame(animate);
  };

  // --- DRAWING WITH SNAPPING LOGIC ---
  const getSnappedCoordinates = (rawX, rawY) => {
    let bestX = rawX;
    let bestY = rawY;
    let minDistance = Infinity;

    // Snapping to T-Square top edge
    const tsqDist = Math.abs(rawY - rulers.tsquare.y);
    if (tsqDist < 20) {
      minDistance = tsqDist;
      bestY = rulers.tsquare.y;
    }

    // Snapping to 45 Triangle
    const tri45 = rulers.triangle45;
    if (tri45.el && tri45.el.style.display !== 'none') {
      if (tri45.rotation === 0) {
        const leftDist = Math.abs(rawX - tri45.x);
        if (leftDist < 20 && rawY >= tri45.y && rawY <= tri45.y + 200) {
          if (leftDist < minDistance) {
            minDistance = leftDist;
            bestX = tri45.x;
            bestY = rawY;
          }
        }
        const bottomDist = Math.abs(rawY - (tri45.y + 200));
        if (bottomDist < 20 && rawX >= tri45.x && rawX <= tri45.x + 200) {
          if (bottomDist < minDistance) {
            minDistance = bottomDist;
            bestY = tri45.y + 200;
            bestX = rawX;
          }
        }
        const targetY = rawX - tri45.x + tri45.y;
        const hypDist = Math.abs(rawY - targetY) * 0.707;
        if (hypDist < 20 && rawX >= tri45.x && rawX <= tri45.x + 200) {
          if (hypDist < minDistance) {
            minDistance = hypDist;
            bestY = targetY;
            bestX = rawX;
          }
        }
      }
    }

    // Snapping to 30-60 Triangle
    const tri3060 = rulers.triangle3060;
    if (tri3060.el && tri3060.el.style.display !== 'none') {
      if (tri3060.rotation === 0) {
        const leftDist = Math.abs(rawX - tri3060.x);
        if (leftDist < 20 && rawY >= tri3060.y && rawY <= tri3060.y + 138.56) {
          if (leftDist < minDistance) {
            minDistance = leftDist;
            bestX = tri3060.x;
            bestY = rawY;
          }
        }
        const bottomDist = Math.abs(rawY - (tri3060.y + 138.56));
        if (bottomDist < 20 && rawX >= tri3060.x && rawX <= tri3060.x + 240) {
          if (bottomDist < minDistance) {
            minDistance = bottomDist;
            bestY = tri3060.y + 138.56;
            bestX = rawX;
          }
        }
      }
    }

    return { x: bestX, y: bestY };
  };

  // Canvas events
  canvas.addEventListener('pointerdown', (e) => {
    if (isDemoRunning) return;
    if (drawMode !== 'draw') return;
    
    isDrawing = true;
    canvas.setPointerCapture(e.pointerId);

    const rect = canvas.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    const snapped = getSnappedCoordinates(rawX, rawY);
    startX = snapped.x;
    startY = snapped.y;
    currentX = snapped.x;
    currentY = snapped.y;
    
    redrawCanvas();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;

    const rect = canvas.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    const snapped = getSnappedCoordinates(rawX, rawY);
    
    if (e.shiftKey) {
      const dx = snapped.x - startX;
      const dy = snapped.y - startY;
      if (Math.abs(dx) > Math.abs(dy)) {
        currentX = snapped.x;
        currentY = startY;
      } else {
        currentX = startX;
        currentY = snapped.y;
      }
    } else {
      currentX = snapped.x;
      currentY = snapped.y;
    }

    redrawCanvas();
  });

  const stopDrawingHandler = (e) => {
    if (isDrawing) {
      isDrawing = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch(err) {}

      const dx = currentX - startX;
      const dy = currentY - startY;
      if (Math.sqrt(dx*dx + dy*dy) > 2) {
        drawHistory.push({
          type: 'line',
          x1: startX,
          y1: startY,
          x2: currentX,
          y2: currentY,
          color: pencilSettings[activePencil].color,
          width: pencilSettings[activePencil].width
        });
      }
      redrawCanvas();
    }
  };

  canvas.addEventListener('pointerup', stopDrawingHandler);
  canvas.addEventListener('pointercancel', stopDrawingHandler);

  // --- INTERACTION & DESCRIPTION CONTROL ---
  const toolCards = document.querySelectorAll('.tool-item-card');
  toolCards.forEach(card => {
    card.addEventListener('click', () => {
      if (isDemoRunning) return;
      const toolType = card.getAttribute('data-tool');
      
      // Handle overlay visibility toggle
      let isNowVisible = false;
      
      if (toolType === 'tsquare') {
        const isVisible = rulers.tsquare.el.style.display !== 'none';
        rulers.tsquare.el.style.display = isVisible ? 'none' : 'block';
        isNowVisible = !isVisible;
      } else if (toolType === 'triangle-45') {
        const isVisible = rulers.triangle45.el.style.display !== 'none';
        rulers.triangle45.el.style.display = isVisible ? 'none' : 'block';
        isNowVisible = !isVisible;
      } else if (toolType === 'triangle-30-60') {
        const isVisible = rulers.triangle3060.el.style.display !== 'none';
        rulers.triangle3060.el.style.display = isVisible ? 'none' : 'block';
        isNowVisible = !isVisible;
      } else if (toolType === 'compass') {
        const isVisible = rulers.compass.el.style.display !== 'none';
        rulers.compass.el.style.display = isVisible ? 'none' : 'block';
        isNowVisible = !isVisible;
        
        // Show/hide radius controls
        const compassCtrl = document.getElementById('compass-controls-card');
        if (compassCtrl) {
          compassCtrl.style.display = isNowVisible ? 'flex' : 'none';
        }
      } else if (toolType === 'protractor') {
        const isVisible = rulers.protractor.el.style.display !== 'none';
        rulers.protractor.el.style.display = isVisible ? 'none' : 'block';
        isNowVisible = !isVisible;
      } else if (toolType === 'template') {
        const isVisible = rulers.template.el.style.display !== 'none';
        rulers.template.el.style.display = isVisible ? 'none' : 'block';
        isNowVisible = !isVisible;
      }
      
      // Set active highlight on shelf card
      if (isNowVisible) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
      
      // Update dynamic description card
      const info = toolData[toolType];
      if (info) {
        const descName = document.getElementById('desc-tool-name');
        const descUsage = document.getElementById('desc-tool-usage');
        const descFact = document.getElementById('desc-tool-fact');
        
        if (descName) descName.textContent = info.name;
        if (descUsage) descUsage.textContent = info.usage;
        if (descFact) descFact.textContent = info.fact;
      }
    });
  });

  // Jangka Compass Radius Controls
  const sliderRadius = document.getElementById('slider-compass-radius');
  const valRadius = document.getElementById('val-compass-radius');
  if (sliderRadius && valRadius) {
    sliderRadius.addEventListener('input', () => {
      if (isDemoRunning) return;
      const radius = parseInt(sliderRadius.value);
      rulers.compass.radius = radius;
      valRadius.textContent = `${radius} px`;
      updateCompassVisual(radius);
      updateCompassTransform();
    });
  }

  // Jangka Draw Circle Button
  const btnCompassDraw = document.getElementById('btn-compass-draw');
  if (btnCompassDraw) {
    btnCompassDraw.addEventListener('click', () => {
      if (isDemoRunning) return;
      runCompassDrawAnimation(false); // 360 deg
    });
  }

  // Jangka Draw Arc Button
  const btnCompassDrawArc = document.getElementById('btn-compass-draw-arc');
  if (btnCompassDrawArc) {
    btnCompassDrawArc.addEventListener('click', () => {
      if (isDemoRunning) return;
      runCompassDrawAnimation(true); // 180 deg
    });
  }



  // Mode Selectors (Drag vs Draw)
  const btnDrag = document.getElementById('tool-mode-drag');
  const btnDraw = document.getElementById('tool-mode-draw');

  if (btnDrag && btnDraw) {
    btnDrag.addEventListener('click', () => {
      if (isDemoRunning) return;
      btnDrag.classList.add('active');
      btnDraw.classList.remove('active');
      drawMode = 'drag';
      canvas.style.cursor = 'crosshair';
    });

    btnDraw.addEventListener('click', () => {
      if (isDemoRunning) return;
      btnDraw.classList.add('active');
      btnDrag.classList.remove('active');
      drawMode = 'draw';
      canvas.style.cursor = 'pencil';
    });
  }

  // Grid Toggler
  const btnGrid = document.getElementById('board-toggle-grid');
  const gridGuide = document.getElementById('board-grid-guide');
  if (btnGrid && gridGuide) {
    btnGrid.addEventListener('click', () => {
      if (isDemoRunning) return;
      gridGuide.classList.toggle('visible');
      btnGrid.classList.toggle('active');
    });
  }

  // Clear Board
  const btnClear = document.getElementById('board-btn-clear');
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      if (isDemoRunning) return;
      if (confirm('Apakah Anda yakin ingin menghapus semua hasil gambar?')) {
        drawHistory = [];
        redrawCanvas();
      }
    });
  }

  // --- AUTOMATED DEMO RUNNER (NEW) ---
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  const captionEl = document.getElementById('demo-caption-overlay');

  const showCaption = (text) => {
    if (captionEl) {
      captionEl.textContent = text;
      captionEl.classList.add('active');
    }
  };

  const hideCaption = () => {
    if (captionEl) {
      captionEl.classList.remove('active');
    }
  };

  const animateMoveRuler = (key, targetX, targetY, targetRot, duration = 800) => {
    return new Promise(resolve => {
      const tri = rulers[key];
      const startX = tri.x !== undefined ? tri.x : 0;
      const startY = tri.y !== undefined ? tri.y : 0;
      const startYReal = key === 'tsquare' ? tri.y : startY;
      const startRot = tri.rotation !== undefined ? tri.rotation : 0;
      
      const startTime = performance.now();
      
      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = progress * (2 - progress); // Ease out
        
        if (key === 'tsquare') {
          tri.y = startYReal + (targetY - startYReal) * ease;
          tri.el.style.transform = `translate(0px, ${tri.y}px)`;
        } else {
          tri.x = startX + (targetX - startX) * ease;
          tri.y = startYReal + (targetY - startYReal) * ease;
          tri.rotation = startRot + (targetRot - startRot) * ease;
          
          if (key === 'compass') {
            updateCompassTransform();
          } else {
            tri.el.style.transform = `translate(${tri.x}px, ${tri.y}px) rotate(${tri.rotation}deg)`;
          }
        }
        
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      
      requestAnimationFrame(step);
    });
  };

  let isDemoRunning = false;

  const runTrianglesDemo = async () => {
    if (isDemoRunning) return;
    isDemoRunning = true;
    
    // Clear canvas
    drawHistory = [];
    redrawCanvas();
    
    // Setup visibilities
    rulers.tsquare.el.style.display = 'block';
    rulers.triangle45.el.style.display = 'block';
    rulers.triangle3060.el.style.display = 'block';
    rulers.compass.el.style.display = 'none';
    rulers.protractor.el.style.display = 'none';
    rulers.template.el.style.display = 'none';
    const compControls = document.getElementById('compass-controls-card');
    if (compControls) compControls.style.display = 'none';
    
    toolCards.forEach(c => {
      const t = c.getAttribute('data-tool');
      if (t === 'tsquare' || t === 'triangle-45' || t === 'triangle-30-60') c.classList.add('active');
      else c.classList.remove('active');
    });

    // Step 1: Slide T-Square
    showCaption("Langkah 1: Posisikan penggaris T-Square horizontal sebagai landasan utama.");
    await animateMoveRuler('tsquare', 0, 220, 0, 1000);
    await sleep(1500);

    // Step 2: Place Triangle 30-60 on T-Square
    showCaption("Langkah 2: Rapatkan penggaris segitiga 30°-60° di atas penggaris T-Square.");
    await animateMoveRuler('triangle3060', 60, 81.44, 0, 1000);
    await sleep(1500);

    // Step 3: Place Triangle 45 resting on 30-60's hypotenuse
    showCaption("Langkah 3: Tempatkan penggaris 45° bersandar pada hipotenusa (sisi miring) segitiga 30°-60°.");
    await animateMoveRuler('triangle45', 100, 30, 30, 1000);
    await sleep(1500);

    // Step 4: Draw first 75-degree line along 45-degree triangle edge
    showCaption("Langkah 4: Gambar garis miring pertama (sudut kombinasi 75°).");
    let steps = 15;
    let startPt = { x: 165, y: 140 };
    let endPt = { x: 200, y: 30 };
    for (let i = 1; i <= steps; i++) {
      const px = startPt.x + (endPt.x - startPt.x) * (i / steps);
      const py = startPt.y + (endPt.y - startPt.y) * (i / steps);
      const prevX = startPt.x + (endPt.x - startPt.x) * ((i-1) / steps);
      const prevY = startPt.y + (endPt.y - startPt.y) * ((i-1) / steps);
      drawHistory.push({ type: 'line', x1: prevX, y1: prevY, x2: px, y2: py, color: '#475569', width: 2 });
      redrawCanvas();
      await sleep(35);
    }
    await sleep(1500);

    // Step 5: Slide Triangle 45 down-right along the hypotenuse
    showCaption("Langkah 5: Geser penggaris 45° sepanjang sisi miring segitiga 30°-60°.");
    await animateMoveRuler('triangle45', 160, 64.6, 30, 1000);
    await sleep(1500);

    // Step 6: Draw second parallel 75-degree line
    showCaption("Langkah 6: Gambar garis sejajar miring kedua dengan sudut yang sama.");
    startPt = { x: 225, y: 175 };
    endPt = { x: 260, y: 65 };
    for (let i = 1; i <= steps; i++) {
      const px = startPt.x + (endPt.x - startPt.x) * (i / steps);
      const py = startPt.y + (endPt.y - startPt.y) * (i / steps);
      const prevX = startPt.x + (endPt.x - startPt.x) * ((i-1) / steps);
      const prevY = startPt.y + (endPt.y - startPt.y) * ((i-1) / steps);
      drawHistory.push({ type: 'line', x1: prevX, y1: prevY, x2: px, y2: py, color: '#475569', width: 2 });
      redrawCanvas();
      await sleep(35);
    }
    await sleep(1800);

    // Step 7: Complete
    showCaption("Selesai! Garis sejajar bersudut 75° berhasil dibuat dengan kombinasi dua penggaris.");
    rulers.triangle45.el.style.display = 'none';
    rulers.triangle3060.el.style.display = 'none';
    toolCards.forEach(c => {
      c.classList.remove('active');
    });
    const tSquareCard = document.querySelector('.tool-item-card[data-tool="tsquare"]');
    if (tSquareCard) tSquareCard.classList.add('active');
    await sleep(2000);
    
    hideCaption();
    isDemoRunning = false;
  };

  const runProtractorDemo = async () => {
    if (isDemoRunning) return;
    isDemoRunning = true;

    // Clear canvas
    drawHistory = [];
    redrawCanvas();

    // Setup visibilities
    rulers.tsquare.el.style.display = 'block';
    rulers.protractor.el.style.display = 'block';
    rulers.triangle45.el.style.display = 'none';
    rulers.triangle3060.el.style.display = 'none';
    rulers.compass.el.style.display = 'none';
    rulers.template.el.style.display = 'none';
    const compControls = document.getElementById('compass-controls-card');
    if (compControls) compControls.style.display = 'none';

    toolCards.forEach(c => {
      const t = c.getAttribute('data-tool');
      if (t === 'tsquare' || t === 'protractor') c.classList.add('active');
      else c.classList.remove('active');
    });

    // Step 1: Slide T-Square & draw base horizontal line
    showCaption("Langkah 1: Posisikan penggaris T-Square dan buat garis dasar horizontal.");
    await animateMoveRuler('tsquare', 0, 180, 0, 800);
    await sleep(800);
    
    let lx = 60;
    while(lx <= 280) {
      drawHistory.push({ type: 'line', x1: lx, y1: 180, x2: lx + 10, y2: 180, color: '#475569', width: 2 });
      redrawCanvas();
      lx += 10;
      await sleep(25);
    }
    await sleep(1500);

    // Step 2: Slide Protractor center to (170, 180)
    // Protractor center is at (100, 100) local.
    // So if center is at (170, 180), then protractor.x = 70, protractor.y = 80.
    showCaption("Langkah 2: Tempatkan pusat busur derajat tepat di ujung/titik sudut garis dasar.");
    await animateMoveRuler('protractor', 70, 80, 0, 1000);
    await sleep(1800);

    // Step 3: Highlight target angle (60 deg)
    showCaption("Langkah 3: Tentukan titik sudut yang diinginkan pada busur (contoh: 60°/120°).");
    drawHistory.push({ type: 'line', x1: 214, y1: 102, x2: 216, y2: 102, color: 'var(--color-orange)', width: 4 });
    redrawCanvas();
    await sleep(2000);

    // Step 4: Draw line from center to marked point
    showCaption("Langkah 4: Hubungkan titik pusat dengan titik sudut untuk membuat garis bersudut 60°.");
    const steps = 15;
    const startPt = { x: 170, y: 180 };
    const endPt = { x: 215, y: 102 };
    for (let i = 1; i <= steps; i++) {
      const px = startPt.x + (endPt.x - startPt.x) * (i / steps);
      const py = startPt.y + (endPt.y - startPt.y) * (i / steps);
      const prevX = startPt.x + (endPt.x - startPt.x) * ((i-1) / steps);
      const prevY = startPt.y + (endPt.y - startPt.y) * ((i-1) / steps);
      drawHistory.push({ type: 'line', x1: prevX, y1: prevY, x2: px, y2: py, color: '#475569', width: 2 });
      redrawCanvas();
      await sleep(35);
    }
    await sleep(1500);

    // Step 5: Hide protractor
    showCaption("Selesai! Garis bersudut 60° berhasil dibentuk secara akurat.");
    rulers.protractor.el.style.display = 'none';
    const protractorCard = document.querySelector('.tool-item-card[data-tool="protractor"]');
    if (protractorCard) protractorCard.classList.remove('active');
    await sleep(2000);

    hideCaption();
    isDemoRunning = false;
  };

  // Bind demo buttons
  const btnDemoTri = document.getElementById('btn-demo-triangles');
  if (btnDemoTri) {
    btnDemoTri.addEventListener('click', runTrianglesDemo);
  }

  const btnDemoProt = document.getElementById('btn-demo-protractor');
  if (btnDemoProt) {
    btnDemoProt.addEventListener('click', runProtractorDemo);
  }

  // Initialize all drag listeners
  initTSquareDrag();
  initDraggableRuler('triangle45', 200);
  initDraggableRuler('triangle3060', 138.56);
  initDraggableRuler('compass');
  initDraggableRuler('protractor');
  initDraggableRuler('template');

  // Trigger initial updates
  updateCompassVisual(60);
  updateCompassTransform();
  
  // Set T-Square default active styling
  const tSquareCard = document.querySelector('.tool-item-card[data-tool="tsquare"]');
  if (tSquareCard) tSquareCard.classList.add('active');

  setTimeout(resizeBoardCanvas, 100);
});
