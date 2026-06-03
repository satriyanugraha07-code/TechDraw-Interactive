// --- PROYEKSI ORTHOGONAL GLASS BOX SIMULATOR ---

document.addEventListener('DOMContentLoaded', () => {
  const viewport = document.querySelector('.projection-viewport');
  const glassBox = document.getElementById('projection-glass-box');
  
  if (!viewport || !glassBox) return;

  // Buttons
  const btn3D = document.getElementById('btn-proj-3d');
  const btnUnfold = document.getElementById('btn-proj-unfold');
  const btnEU = document.getElementById('btn-proj-eu');
  const btnUS = document.getElementById('btn-proj-us');

  // Info card texts
  const infoTitle = document.getElementById('projection-info-title');
  const infoDesc = document.getElementById('projection-info-desc');

  // Drag-to-rotate State
  let isDragging = false;
  let prevMouseX = 0;
  let prevMouseY = 0;
  let rotX = -20; // Default isometric rotation X
  let rotY = 35;  // Default isometric rotation Y
  let currentMode = '3d'; // '3d' or 'flat'
  let currentSystem = 'eu'; // 'eu' or 'us'

  // Descriptions for different states
  const descriptions = {
    eu: {
      title: "Proyeksi Eropa (Sudut Pertama / Kuadran I)",
      desc: `Sering dikenal sebagai <strong>proyeksi kuadran pertama</strong>. Objek diletakkan di antara pengamat dan bidang gambar.<br><br>
             <strong>Analoginya:</strong> Bayangkan Anda menyinari objek dengan senter, lalu bayangannya jatuh di dinding belakang objek tersebut.<br><br>
             <strong>Karakteristik Tata Letak (Flat):</strong>
             <br>• <strong>Pandangan Atas:</strong> Digambar di <strong>BAWAH</strong> Pandangan Depan.
             <br>• <strong>Pandangan Kanan:</strong> Digambar di sebelah <strong>KIRI</strong> Pandangan Depan.
             <br>• <strong>Pandangan Kiri:</strong> Digambar di sebelah <strong>KANAN</strong> Pandangan Depan.
             <br>• Posisi pandangan terbalik dari arah pandang pengamat.`
    },
    us: {
      title: "Proyeksi Amerika (Sudut Ketiga / Kuadran III)",
      desc: `Sering dikenal sebagai <strong>proyeksi kuadran ketiga</strong>. Bidang proyeksi transparan (kaca) diletakkan di antara pengamat dan objek.<br><br>
             <strong>Analoginya:</strong> Bayangkan Anda melihat objek melalui kaca jendela, dan gambar benda tersebut langsung ditempelkan pada kaca yang Anda lihat.<br><br>
             <strong>Karakteristik Tata Letak (Flat):</strong>
             <br>• <strong>Pandangan Atas:</strong> Digambar di <strong>ATAS</strong> Pandangan Depan.
             <br>• <strong>Pandangan Kanan:</strong> Digambar di sebelah <strong>KANAN</strong> Pandangan Depan.
             <br>• <strong>Pandangan Kiri:</strong> Digambar di sebelah <strong>KIRI</strong> Pandangan Depan.
             <br>• Posisi pandangan sama dengan arah pandang pengamat (lebih intuitif).`
    }
  };

  // --- MOUSE ROTATION (ONLY IN 3D MODE) ---
  viewport.addEventListener('pointerdown', (e) => {
    if (currentMode !== '3d') return;
    
    isDragging = true;
    viewport.setPointerCapture(e.pointerId);
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging || currentMode !== '3d') return;

    const deltaX = e.clientX - prevMouseX;
    const deltaY = e.clientY - prevMouseY;

    rotY += deltaX * 0.5;
    rotX -= deltaY * 0.5;

    // Limit X rotation to avoid gimbal lock (flipping upside down)
    rotX = Math.max(-80, Math.min(80, rotX));

    glassBox.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;

    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
  });

  const stopDrag = (e) => {
    if (isDragging) {
      isDragging = false;
      try { viewport.releasePointerCapture(e.pointerId); } catch(err) {}
    }
  };
  viewport.addEventListener('pointerup', stopDrag);
  viewport.addEventListener('pointercancel', stopDrag);


  // --- VIEW MODE MANAGEMENT ---
  const applyViewState = () => {
    if (currentMode === '3d') {
      // 3D Mode
      glassBox.className = 'glass-box-container state-3d';
      // Reset to isometric angles
      rotX = -20;
      rotY = 35;
      glassBox.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      viewport.style.cursor = 'grab';
    } else {
      // Flat Unfolded Mode
      if (currentSystem === 'eu') {
        glassBox.className = 'glass-box-container state-unfolded-eu';
      } else {
        glassBox.className = 'glass-box-container state-unfolded-us';
      }
      // Force flat camera view
      glassBox.style.transform = `rotateX(0deg) rotateY(0deg) rotateZ(0deg)`;
      viewport.style.cursor = 'default';
    }
  };

  // --- BUTTON HANDLERS ---
  btn3D.addEventListener('click', () => {
    btn3D.classList.add('active');
    btnUnfold.classList.remove('active');
    currentMode = '3d';
    applyViewState();
  });

  btnUnfold.addEventListener('click', () => {
    btnUnfold.classList.add('active');
    btn3D.classList.remove('active');
    currentMode = 'flat';
    applyViewState();
  });

  btnEU.addEventListener('click', () => {
    btnEU.classList.add('active');
    btnUS.classList.remove('active');
    currentSystem = 'eu';
    
    // Update texts
    infoTitle.innerHTML = descriptions.eu.title;
    infoDesc.innerHTML = descriptions.eu.desc;

    applyViewState();
  });

  btnUS.addEventListener('click', () => {
    btnUS.classList.add('active');
    btnEU.classList.remove('active');
    currentSystem = 'us';

    // Update texts
    infoTitle.innerHTML = descriptions.us.title;
    infoDesc.innerHTML = descriptions.us.desc;

    applyViewState();
  });
});
