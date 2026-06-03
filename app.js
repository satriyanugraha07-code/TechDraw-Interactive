// --- DRAFT-LAB MAIN APP LOGIC ---

document.addEventListener('DOMContentLoaded', () => {
  // --- SPLASH INTRO SCREEN LOGIC ---
  const splashScreen = document.getElementById('splash-screen');
  if (splashScreen) {
    setTimeout(() => {
      splashScreen.classList.add('fade-out');
      setTimeout(() => {
        splashScreen.style.display = 'none';
      }, 800);
    }, 5000);
  }

  // --- SIDEBAR TOGGLE LOGIC ---
  const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
  const appContainer = document.querySelector('.app-container');
  if (sidebarToggleBtn && appContainer) {
    sidebarToggleBtn.addEventListener('click', () => {
      appContainer.classList.toggle('sidebar-collapsed');
      
      // Store state in localStorage
      const isCollapsed = appContainer.classList.contains('sidebar-collapsed');
      localStorage.setItem('draftlab_sidebar_collapsed', isCollapsed);
    });
    
    // Load state from localStorage on load
    const savedSidebarState = localStorage.getItem('draftlab_sidebar_collapsed');
    if (savedSidebarState === 'true') {
      appContainer.classList.add('sidebar-collapsed');
    }
  }

  // --- STATE MANAGEMENT ---
  const state = {
    activeTab: 'dashboard',
    progress: {
      tools: false,
      pencils: false,
      lines: false,
      etiket: false,
      projection: false,
      quiz: false
    },
    quiz: {
      questions: [
        {
          num: "Pertanyaan 1 dari 5",
          text: "Garis tebal kontinyu (Tipe A) dalam standardisasi gambar teknik ISO digunakan untuk...",
          options: [
            "Menyatakan garis sumbu dan silinder",
            "Menyatakan garis ukuran, arsir, dan garis bantu",
            "Menyatakan garis gambar nyata dan tepi objek yang terlihat langsung",
            "Menyatakan bagian benda terhalang atau tidak terlihat"
          ],
          correct: 2,
          feedback: "Benar! Garis tebal kontinyu (0.5 - 0.7 mm) digunakan khusus untuk garis benda nyata dan garis tepi gambar."
        },
        {
          num: "Pertanyaan 2 dari 5",
          text: "Pada sistem Proyeksi Eropa (Sudut Pertama), di manakah posisi Pandangan Atas (Top View) diletakkan relatif terhadap Pandangan Depan?",
          options: [
            "Di sebelah kanan pandangan depan",
            "Di sebelah kiri pandangan depan",
            "Di atas pandangan depan",
            "Di bawah pandangan depan"
          ],
          correct: 3,
          feedback: "Benar! Proyeksi Eropa memproyeksikan pandangan ke arah berlawanan, sehingga Pandangan Atas diletakkan di BAWAH Pandangan Depan."
        },
        {
          num: "Pertanyaan 3 dari 5",
          text: "Berapakah ukuran standar panjang untuk kepala gambar (etiket) menurut standar ISO?",
          options: [
            "180 mm",
            "210 mm",
            "150 mm",
            "297 mm"
          ],
          correct: 0,
          feedback: "Benar! Panjang standar etiket menurut ISO adalah 180 mm, sedangkan tingginya dapat bervariasi (biasanya 30 mm atau 40 mm)."
        },
        {
          num: "Pertanyaan 4 dari 5",
          text: "Jika Anda ingin menggambar garis sejajar bersudut 30 derajat menggunakan sepasang penggaris segitiga, sudut penggaris mana yang harus Anda gunakan?",
          options: [
            "Gunakan penggaris 45°-45°",
            "Gunakan sudut 30° pada penggaris 30°-60°",
            "Gunakan penggaris T-Square saja",
            "Gunakan sudut 60° pada penggaris 30°-60°"
          ],
          correct: 1,
          feedback: "Benar! Sudut 30 derajat diperoleh dengan memosisikan penggaris segitiga 30°-60° pada sudut lancip terkecilnya."
        },
        {
          num: "Pertanyaan 5 dari 5",
          text: "Dalam simbol proyeksi, jika lingkaran digambar di sebelah KANAN trapesium (dengan ujung kecil trapesium menghadap lingkaran), simbol ini menunjukkan proyeksi...",
          options: [
            "Proyeksi Amerika (Sudut Ketiga)",
            "Proyeksi Eropa (Sudut Pertama)",
            "Proyeksi Isometrik",
            "Proyeksi Aksonometri"
          ],
          correct: 0,
          feedback: "Benar! Dalam Proyeksi Amerika (Sudut Ketiga), arah pandang diletakkan searah dengan posisinya. Melihat dari kanan digambar di kanan, sehingga lingkaran berada di kanan trapesium dengan sisi kecil trapesium menghadap ke lingkaran."
        }
      ],
      currentQuestion: 0,
      score: 0,
      selectedAnswer: null,
      isAnswered: false
    }
  };

  // --- LOCAL STORAGE & PROGRESS LOGIC ---
  const loadProgress = () => {
    const saved = localStorage.getItem('draftlab_progress');
    if (saved) {
      try {
        state.progress = JSON.parse(saved);
      } catch (e) {
        console.error("Gagal memuat progress belajar", e);
      }
    }
    updateProgressUI();
  };

  const saveProgress = () => {
    localStorage.setItem('draftlab_progress', JSON.stringify(state.progress));
    updateProgressUI();
  };

  const updateProgressUI = () => {
    // Calculate percentage
    const keys = Object.keys(state.progress);
    const completedCount = keys.filter(k => state.progress[k]).length;
    const percentage = Math.round((completedCount / keys.length) * 100);

    // Update Progress Bar
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    if (progressBar && progressText) {
      progressBar.style.width = `${percentage}%`;
      progressText.textContent = `${percentage}%`;
    }

    // Update Badge Level
    const badgeLevel = document.getElementById('badge-level');
    if (badgeLevel) {
      if (percentage === 100) {
        badgeLevel.textContent = "Chief Draftsman";
      } else if (percentage >= 60) {
        badgeLevel.textContent = "Expert Draftsman";
      } else if (percentage >= 20) {
        badgeLevel.textContent = "Intermediate Draftsman";
      } else {
        badgeLevel.textContent = "Draftsman Apprentice";
      }
    }

    // Update Dashboard Cards status
    keys.forEach(key => {
      const card = document.querySelector(`.module-card[data-module="${key}"]`);
      if (card) {
        const statusSpan = card.querySelector('.module-status');
        if (state.progress[key]) {
          card.classList.add('completed');
          card.classList.remove('active-learning');
          if (statusSpan) statusSpan.textContent = "Selesai";
        } else {
          card.classList.remove('completed');
          if (key === 'tools' && !state.progress.tools) {
            card.classList.add('active-learning');
            if (statusSpan) statusSpan.textContent = "Sedang Dipelajari";
          } else {
            card.classList.remove('active-learning');
            if (statusSpan) statusSpan.textContent = "Belum Selesai";
          }
        }
      }
    });
  };

  // Complete a learning module
  window.completeModule = (moduleName) => {
    if (state.progress.hasOwnProperty(moduleName) && !state.progress[moduleName]) {
      state.progress[moduleName] = true;
      saveProgress();
    }
  };

  // --- SPA ROUTER ---
  const initNavigation = () => {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.app-section');
    const pageTitle = document.getElementById('current-page-title');

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.getAttribute('data-target');
        
        // Update active class on nav
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');

        // Update active section
        sections.forEach(sec => sec.classList.remove('active'));
        const targetSection = document.getElementById(target);
        if (targetSection) {
          targetSection.classList.add('active');
        }

        // Update title
        const titles = {
          dashboard: "Dashboard Utama",
          tools: "Papan Gambar Digital & Segitiga Berpasangan",
          pencils: "Laboratorium Pensil Gambar (Pencil Grade Lab)",
          lines: "Standardisasi Garis Gambar (ISO)",
          etiket: "Kepala Gambar (Etiket ISO)",
          projection: "Simulator Proyeksi Orthogonal",
          quiz: "Kuis Uji Kompetensi"
        };
        pageTitle.textContent = titles[target] || "DRAFT-LAB";
        state.activeTab = target;

        // Auto trigger size layout check for canvas and projection
        if (target === 'tools') {
          if (typeof window.resizeBoardCanvas === 'function') {
            setTimeout(window.resizeBoardCanvas, 100);
          }
          window.completeModule('tools'); // Learning by opening the tools board
        } else if (target === 'pencils') {
          if (typeof window.resizePencilCanvas === 'function') {
            setTimeout(window.resizePencilCanvas, 100);
          }
          window.completeModule('pencils');
        } else if (target === 'lines') {
          window.completeModule('lines');
        } else if (target === 'etiket') {
          window.completeModule('etiket');
        } else if (target === 'projection') {
          window.completeModule('projection');
        }
      });
    });

    // Make dashboard cards clickable
    const dashboardCards = document.querySelectorAll('.module-card');
    dashboardCards.forEach(card => {
      card.addEventListener('click', () => {
        const targetModule = card.getAttribute('data-module');
        const navItem = document.querySelector(`.nav-item[data-target="${targetModule}"]`);
        if (navItem) {
          navItem.click();
        }
      });
    });
  };

  // --- QUIZ GAME LOGIC ---
  const initQuiz = () => {
    const startView = document.getElementById('quiz-start-view');
    const playView = document.getElementById('quiz-play-view');
    const resultView = document.getElementById('quiz-result-view');
    
    const btnStart = document.getElementById('btn-start-quiz');
    const btnNext = document.getElementById('btn-next-question');
    const btnRetry = document.getElementById('btn-retry-quiz');

    const questionNum = document.getElementById('quiz-question-num');
    const questionText = document.getElementById('quiz-question-text');
    const optionsContainer = document.getElementById('quiz-options-container');
    const feedbackBox = document.getElementById('quiz-feedback-box');
    const scoreTracker = document.getElementById('quiz-score-tracker');

    const finalScore = document.getElementById('quiz-final-score');
    const resultTitle = document.getElementById('quiz-result-title');
    const resultDesc = document.getElementById('quiz-result-desc');
    const resultMedal = document.getElementById('quiz-result-medal');

    const resetQuizState = () => {
      state.quiz.currentQuestion = 0;
      state.quiz.score = 0;
      state.quiz.selectedAnswer = null;
      state.quiz.isAnswered = false;
    };

    const loadQuestion = () => {
      const qIndex = state.quiz.currentQuestion;
      const q = state.quiz.questions[qIndex];

      questionNum.textContent = q.num;
      questionText.textContent = q.text;
      scoreTracker.textContent = `Skor: ${state.quiz.score} / ${qIndex}`;

      // Reset feedback and button
      feedbackBox.classList.remove('visible', 'success', 'error');
      btnNext.disabled = true;
      state.quiz.isAnswered = false;
      state.quiz.selectedAnswer = null;

      // Populate options
      optionsContainer.innerHTML = '';
      q.options.forEach((opt, idx) => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.innerHTML = `
          <span class="quiz-option-letter">${String.fromCharCode(65 + idx)}</span>
          <span class="option-text">${opt}</span>
        `;
        button.addEventListener('click', () => selectOption(idx, button));
        optionsContainer.appendChild(button);
      });
    };

    const selectOption = (idx, buttonElement) => {
      if (state.quiz.isAnswered) return;

      state.quiz.selectedAnswer = idx;
      state.quiz.isAnswered = true;

      const q = state.quiz.questions[state.quiz.currentQuestion];
      const allButtons = optionsContainer.querySelectorAll('.quiz-option');

      if (idx === q.correct) {
        // Correct
        buttonElement.classList.add('correct');
        state.quiz.score++;
        feedbackBox.textContent = q.feedback;
        feedbackBox.className = "quiz-feedback visible success";
      } else {
        // Wrong
        buttonElement.classList.add('wrong');
        // Highlight correct option
        allButtons[q.correct].classList.add('correct');
        feedbackBox.textContent = `Salah. Jawaban yang benar adalah: ${String.fromCharCode(65 + q.correct)}. ${q.feedback}`;
        feedbackBox.className = "quiz-feedback visible error";
      }

      scoreTracker.textContent = `Skor: ${state.quiz.score} / ${state.quiz.currentQuestion + 1}`;
      btnNext.disabled = false;
    };

    btnStart.addEventListener('click', () => {
      resetQuizState();
      startView.style.display = 'none';
      playView.style.display = 'block';
      resultView.style.display = 'none';
      loadQuestion();
    });

    btnNext.addEventListener('click', () => {
      state.quiz.currentQuestion++;
      if (state.quiz.currentQuestion < state.quiz.questions.length) {
        loadQuestion();
      } else {
        // End of quiz
        showResults();
      }
    });

    btnRetry.addEventListener('click', () => {
      resetQuizState();
      startView.style.display = 'none';
      playView.style.display = 'block';
      resultView.style.display = 'none';
      loadQuestion();
    });

    const showResults = () => {
      playView.style.display = 'none';
      resultView.style.display = 'flex';

      const finalVal = Math.round((state.quiz.score / state.quiz.questions.length) * 100);
      finalScore.textContent = finalVal;

      if (finalVal === 100) {
        resultMedal.textContent = "🥇";
        resultTitle.textContent = "Luar Biasa! Chief Draftsman!";
        resultDesc.textContent = `Kamu menjawab semua ${state.quiz.questions.length} pertanyaan dengan benar! Sekarang kamu memegang tingkat kepangkatan tertinggi di DRAFT-LAB.`;
        window.completeModule('quiz');
      } else if (finalVal >= 80) {
        resultMedal.textContent = "🥈";
        resultTitle.textContent = "Kerja Bagus! Expert Draftsman!";
        resultDesc.textContent = `Kamu menjawab ${state.quiz.score} dari ${state.quiz.questions.length} pertanyaan dengan benar. Bagus sekali! Tingkatkan lagi untuk mencapai nilai sempurna.`;
        window.completeModule('quiz');
      } else if (finalVal >= 60) {
        resultMedal.textContent = "🥉";
        resultTitle.textContent = "Cukup Baik! Lulus!";
        resultDesc.textContent = `Kamu menjawab ${state.quiz.score} dari ${state.quiz.questions.length} pertanyaan dengan benar. Kamu lulus, tetapi masih ada ruang untuk perbaikan!`;
        window.completeModule('quiz');
      } else {
        resultMedal.textContent = "❌";
        resultTitle.textContent = "Coba Lagi!";
        resultDesc.textContent = `Kamu menjawab ${state.quiz.score} dari ${state.quiz.questions.length} pertanyaan dengan benar. Kamu belum lulus kuis. Silakan pelajari kembali modul-modul di papan gambar dan proyeksi lalu ulangi kuis!`;
      }
    };
  };

  // --- MANFAAT MINI DEMOS ---
  const initBenefitDemos = () => {
    const cardsContainer = document.getElementById('manfaat-cards-container');
    const demoBox = document.getElementById('manfaat-demo-box');
    if (!cardsContainer || !demoBox) return;

    const cards = cardsContainer.querySelectorAll('.manfaat-card');

    const demos = {
      ketelitian: {
        title: "Simulator Ketelitian & Toleransi Ukuran",
        html: `
          <p style="font-size: 0.85rem; color: var(--text-secondary); text-align: center; margin-bottom: 1rem;">
            Geser slider di bawah untuk mengatur <strong>toleransi kesalahan (presisi)</strong>. Lihat perbedaannya pada garis gambar nyata!
          </p>
          <div style="width: 100%; max-width: 400px; margin: 0 auto; display: flex; flex-direction: column; gap: 0.75rem;">
            <input type="range" min="1" max="5" value="1" class="range-slider" id="slider-precision">
            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-family: var(--font-mono); color: var(--text-muted);">
              <span>Toleransi Kasar (Kotor)</span>
              <span>Presisi Tinggi (Tipe ISO)</span>
            </div>
            
            <div style="background: #090e17; border: 1px solid var(--border-glass); padding: 1.25rem; border-radius: 8px; margin-top: 0.5rem; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100px; position: relative;">
              <svg width="100%" height="50" id="precision-svg" viewBox="0 0 300 50">
                <!-- Line dynamically drawn here -->
              </svg>
              <span id="precision-text" style="font-size: 0.8rem; color: var(--color-orange); font-family: var(--font-mono); margin-top: 0.5rem;">Toleransi: Kasar (± 2.5 mm)</span>
            </div>

            <!-- Dynamic Warning Box for manual line straightness -->
            <div id="precision-warning" style="margin-top: 0.5rem; font-size: 0.8rem; padding: 0.75rem; border-radius: 6px; text-align: left; line-height: 1.4; transition: var(--transition-smooth);">
              <!-- Populated by JS -->
            </div>
          </div>
        `,
        js: () => {
          const slider = document.getElementById('slider-precision');
          const svg = document.getElementById('precision-svg');
          const txt = document.getElementById('precision-text');
          const warning = document.getElementById('precision-warning');
          
          if (!slider || !svg || !txt || !warning) return;

          const updatePrecision = () => {
            const val = parseInt(slider.value);
            svg.innerHTML = '';
            
            if (val === 1) {
              // Wavy, double lines (shaky hand)
              svg.innerHTML = `
                <path d="M10,25 C30,10 70,35 120,20 C170,10 220,40 290,25" fill="none" stroke="#94a3b8" stroke-width="2.5" />
                <path d="M10,27 C35,14 68,32 121,23 C175,12 218,37 290,27" fill="none" stroke="#64748b" stroke-width="1.2" opacity="0.7" />
                <text x="150" y="45" fill="#fca5a5" font-size="9" text-anchor="middle" font-family="monospace">X Garis kotor & bergelombang</text>
              `;
              txt.textContent = "Toleransi: Kasar / Salah Alat (± 2.5 mm)";
              txt.style.color = "var(--color-red)";

              warning.innerHTML = `⚠️ <strong>PENTING:</strong> Toleransi umum gambar teknik manual <strong>wajib lurus sempurna!</strong> Garis kotor/bergelombang karena salah penggunaan alat seperti ini akan langsung <strong>dicoret (disalahkan)</strong> oleh guru/pemeriksa.`;
              warning.style.backgroundColor = "rgba(255, 59, 48, 0.1)";
              warning.style.border = "1px solid rgba(255, 59, 48, 0.25)";
              warning.style.color = "#fca5a5";
            } else if (val === 2) {
              svg.innerHTML = `
                <path d="M10,25 C50,20 120,30 200,23 L290,25" fill="none" stroke="#94a3b8" stroke-width="2" />
                <text x="150" y="45" fill="#fcd34d" font-size="9" text-anchor="middle" font-family="monospace">Garis agak melengkung</text>
              `;
              txt.textContent = "Toleransi: Sedang / Penggaris biasa (± 1.0 mm)";
              txt.style.color = "var(--color-orange)";

              warning.innerHTML = `⚠️ <strong>PERINGATAN:</strong> Garis melengkung tipis ini tidak presisi dan rawan <strong>dicoret/revisi</strong> karena tidak memenuhi standar toleransi kelurusan gambar teknik manual yang ketat.`;
              warning.style.backgroundColor = "rgba(255, 123, 0, 0.1)";
              warning.style.border = "1px solid rgba(255, 123, 0, 0.25)";
              warning.style.color = "#fcd34d";
            } else if (val === 3) {
              svg.innerHTML = `
                <line x1="10" y1="25" x2="290" y2="25" stroke="#e2e8f0" stroke-width="1.8" />
                <text x="150" y="45" fill="#cbd5e1" font-size="9" text-anchor="middle" font-family="monospace">Garis lurus standar</text>
              `;
              txt.textContent = "Toleransi: Standar Gambar Manual (± 0.5 mm)";
              txt.style.color = "white";

              warning.innerHTML = `✓ <strong>STANDAR:</strong> Garis lurus sempurna. Toleransi kelurusan standar manual terpenuhi dengan baik dan <strong>layak dikumpulkan (lulus penilaian)</strong>.`;
              warning.style.backgroundColor = "rgba(57, 255, 20, 0.05)";
              warning.style.border = "1px solid rgba(57, 255, 20, 0.15)";
              warning.style.color = "#cbd5e1";
            } else if (val === 4) {
              svg.innerHTML = `
                <line x1="10" y1="25" x2="290" y2="25" stroke="var(--color-cyan)" stroke-width="2" />
                <!-- Dimension lines -->
                <line x1="10" y1="12" x2="10" y2="38" stroke="var(--color-cyan)" stroke-width="0.8" />
                <line x1="290" y1="12" x2="290" y2="38" stroke="var(--color-cyan)" stroke-width="0.8" />
                <text x="150" y="43" fill="var(--color-cyan)" font-size="9" text-anchor="middle" font-family="monospace">Presisi dengan Penggaris Segitiga Set</text>
              `;
              txt.textContent = "Toleransi: Baik / Triangle Set (± 0.2 mm)";
              txt.style.color = "var(--color-cyan)";

              warning.innerHTML = `✓ <strong>SANGAT BAIK:</strong> Garis ditarik menggunakan segitiga berpasangan. Sangat lurus, presisi tinggi, dan dipastikan mendapat nilai maksimal dari guru.`;
              warning.style.backgroundColor = "rgba(0, 240, 255, 0.05)";
              warning.style.border = "1px solid rgba(0, 240, 255, 0.15)";
              warning.style.color = "var(--color-cyan)";
            } else {
              svg.innerHTML = `
                <!-- Perfectly straight glowing line with arrow dimensions -->
                <line x1="20" y1="25" x2="280" y2="25" stroke="var(--color-green)" stroke-width="2.5" filter="drop-shadow(0 0 4px rgba(57,255,20,0.5))"/>
                <line x1="20" y1="15" x2="20" y2="35" stroke="var(--color-green)" stroke-width="1" />
                <line x1="280" y1="15" x2="280" y2="35" stroke="var(--color-green)" stroke-width="1" />
                <!-- Arrows -->
                <path d="M20,25 L30,22 L30,28 Z" fill="var(--color-green)" />
                <path d="M280,25 L270,22 L270,28 Z" fill="var(--color-green)" />
                <text x="150" y="18" fill="var(--color-green)" font-size="10" font-family="monospace" text-anchor="middle" font-weight="bold">135.00 mm ± 0.05</text>
                <text x="150" y="45" fill="var(--color-green)" font-size="9" text-anchor="middle" font-family="monospace">✓ Standar ISO Presisi Tinggi</text>
              `;
              txt.textContent = "Toleransi: Sangat Presisi / Kalibrasi Industri (± 0.05 mm)";
              txt.style.color = "var(--color-green)";

              warning.innerHTML = `✓ <strong>PRESISI INDUSTRI:</strong> Nilai toleransi sangat ketat. Memenuhi standar sertifikasi ISO tertinggi untuk produksi manufaktur.`;
              warning.style.backgroundColor = "rgba(57, 255, 20, 0.08)";
              warning.style.border = "1px solid rgba(57, 255, 20, 0.2)";
              warning.style.color = "var(--color-green)";
            }
          };

          slider.addEventListener('input', updatePrecision);
          updatePrecision();
        }
      },
      bentuk: {
        title: "Simulator Proyeksi Bentuk Benda",
        html: `
          <p style="font-size: 0.85rem; color: var(--text-secondary); text-align: center; margin-bottom: 1rem;">
            Klik tombol pandangan atau klik langsung pada permukaan model 3D di bawah untuk melihat hasil proyeksi 2D-nya.
          </p>
          <div style="display: flex; gap: 0.5rem; justify-content: center; margin-bottom: 1rem;">
            <button class="board-btn active" id="btn-demo-front">Tampak Depan</button>
            <button class="board-btn" id="btn-demo-top">Tampak Atas</button>
            <button class="board-btn" id="btn-demo-side">Tampak Samping Kanan</button>
          </div>
          
          <div class="memahami-bentuk-grid">
            <!-- 3D Object View -->
            <div class="demo-3d-col">
              <span style="font-size: 0.65rem; color: var(--text-muted); font-family: var(--font-mono); display:block; margin-bottom: 0.75rem; text-transform: uppercase; letter-spacing: 1px; text-align: center;">Model 3D Benda (L-Block)</span>
              <svg width="180" height="180" id="demo-3d-svg" viewBox="0 0 200 200" style="overflow: visible;">
                <defs>
                  <marker id="arrow-head-orange" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-orange)" />
                  </marker>
                  <linearGradient id="face-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="rgba(30, 41, 59, 0.8)" />
                    <stop offset="100%" stop-color="rgba(15, 23, 42, 0.9)" />
                  </linearGradient>
                  <linearGradient id="highlight-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="rgba(0, 240, 255, 0.5)" />
                    <stop offset="100%" stop-color="rgba(0, 122, 255, 0.6)" />
                  </linearGradient>
                </defs>

                <!-- 3D Axes references (faint dashed lines) -->
                <line x1="100" y1="130" x2="100" y2="40" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 2" />
                <line x1="100" y1="130" x2="186" y2="180" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 2" />
                <line x1="100" y1="130" x2="14" y2="180" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 2" />

                <!-- Hidden/Back edges dotted (adds to technical drawing feel) -->
                <path d="M100,130 L100,100 M100,130 L152,160 M100,130 L48,160" stroke="rgba(0, 240, 255, 0.15)" stroke-dasharray="2 2" stroke-width="1" />
                <path d="M100,100 L152,130 M100,100 L48,100" stroke="rgba(0, 240, 255, 0.15)" stroke-dasharray="2 2" stroke-width="1" />

                <!-- Face 1: Top horizontal step (z=60) -->
                <polygon id="face-top-1" points="100,70 126,85 74,115 48,100" fill="url(#face-grad)" stroke="#475569" stroke-width="1.5" style="transition: var(--transition-smooth);" />
                
                <!-- Face 2: Bottom-right horizontal step (z=30) -->
                <polygon id="face-top-2" points="126,115 152,130 100,160 74,145" fill="url(#face-grad)" stroke="#475569" stroke-width="1.5" style="transition: var(--transition-smooth);" />
                
                <!-- Face 3: Inner vertical step (x=30) -->
                <polygon id="face-side-1" points="126,115 74,145 74,115 126,85" fill="url(#face-grad)" stroke="#475569" stroke-width="1.5" style="transition: var(--transition-smooth);" />
                
                <!-- Face 4: Right-most vertical face (x=60) -->
                <polygon id="face-side-2" points="152,160 100,190 100,160 152,130" fill="url(#face-grad)" stroke="#475569" stroke-width="1.5" style="transition: var(--transition-smooth);" />
                
                <!-- Face 5: Front L-profile (y=60) -->
                <polygon id="face-front" points="48,160 100,190 100,160 74,145 74,115 48,100" fill="url(#face-grad)" stroke="#475569" stroke-width="1.5" style="transition: var(--transition-smooth);" />

                <!-- Dynamic Arrow showing direction of view -->
                <g id="demo-3d-arrow" style="transition: var(--transition-smooth);"></g>
              </svg>
            </div>

            <!-- 2D Projection View -->
            <div class="demo-2d-col">
              <span style="font-size: 0.65rem; color: var(--text-muted); font-family: var(--font-mono); display:block; margin-bottom: 0.75rem; text-transform: uppercase; letter-spacing: 1px; text-align: center;">Hasil Proyeksi 2D</span>
              <svg width="100" height="100" id="demo-proj-svg" viewBox="0 0 100 100" style="background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.1); border-radius: 4px; margin-bottom: 0.75rem; overflow: visible;">
                <!-- Projection view here -->
              </svg>
              <div style="text-align: center; width: 100%;">
                <h5 id="demo-proj-title" style="color: var(--color-cyan); font-size: 0.95rem; margin-bottom: 0.35rem; font-weight: 600;">Tampak Depan</h5>
                <p id="demo-proj-desc" style="font-size: 0.75rem; color: var(--text-secondary); line-height: 1.4; text-align: left; margin: 0 auto; max-width: 250px;"></p>
              </div>
            </div>
          </div>
        `,
        js: () => {
          const btnFront = document.getElementById('btn-demo-front');
          const btnTop = document.getElementById('btn-demo-top');
          const btnSide = document.getElementById('btn-demo-side');
          const svgProj = document.getElementById('demo-proj-svg');
          const title = document.getElementById('demo-proj-title');
          const desc = document.getElementById('demo-proj-desc');

          // 3D faces
          const faceFront = document.getElementById('face-front');
          const faceTop1 = document.getElementById('face-top-1');
          const faceTop2 = document.getElementById('face-top-2');
          const faceSide1 = document.getElementById('face-side-1');
          const faceSide2 = document.getElementById('face-side-2');
          
          // Arrow group
          const arrowGroup = document.getElementById('demo-3d-arrow');

          if (!btnFront || !btnTop || !btnSide || !svgProj || !title || !desc || !faceFront) return;

          const setView = (view) => {
            [btnFront, btnTop, btnSide].forEach(b => b.classList.remove('active'));
            
            // Reset all 3D face highlights
            [faceFront, faceTop1, faceTop2, faceSide1, faceSide2].forEach(face => {
              face.setAttribute('fill', 'url(#face-grad)');
              face.setAttribute('stroke', '#475569');
              face.setAttribute('stroke-width', '1.5');
            });

            if (view === 'front') {
              btnFront.classList.add('active');
              
              // Highlight front face in 3D
              faceFront.setAttribute('fill', 'url(#highlight-grad)');
              faceFront.setAttribute('stroke', 'var(--color-cyan)');
              faceFront.setAttribute('stroke-width', '2.5');
              
              // Set front arrow pointing at front face from bottom-left
              arrowGroup.innerHTML = `
                <path d="M15,180 L35,168" stroke="var(--color-orange)" stroke-width="3" fill="none" marker-end="url(#arrow-head-orange)" />
                <text x="12" y="195" fill="var(--color-orange)" font-size="9" font-family="Space Mono" font-weight="bold">Arah Depan</text>
              `;

              // 2D projection
              svgProj.innerHTML = `<path d="M20,80 L80,80 L80,50 L50,50 L50,20 L20,20 Z" fill="none" stroke="var(--color-cyan)" stroke-width="3" />`;
              title.textContent = "Tampak Depan (Front View)";
              desc.textContent = "Menunjukkan bentuk utama benda yaitu profil L. Sudut pandang ini memberikan informasi tinggi total (60mm) dan lebar total (60mm) dari benda kerja.";
            } else if (view === 'top') {
              btnTop.classList.add('active');
              
              // Highlight top faces in 3D
              [faceTop1, faceTop2].forEach(face => {
                face.setAttribute('fill', 'url(#highlight-grad)');
                face.setAttribute('stroke', 'var(--color-cyan)');
                face.setAttribute('stroke-width', '2.5');
              });

              // Set top arrow pointing straight down
              arrowGroup.innerHTML = `
                <path d="M100,20 L100,45" stroke="var(--color-orange)" stroke-width="3" fill="none" marker-end="url(#arrow-head-orange)" />
                <text x="100" y="15" fill="var(--color-orange)" font-size="9" font-family="Space Mono" font-weight="bold" text-anchor="middle">Arah Atas</text>
              `;

              // 2D projection
              svgProj.innerHTML = `
                <rect x="20" y="20" width="60" height="60" fill="none" stroke="var(--color-cyan)" stroke-width="3" />
                <line x1="50" y1="20" x2="50" y2="80" stroke="var(--color-cyan)" stroke-width="3" />
              `;
              title.textContent = "Tampak Atas (Top View)";
              desc.textContent = "Melihat objek langsung dari atas. Menunjukkan dua bidang persegi yang terbagi di tengah. Memberikan info panjang total (60mm) dan kedalaman/ketebalan (60mm).";
            } else {
              btnSide.classList.add('active');
              
              // Highlight side faces in 3D
              [faceSide1, faceSide2].forEach(face => {
                face.setAttribute('fill', 'url(#highlight-grad)');
                face.setAttribute('stroke', 'var(--color-cyan)');
                face.setAttribute('stroke-width', '2.5');
              });

              // Set side arrow pointing at right face from bottom-right
              arrowGroup.innerHTML = `
                <path d="M185,180 L165,168" stroke="var(--color-orange)" stroke-width="3" fill="none" marker-end="url(#arrow-head-orange)" />
                <text x="188" y="195" fill="var(--color-orange)" font-size="9" font-family="Space Mono" font-weight="bold" text-anchor="end">Arah Samping</text>
              `;

              // 2D projection
              svgProj.innerHTML = `
                <rect x="20" y="20" width="60" height="60" fill="none" stroke="var(--color-cyan)" stroke-width="3" />
                <line x1="20" y1="50" x2="80" y2="50" stroke="var(--color-cyan)" stroke-width="3" />
              `;
              title.textContent = "Tampak Samping Kanan (Right View)";
              desc.textContent = "Melihat objek dari sisi samping kanan. Menunjukkan dua persegi secara vertikal (alas bawah dan punggung balok). Memberikan info tinggi total dan kedalaman.";
            }
          };

          // Attach click listeners to 3D polygons for interactive click-on-face
          faceFront.addEventListener('click', () => setView('front'));
          [faceTop1, faceTop2].forEach(face => face.addEventListener('click', () => setView('top')));
          [faceSide1, faceSide2].forEach(face => face.addEventListener('click', () => setView('side')));

          btnFront.addEventListener('click', () => setView('front'));
          btnTop.addEventListener('click', () => setView('top'));
          btnSide.addEventListener('click', () => setView('side'));
          
          setView('front'); // default
        }
      },
      cad: {
        title: "Perbandingan Gambar Manual vs CAD",
        html: `
          <p style="font-size: 0.85rem; color: var(--text-secondary); text-align: center; margin-bottom: 1rem;">
            Klik tombol di bawah untuk membandingkan goresan <strong>Papan Gambar Manual</strong> dengan <strong>Tampilan Layar CAD</strong>.
          </p>
          <div style="display: flex; gap: 0.5rem; justify-content: center; margin-bottom: 0.75rem;">
            <button class="board-btn active" id="btn-draw-manual">Drafting Board (Manual)</button>
            <button class="board-btn" id="btn-draw-cad">AutoCAD Screen (Digital)</button>
          </div>
          
          <div id="cad-demo-viewport" style="width: 100%; border: 1px solid var(--border-glass); border-radius: 8px; min-height: 130px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 1rem; transition: var(--transition-smooth);">
            <!-- Dynamic SVG representing board vs CAD screen -->
          </div>
        `,
        js: () => {
          const btnManual = document.getElementById('btn-draw-manual');
          const btnCAD = document.getElementById('btn-draw-cad');
          const viewport = document.getElementById('cad-demo-viewport');

          if (!btnManual || !btnCAD || !viewport) return;

          const setDrawMode = (mode) => {
            [btnManual, btnCAD].forEach(b => b.classList.remove('active'));
            
            if (mode === 'manual') {
              btnManual.classList.add('active');
              viewport.style.background = '#f1f5f9'; // Off-white drawing paper
              viewport.style.borderColor = '#94a3b8';
              viewport.innerHTML = `
                <svg width="220" height="80" viewBox="0 0 220 80">
                  <!-- Paper Grid -->
                  <line x1="0" y1="40" x2="220" y2="40" stroke="#cbd5e1" stroke-width="0.5" stroke-dasharray="2 2" />
                  <!-- Cylinder sketched in pencil (grayish solid lines) -->
                  <rect x="50" y="20" width="120" height="40" fill="none" stroke="#475569" stroke-width="2" />
                  <ellipse cx="50" cy="40" rx="10" ry="20" fill="none" stroke="#475569" stroke-width="2" />
                  <ellipse cx="170" cy="40" rx="10" ry="20" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="3 3" />
                  <!-- Axes line in red pencil -->
                  <line x1="30" y1="40" x2="190" y2="40" stroke="#f43f5e" stroke-width="1" stroke-dasharray="10 3 2 3" />
                  <text x="110" y="75" fill="#475569" font-size="8" font-family="sans-serif" text-anchor="middle">Arsir pensil & goresan tangan manual</text>
                </svg>
              `;
            } else {
              btnCAD.classList.add('active');
              viewport.style.background = '#090d16'; // CAD dark theme
              viewport.style.borderColor = 'var(--color-cyan)';
              viewport.innerHTML = `
                <svg width="220" height="80" viewBox="0 0 220 80">
                  <!-- Vector Grid -->
                  <rect x="0" y="0" width="220" height="80" fill="none" stroke="rgba(0, 240, 255, 0.05)" stroke-width="1" />
                  <line x1="0" y1="40" x2="220" y2="40" stroke="rgba(0, 240, 255, 0.15)" stroke-width="0.8" />
                  <line x1="110" y1="0" x2="110" y2="80" stroke="rgba(0, 240, 255, 0.15)" stroke-width="0.8" />
                  <!-- Cylinder rendered in CAD colors (green and yellow vectors) -->
                  <rect x="50" y="20" width="120" height="40" fill="none" stroke="#22c55e" stroke-width="2.5" />
                  <ellipse cx="50" cy="40" rx="10" ry="20" fill="none" stroke="#eab308" stroke-width="2" />
                  <ellipse cx="170" cy="40" rx="10" ry="20" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="4 4" />
                  <line x1="30" y1="40" x2="190" y2="40" stroke="#00f0ff" stroke-width="1" stroke-dasharray="12 4 2 4" />
                  <text x="110" y="75" fill="var(--color-cyan)" font-size="8" font-family="monospace" text-anchor="middle">Layar CAD: Render vektor presisi koordinat</text>
                </svg>
              `;
            }
          };

          btnManual.addEventListener('click', () => setDrawMode('manual'));
          btnCAD.addEventListener('click', () => setDrawMode('cad'));
          
          setDrawMode('manual');
        }
      },
      komunikasi: {
        title: "Simulasi Komunikasi Desain Industri",
        html: `
          <p style="font-size: 0.85rem; color: var(--text-secondary); text-align: center; margin-bottom: 1rem;">
            Simulasikan pengiriman desain ke operator mesin bubut / CNC di bengkel produksi:
          </p>
          <div style="display: flex; gap: 0.5rem; justify-content: center; margin-bottom: 0.75rem;">
            <button class="board-btn" id="btn-com-lisan" style="border-color: var(--color-orange); color: var(--color-orange);">Kirim Instruksi Lisan</button>
            <button class="board-btn" id="btn-com-gambar" style="border-color: var(--color-green); color: var(--color-green);">Kirim Gambar Teknik ISO</button>
          </div>
          
          <div id="com-demo-result" style="background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 1rem; text-align: center; min-height: 80px; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; line-height: 1.4;">
            <span style="color: var(--text-muted);">Pilih salah satu tombol di atas untuk mengirim desain...</span>
          </div>
        `,
        js: () => {
          const btnLisan = document.getElementById('btn-com-lisan');
          const btnGambar = document.getElementById('btn-com-gambar');
          const result = document.getElementById('com-demo-result');

          if (!btnLisan || !btnGambar || !result) return;

          btnLisan.addEventListener('click', () => {
            result.style.borderColor = "var(--color-red)";
            result.style.background = "rgba(255, 59, 48, 0.03)";
            result.innerHTML = `
              <p style="color: #fca5a5;">
                ❌ <strong>Lisan ("Buat Poros Bertingkat"):</strong> Operator membubut poros dengan ukuran tebakan sendiri. Ketika dicoba dipasang ke bearing, lubang kesempitan. <strong>Hasil: Poros rusak, waktu terbuang, produk cacat (Gagal QC)!</strong>
              </p>
            `;
          });

          btnGambar.addEventListener('click', () => {
            result.style.borderColor = "var(--color-green)";
            result.style.background = "rgba(57, 255, 20, 0.03)";
            result.innerHTML = `
              <p style="color: #a3e635;">
                ✓ <strong>Gambar Teknik ISO:</strong> Gambar menentukan poros dengan diameter 20mm toleransi h7 (+0/-0.021mm). Operator mengukur presisi dengan mikrometer. <strong>Hasil: Poros pas dengan bearing, komponen bekerja sempurna!</strong>
              </p>
            `;
          });
        }
      },
      pedoman: {
        title: "Interaksi Hotspot Blueprint Gambar Kerja",
        html: `
          <p style="font-size: 0.85rem; color: var(--text-secondary); text-align: center; margin-bottom: 0.5rem;">
            Klik hotspot lingkaran berwarna <strong style="color: var(--color-cyan)">cyan</strong> pada gambar baut di bawah untuk membaca spesifikasi teknisnya.
          </p>
          
          <div style="background: #090e17; border: 1px solid var(--border-glass); border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; align-items: center; gap: 1rem; min-height: 180px;">
            <svg width="240" height="80" viewBox="0 0 240 80">
              <!-- Threaded Bolt SVG -->
              <!-- Hex head -->
              <polygon points="10,20 30,10 30,70 10,60" fill="none" stroke="#64748b" stroke-width="1.5" />
              <line x1="30" y1="20" x2="10" y2="20" stroke="#64748b" stroke-width="1" />
              <line x1="30" y1="60" x2="10" y2="60" stroke="#64748b" stroke-width="1" />
              <!-- Shank -->
              <rect x="30" y="25" width="80" height="30" fill="none" stroke="#64748b" stroke-width="1.5" />
              <!-- Threaded area -->
              <rect x="110" y="25" width="90" height="30" fill="none" stroke="#64748b" stroke-width="1.5" />
              <path d="M110,25 L115,30 M115,25 L120,30 M120,25 L125,30 M125,25 L130,30 M130,25 L135,30 M135,25 L140,30 M140,25 L145,30 M145,25 L150,30 M150,25 L155,30 M155,25 L160,30 M160,25 L165,30 M165,25 L170,30 M170,25 L175,30 M175,25 L180,30 M180,25 L185,30 M185,25 L190,30 M190,25 L195,30 M195,25 L200,30" stroke="#64748b" stroke-width="1" />
              <path d="M110,55 L115,50 M115,55 L120,50 M120,55 L125,50 M125,55 L130,50 M130,55 L135,50 M135,55 L140,50 M140,55 L145,50 M145,55 L150,50 M150,55 L155,50 M155,55 L160,50 M160,55 L165,50 M165,55 L170,50 M170,55 L175,50 M175,55 L180,50 M180,55 L185,50 M185,55 L190,50 M190,55 L195,50 M195,55 L200,50" stroke="#64748b" stroke-width="1" />
              
              <!-- Hotspots -->
              <circle cx="20" cy="40" r="10" fill="rgba(0, 240, 255, 0.2)" stroke="var(--color-cyan)" stroke-width="1.5" class="demo-hotspot" data-info="hex" style="cursor:pointer;" />
              <circle cx="70" cy="40" r="10" fill="rgba(0, 240, 255, 0.2)" stroke="var(--color-cyan)" stroke-width="1.5" class="demo-hotspot" data-info="shank" style="cursor:pointer;" />
              <circle cx="150" cy="40" r="10" fill="rgba(0, 240, 255, 0.2)" stroke="var(--color-cyan)" stroke-width="1.5" class="demo-hotspot" data-info="thread" style="cursor:pointer;" />
            </svg>
            <div id="hotspot-info-text" style="font-size: 0.8rem; color: var(--color-cyan); font-family: var(--font-mono); text-align: center; font-weight: bold;">
              [Pilih salah satu lingkaran di atas]
            </div>
          </div>
        `,
        js: () => {
          const hotspots = document.querySelectorAll('.demo-hotspot');
          const infoText = document.getElementById('hotspot-info-text');

          if (!hotspots || !infoText) return;

          const data = {
            hex: "Kepala Baut: Standar Hexagonal Kunci 24 mm. Harus memiliki radius fillet sudut untuk menghindari patah.",
            shank: "Badan Baut: Diameter nominal 16 mm, panjang total grip bebas ulir 80 mm toleransi ± 0.2 mm.",
            thread: "Bagian Ulir: Tipe Ulir Metrik M16 dengan kisar ulir (pitch) 2.0 mm kelas kecocokan standar 6g."
          };

          hotspots.forEach(h => {
            h.addEventListener('click', () => {
              const key = h.getAttribute('data-info');
              infoText.textContent = data[key] || "";
              
              // Reset all colors, make clicked active
              hotspots.forEach(x => x.setAttribute('fill', 'rgba(0, 240, 255, 0.2)'));
              h.setAttribute('fill', 'rgba(57, 255, 20, 0.3)');
              h.setAttribute('stroke', 'var(--color-green)');
            });
          });
        }
      }
    };

    const activateBenefitTab = (benefitName) => {
      cards.forEach(c => c.classList.remove('active'));
      const activeCard = cardsContainer.querySelector(`[data-benefit="${benefitName}"]`);
      if (activeCard) activeCard.classList.add('active');

      const demo = demos[benefitName];
      if (demo) {
        demoBox.innerHTML = `
          <h4 style="color: var(--color-cyan); font-size: 1.05rem; margin-bottom: 0.75rem; text-align: center; text-transform: uppercase; font-family: var(--font-mono); font-weight: 700;">
            ${demo.title}
          </h4>
          ${demo.html}
        `;
        // Execute JS logic
        demo.js();
      }
    };

    cards.forEach(card => {
      card.addEventListener('click', () => {
        const benefit = card.getAttribute('data-benefit');
        activateBenefitTab(benefit);
      });
    });

    // Default load ketelitian
    activateBenefitTab('ketelitian');
  };


  // --- CASE STUDY DIMENSION SIMULATOR ---
  const initDimensionSimulator = () => {
    // Sliders
    const sLength = document.getElementById('slider-sim-length');
    const sHeight = document.getElementById('slider-sim-height');
    const sX = document.getElementById('slider-sim-x');
    const sY = document.getElementById('slider-sim-y');
    const sDia = document.getElementById('slider-sim-dia');
    const sDepth = document.getElementById('select-sim-depth');

    // Values labels
    const vLength = document.getElementById('val-sim-length');
    const vHeight = document.getElementById('val-sim-height');
    const vX = document.getElementById('val-sim-x');
    const vY = document.getElementById('val-sim-y');
    const vDia = document.getElementById('val-sim-dia');

    // SVG elements
    const svgRect = document.getElementById('sim-rect');
    const svgHole = document.getElementById('sim-hole');
    const questionMark = document.getElementById('sim-question-mark');
    const dimGroup = document.getElementById('sim-dimensions-lines');
    const conclusion = document.getElementById('sim-conclusion');

    if (!sLength || !svgRect) return;

    const drawArrow = (x1, y1, x2, y2) => {
      // Draw dimension line with double arrowheads
      // Arrow lengths
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = Math.sqrt(dx*dx + dy*dy);
      if (length < 15) return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="dim-line" />`;
      
      const ux = dx / length;
      const uy = dy / length;

      // Draw lines and path arrows
      const arrowSize = 6;
      const ax1 = x1 + ux * arrowSize;
      const ay1 = y1 + uy * arrowSize;
      const ax2 = x2 - ux * arrowSize;
      const ay2 = y2 - uy * arrowSize;

      // Paths
      const arrow1 = `M${x1},${y1} L${x1 + ux*arrowSize - uy*3},${y1 + uy*arrowSize + ux*3} L${x1 + ux*arrowSize + uy*3},${y1 + uy*arrowSize - ux*3} Z`;
      const arrow2 = `M${x2},${y2} L${x2 - ux*arrowSize - uy*3},${y2 - uy*arrowSize + ux*3} L${x2 - ux*arrowSize + uy*3},${y2 - uy*arrowSize - ux*3} Z`;

      return `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="dim-line" />
        <path d="${arrow1}" fill="var(--color-cyan)" />
        <path d="${arrow2}" fill="var(--color-cyan)" />
      `;
    };

    const updateSimulator = () => {
      const length = parseInt(sLength.value);
      const height = parseInt(sHeight.value);
      const x = parseInt(sX.value);
      const y = parseInt(sY.value);
      const dia = parseInt(sDia.value);
      const depth = sDepth.value;

      // Geometry configuration (shifted to center with margins)
      const offsetX = 45;
      const offsetY = 55;

      // Update basic block position and size
      svgRect.setAttribute('x', offsetX);
      svgRect.setAttribute('y', offsetY);
      svgRect.setAttribute('width', length);
      svgRect.setAttribute('height', height);

      // Hole calculations referenced to block
      const cx = offsetX + Math.max(15, Math.min(length - 15, x));
      const cy = offsetY + Math.max(15, Math.min(height - 15, y));
      svgHole.setAttribute('cx', cx);
      svgHole.setAttribute('cy', cy);
      svgHole.setAttribute('r', dia / 2);

      // Dynamically center the question mark inside the block
      questionMark.setAttribute('x', offsetX + length / 2);
      questionMark.setAttribute('y', offsetY + height / 2 + 15);

      // Reset dimensions inner HTML
      let dimHTML = '';

      // Unlocks tracker
      // STEP 1: Panjang Balok
      if (length > 100) {
        sHeight.disabled = false;
        vLength.innerHTML = `<span class="highlight-cyan">${length} mm</span>`;
        // Make rect outline solid resolved
        svgRect.className.baseVal = 'resolved-outline-mode';
        svgRect.removeAttribute('style');

        // Draw horizontal length dimension below the block
        const dimY = offsetY + height + 20;
        dimHTML += `
          <!-- Extension lines -->
          <line x1="${offsetX}" y1="${offsetY + height}" x2="${offsetX}" y2="${dimY + 5}" class="dim-line" opacity="0.4" />
          <line x1="${offsetX + length}" y1="${offsetY + height}" x2="${offsetX + length}" y2="${dimY + 5}" class="dim-line" opacity="0.4" />
          <!-- Dimension arrows -->
          ${drawArrow(offsetX, dimY, offsetX + length, dimY)}
          <text x="${offsetX + length/2}" y="${dimY - 4}" class="dim-text">${length} mm</text>
        `;
      } else {
        sHeight.disabled = true;
        vLength.textContent = "Ambigyu (?)";
        // Revert rect outline to vague
        svgRect.className.baseVal = 'vague-outline-mode';
        svgRect.removeAttribute('style');
      }

      // STEP 2: Tinggi Balok
      if (!sHeight.disabled && height > 50) {
        sX.disabled = false;
        vHeight.innerHTML = `<span class="highlight-cyan">${height} mm</span>`;

        // Draw vertical height dimension to the left (dimX = 18 leaves space, no clipping)
        const dimX = offsetX - 25;
        dimHTML += `
          <!-- Extension lines -->
          <line x1="${offsetX}" y1="${offsetY}" x2="${dimX - 5}" y2="${offsetY}" class="dim-line" opacity="0.4" />
          <line x1="${offsetX}" y1="${offsetY + height}" x2="${dimX - 5}" y2="${offsetY + height}" class="dim-line" opacity="0.4" />
          <!-- Dimension arrows -->
          ${drawArrow(dimX, offsetY + height, dimX, offsetY)}
          <text x="${dimX - 4}" y="${offsetY + height/2}" class="dim-text" transform="rotate(-90 ${dimX-4} ${offsetY+height/2})">${height} mm</text>
        `;
      } else {
        sX.disabled = true;
        vHeight.textContent = "Ambigyu (?)";
      }

      // STEP 3: Koordinat X Lubang
      if (!sX.disabled && x > 30) {
        sY.disabled = false;
        vX.innerHTML = `<span class="highlight-cyan">${x} mm</span>`;

        // Draw coordinate X centerline and extension
        // Placed ABOVE the block to completely avoid cluttering the Length dimension
        const dimY = offsetY - 20;
        dimHTML += `
          <!-- Center line horizontal -->
          <line x1="${cx - 15}" y1="${cy}" x2="${cx + 15}" y2="${cy}" stroke="var(--color-cyan)" stroke-width="0.8" stroke-dasharray="6 2 2 2" opacity="0.6" />
          <!-- Center line vertical -->
          <line x1="${cx}" y1="${cy - 15}" x2="${cx}" y2="${offsetY - 5}" stroke="var(--color-cyan)" stroke-width="0.8" stroke-dasharray="6 2 2 2" opacity="0.6" />
          
          <!-- Dimension from left to hole center above the block -->
          <line x1="${offsetX}" y1="${offsetY}" x2="${offsetX}" y2="${dimY - 5}" class="dim-line" opacity="0.4" />
          <line x1="${cx}" y1="${cy - 15}" x2="${cx}" y2="${dimY - 5}" class="dim-line" opacity="0.4" />
          ${drawArrow(offsetX, dimY, cx, dimY)}
          <text x="${offsetX + (cx - offsetX)/2}" y="${dimY - 4}" class="dim-text">x: ${x} mm</text>
        `;
      } else {
        sY.disabled = true;
        vX.textContent = "Ambigyu (?)";
      }

      // STEP 4: Koordinat Y Lubang
      if (!sY.disabled && y > 20) {
        sDia.disabled = false;
        vY.innerHTML = `<span class="highlight-cyan">${y} mm</span>`;

        // Draw Y centerline and Y dimension on the right side of the block
        const dimX = offsetX + length + 20;
        dimHTML += `
          <!-- Extension line to right from top edge -->
          <line x1="${offsetX + length}" y1="${offsetY}" x2="${dimX + 5}" y2="${offsetY}" class="dim-line" opacity="0.4" />
          <!-- Extension line to right from hole center -->
          <line x1="${cx + 15}" y1="${cy}" x2="${dimX + 5}" y2="${cy}" class="dim-line" opacity="0.4" />
          <!-- Center line horizontal extended to right -->
          <line x1="${cx - 15}" y1="${cy}" x2="${offsetX + length + 10}" y2="${cy}" stroke="var(--color-cyan)" stroke-width="0.8" stroke-dasharray="6 2 2 2" opacity="0.6" />
          <!-- Dimension arrows Y -->
          ${drawArrow(dimX, cy, dimX, offsetY)}
          <text x="${dimX + 4}" y="${offsetY + (cy - offsetY)/2}" class="dim-text" transform="rotate(90 ${dimX+4} ${offsetY+(cy-offsetY)/2})">y: ${y} mm</text>
        `;
      } else {
        sDia.disabled = true;
        vY.textContent = "Ambigyu (?)";
      }

      // STEP 5: Diameter & Depth (Step 6) merged note
      if (!sDia.disabled && dia > 10) {
        sDepth.disabled = false;
        vDia.innerHTML = `<span class="highlight-cyan">Ø ${dia} mm</span>`;
        // Make hole solid resolved
        svgHole.className.baseVal = 'resolved-outline-mode';
        svgHole.removeAttribute('style');
        questionMark.style.opacity = '0';

        // Draw diameter callout leader (at 45 degrees)
        const lx1 = cx + (dia/2) * 0.707;
        const ly1 = cy - (dia/2) * 0.707;
        const lx2 = cx + 25;
        const ly2 = cy - 25;

        // Depth text suffix (ISO standard representation integrated into leader text)
        let depthSuffix = '';
        if (depth === 'thru') {
          depthSuffix = ' THRU';
        } else if (depth === 'blind') {
          depthSuffix = ' ↧ 20';
        }

        dimHTML += `
          <line x1="${cx}" y1="${cy}" x2="${lx2}" y2="${ly2}" class="dim-line" stroke-dasharray="2 2" opacity="0.5" />
          <line x1="${lx1}" y1="${ly1}" x2="${lx2}" y2="${ly2}" class="dim-line" />
          <!-- Arrowhead pointing to hole boundary -->
          <polygon points="${lx1},${ly1} ${lx1 + 4},${ly1 + 2} ${lx1 + 2},${ly1 + 4}" fill="var(--color-cyan)" />
          <line x1="${lx2}" y1="${ly2}" x2="${lx2 + 35}" y2="${ly2}" class="dim-line" />
          <text x="${lx2 + 18}" y="${ly2 - 4}" class="dim-text">Ø ${dia}${depthSuffix}</text>
        `;
      } else {
        sDepth.disabled = true;
        vDia.textContent = "Ambigyu (?)";
        svgHole.className.baseVal = 'vague-outline-mode';
        svgHole.removeAttribute('style');
        questionMark.style.opacity = '0.4';
      }

      // STEP 6: Kedalaman Lubang (Conclusion trigger only, text is merged into the diameter leader)
      if (!sDepth.disabled && depth !== 'none') {
        conclusion.style.display = 'block';
      } else {
        conclusion.style.display = 'none';
      }

      dimGroup.innerHTML = dimHTML;
    };

    // Sliders listeners
    sLength.addEventListener('input', updateSimulator);
    sHeight.addEventListener('input', updateSimulator);
    sX.addEventListener('input', updateSimulator);
    sY.addEventListener('input', updateSimulator);
    sDia.addEventListener('input', updateSimulator);
    sDepth.addEventListener('change', updateSimulator);

    // Initial run
    updateSimulator();
  };


  // --- HISTORY TABBED SKETCHES ---
  const initHistoryTabs = () => {
    const tabs = document.querySelectorAll('.history-tab-btn');
    const svg = document.getElementById('blueprint-sketch-svg');
    const title = document.getElementById('sketch-era-title');
    const desc = document.getElementById('sketch-era-desc');

    if (!tabs.length || !svg || !title || !desc) return;

    const historyData = {
      kuno: {
        title: "Zaman Kuno (Perencanaan Bangunan)",
        desc: "Sejak masa Mesir, Yunani, dan Romawi kuno, rancangan gambar manual digunakan untuk memandu pembangunan struktur megah seperti piramida, kuil, dan jembatan air. Gambar kala itu dibuat langsung di tanah, batu, atau papirus dengan alat ukur sederhana.",
        svg: `
          <!-- Pyramids plan -->
          <!-- Grid lines -->
          <line x1="20" y1="20" x2="380" y2="20" class="blueprint-grid-helper" />
          <line x1="20" y1="180" x2="380" y2="180" class="blueprint-grid-helper" />
          <line x1="200" y1="10" x2="200" y2="190" class="blueprint-grid-helper" />
          
          <!-- Pyramid sketch -->
          <polygon points="200,40 100,150 300,150" class="blueprint-stroke" stroke-width="2" />
          <line x1="200" y1="40" x2="200" y2="150" class="blueprint-stroke" stroke-dasharray="3 3" />
          <!-- Diagonal faces -->
          <line x1="200" y1="40" x2="160" y2="150" class="blueprint-stroke" opacity="0.5" />
          <line x1="200" y1="40" x2="240" y2="150" class="blueprint-stroke" opacity="0.5" />
          
          <!-- Ground stone grid -->
          <line x1="80" y1="150" x2="320" y2="150" class="blueprint-stroke" stroke-width="3" />
          <!-- Annotations -->
          <text x="200" y="170" fill="var(--color-cyan)" font-size="10" font-family="monospace" text-anchor="middle">Rencana Proyeksi Piramida (Giza, Goresan Kisi)</text>
        `
      },
      renaisans: {
        title: "Masa Renaisans (Leonardo da Vinci)",
        desc: "Leonardo da Vinci meletakkan dasar ilustrasi mesin dengan visualisasi mekanika yang terperinci. Sketsanya menggunakan bayangan tiga dimensi kasar untuk mengomunikasikan rakitan roda gigi, katrol, pesawat, dan instrumen ilmiah.",
        svg: `
          <!-- Interlocking Gears sketch -->
          <!-- Axes -->
          <line x1="130" y1="100" x2="310" y2="100" class="blueprint-grid-helper" />
          <line x1="170" y1="40" x2="170" y2="160" class="blueprint-grid-helper" />
          <line x1="270" y1="40" x2="270" y2="160" class="blueprint-grid-helper" />
          
          <!-- Gear 1 (Left, Large) -->
          <circle cx="170" cy="100" r="40" class="blueprint-stroke" stroke-width="2" />
          <circle cx="170" cy="100" r="30" class="blueprint-stroke" stroke-dasharray="2 2" />
          <!-- Teeth Large -->
          <path d="M170,55 L170,60 M170,140 L170,145 M125,100 L130,100 M210,100 L215,100 M138,68 L142,72 M202,132 L206,136 M138,132 L142,128 M202,68 L206,64" class="blueprint-stroke" stroke-width="3" />
          
          <!-- Gear 2 (Right, Small) -->
          <circle cx="270" cy="100" r="28" class="blueprint-stroke" stroke-width="2" />
          <!-- Teeth Small -->
          <path d="M270,68 L270,72 M270,128 L270,132 M240,100 L244,100 M296,100 L300,100 M249,79 L252,82 M291,121 L294,124" class="blueprint-stroke" stroke-width="2.5" />
          
          <!-- Linkage arm -->
          <rect x="155" y="94" width="130" height="12" rx="4" class="blueprint-stroke" fill="rgba(0,0,0,0.3)" />
          <circle cx="170" cy="100" r="4" fill="var(--color-cyan)" />
          <circle cx="270" cy="100" r="4" fill="var(--color-cyan)" />
          
          <text x="200" y="180" fill="var(--color-cyan)" font-size="10" font-family="monospace" text-anchor="middle">Roda Gigi Sinkronisasi (Leonardo da Vinci, 1490)</text>
        `
      },
      revolusi: {
        title: "Revolusi Industri (Standardisasi Fabrikasi)",
        desc: "Era keemasan manufaktur massal. Ditemukannya metode proyeksi ortogonal standar oleh Gaspard Monge. Gambar teknik wajib mencantumkan ukuran toleransi presisi agar suku cadang mesin lokomotif dapat diproduksi secara terpisah namun pas dirakit.",
        svg: `
          <!-- Engine linkage plan -->
          <!-- Flywheel -->
          <circle cx="280" cy="100" r="45" class="blueprint-stroke" />
          <circle cx="280" cy="100" r="43" class="blueprint-stroke" stroke-dasharray="2 3" />
          <!-- Crank rod -->
          <line x1="160" y1="80" x2="250" y2="120" class="blueprint-stroke" stroke-width="2.5" />
          <circle cx="160" cy="80" r="5" fill="var(--color-cyan)" />
          <circle cx="250" cy="120" r="5" fill="var(--color-cyan)" />
          
          <!-- Slider Cylinder -->
          <rect x="50" y="60" width="80" height="40" class="blueprint-stroke" />
          <!-- Piston inside -->
          <rect x="80" y="65" width="40" height="30" class="blueprint-stroke" fill="rgba(0, 240, 255, 0.1)" />
          <line x1="120" y1="80" x2="160" y2="80" class="blueprint-stroke" stroke-width="3" />
          
          <!-- Dimension text -->
          <line x1="50" y1="50" x2="130" y2="50" stroke="var(--color-cyan)" stroke-width="0.8" />
          <path d="M50,50 L56,48 L56,52 Z M130,50 L124,48 L124,52 Z" fill="var(--color-cyan)" />
          <text x="90" y="44" fill="var(--color-cyan)" font-size="8" font-family="monospace" text-anchor="middle">80 mm</text>
          
          <text x="200" y="180" fill="var(--color-cyan)" font-size="10" font-family="monospace" text-anchor="middle">Sistem Piston Torak (Standardisasi Pabrik, 1850)</text>
        `
      },
      modern: {
        title: "Era Modern (Gambar Manual & CAD)",
        desc: "Saat ini, industri menggunakan Software CAD untuk perancangan. Namun logika manual seperti ketebalan garis, jenis proyeksi (Eropa/Amerika), tata letak etiket, dan cara pembacaan gambar mutlak berasal dari standar gambar teknik manual.",
        svg: `
          <!-- 3D Orthographic wireframe block with coordinates -->
          <!-- Isometric coordinate axes -->
          <line x1="200" y1="120" x2="200" y2="40" stroke="var(--color-green)" stroke-width="0.8" stroke-dasharray="4 4" />
          <line x1="200" y1="120" x2="320" y2="180" stroke="var(--color-green)" stroke-width="0.8" stroke-dasharray="4 4" />
          <line x1="200" y1="120" x2="80" y2="180" stroke="var(--color-green)" stroke-width="0.8" stroke-dasharray="4 4" />
          
          <!-- 3D block rendered as neon cyan vectors -->
          <!-- Front Face -->
          <polygon points="160,100 240,140 240,170 160,130" class="blueprint-stroke" stroke-width="2" fill="rgba(0,240,255,0.05)" />
          <!-- Top Face -->
          <polygon points="160,100 200,80 280,120 240,140" class="blueprint-stroke" stroke-width="2" fill="rgba(0,240,255,0.05)" />
          <!-- Right Face -->
          <polygon points="240,140 280,120 280,150 240,170" class="blueprint-stroke" stroke-width="2" fill="rgba(0,240,255,0.05)" />
          
          <!-- Dimension overlay callouts -->
          <line x1="280" y1="150" x2="295" y2="157" class="blueprint-stroke" stroke-width="0.8" />
          <line x1="240" y1="170" x2="255" y2="177" class="blueprint-stroke" stroke-width="0.8" />
          <line x1="252" y1="175" x2="292" y2="155" stroke="var(--color-cyan)" stroke-width="0.8" />
          <text x="278" y="175" fill="var(--color-cyan)" font-size="8" font-family="monospace">50.00</text>
          
          <text x="200" y="25" fill="var(--color-cyan)" font-size="10" font-family="monospace" text-anchor="middle">Pemodelan Vektor Koordinat 3D CAD</text>
        `
      }
    };

    const loadEra = (era) => {
      tabs.forEach(t => t.classList.remove('active'));
      const activeTab = document.querySelector(`.history-tab-btn[data-era="${era}"]`);
      if (activeTab) activeTab.classList.add('active');

      const data = historyData[era];
      if (data) {
        title.textContent = data.title;
        desc.innerHTML = data.desc;
        svg.innerHTML = data.svg;
      }
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const era = tab.getAttribute('data-era');
        loadEra(era);
      });
    });

    // Load default kuno
    loadEra('kuno');
  };


  // --- INITIALIZE APPLICATION ---
  loadProgress();
  initNavigation();
  initQuiz();
  initBenefitDemos();
  initDimensionSimulator();
  initHistoryTabs();
});

