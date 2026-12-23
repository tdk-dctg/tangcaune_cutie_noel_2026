(function () {
  if (typeof THREE === "undefined") {
    alert("Không tải được Three.js (three.min.js). Hãy kiểm tra file nằm cùng thư mục index.html.");
    return;
  }

  // ============================================================
  // UI & TOAST
  // ============================================================
  const container = document.getElementById("webglContainer");
  const reticleDot = document.getElementById("reticleDot");
  const reticlePrompt = document.getElementById("reticlePrompt");
  const toastBubble = document.getElementById("toastBubble");

  let toastTimer = null;
  function showToast(msg) {
    toastBubble.textContent = msg;
    toastBubble.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBubble.classList.remove("show"), 2600);
  }

  // ============================================================
  // AUDIO: NHẠC NOEL + TIẾNG BẾP LỬA
  // ============================================================
  const tracks = [
    { src: "nol.mp3", title: "NO_L MCKKKKEYYY" },
    { src: "Ariana Grande – Santa Tell Me.mp3", title: "Santa Tell Me - Ariana Grande" },
    { src: "Wxrdie - CẦN GÌ NÓI IU [feat. 2pillz] OFFICIAL MV.mp3", title: "CẦN GÌ NÓI IU - Wxrdie" },
    { src: "mistletoe.mp3", title: "Mistletoe - Justin TDK" }
  ];
  let trackIndex = 0;
  let musicPlaying = false;
  const bgMusic = document.getElementById("bgMusic");
  const musicBtn = document.getElementById("musicBtn");
  const nextTrackBtn = document.getElementById("nextTrackBtn");
  const fireSfxBtn = document.getElementById("fireSfxBtn");

  function updateMusicBtn() {
    musicBtn.textContent = musicPlaying
      ? "♫ " + tracks[trackIndex].title
      : "🎵 Bật nhạc Noel";
  }

  function playTrack(idx) {
    trackIndex = idx % tracks.length;
    bgMusic.src = encodeURI(tracks[trackIndex].src);
    bgMusic.volume = 0.55;
    bgMusic
      .play()
      .then(() => {
        musicPlaying = true;
        updateMusicBtn();
      })
      .catch(() => {
        musicPlaying = false;
        updateMusicBtn();
      });
  }

  bgMusic.addEventListener("ended", () => {
    playTrack(trackIndex + 1);
  });

  musicBtn.addEventListener("click", () => {
    if (!bgMusic.src) {
      playTrack(trackIndex);
      return;
    }
    if (musicPlaying) {
      bgMusic.pause();
      musicPlaying = false;
      updateMusicBtn();
    } else {
      bgMusic.play().then(() => {
        musicPlaying = true;
        updateMusicBtn();
      }).catch(() => { });
    }
  });

  nextTrackBtn.addEventListener("click", () => {
    playTrack(trackIndex + 1);
    showToast("🎵 Đang phát: " + tracks[trackIndex].title);
  });

  let audioCtx = null;
  let fireSoundOn = false;
  let fireNodes = null;
  let crackleInterval = null;

  function ensureAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => { });
    }
  }

  function startFireAudio() {
    ensureAudioCtx();
    if (!audioCtx || fireSoundOn) return;
    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const out = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      out[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = out[i];
      out[i] *= 2.4;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.14;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start();
    fireNodes = { src, gain };
    fireSoundOn = true;

    crackleInterval = setInterval(() => {
      if (!fireSoundOn || !audioCtx || Math.random() > 0.5) return;
      const dur = 0.02 + Math.random() * 0.03;
      const b = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
      const ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / ch.length) * 4);
      }
      const s = audioCtx.createBufferSource();
      s.buffer = b;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1200 + Math.random() * 2200;
      const g = audioCtx.createGain();
      g.gain.value = 0.04 + Math.random() * 0.05;
      s.connect(bp);
      bp.connect(g);
      g.connect(audioCtx.destination);
      s.start();
    }, 180);
  }

  function stopFireAudio() {
    fireSoundOn = false;
    clearInterval(crackleInterval);
    if (fireNodes) {
      try { fireNodes.src.stop(); } catch (_) { }
      fireNodes = null;
    }
  }

  fireSfxBtn.addEventListener("click", () => {
    if (fireSoundOn) {
      stopFireAudio();
      fireSfxBtn.textContent = "🔥 Lửa: Tắt";
    } else {
      startFireAudio();
      fireSfxBtn.textContent = "🔥 Lửa: Bật";
      showToast("🔥 Tiếng củi cháy tí tách ấm áp~");
    }
  });

  // ============================================================
  // MODALS
  // ============================================================
  const newspaperModal = document.getElementById("newspaperModal");
  const giftModal = document.getElementById("giftModal");
  const giftTitle = document.getElementById("giftTitle");
  const giftText = document.getElementById("giftText");

  const giftMessages = [
    {
      title: "🎁 Gói quà #1",
      text: "Chúc cậu đạt được 3200 SAT nheeeeee hehe!"
    },
    {
      title: "🎄 Gói quà #2",
      text: "Chúc mừng Giáng Sinh tqz nha! ✨"
    }
  ];
  let giftIdx = 0;

  function openGiftModal(idx) {
    if (typeof idx === "number") {
      giftIdx = idx % giftMessages.length;
    }
    giftTitle.textContent = giftMessages[giftIdx].title;
    giftText.textContent = giftMessages[giftIdx].text;
    giftModal.classList.add("open");
    giftIdx = (giftIdx + 1) % giftMessages.length;
  }

  document.getElementById("closeNewsBtn").addEventListener("click", () => newspaperModal.classList.remove("open"));
  newspaperModal.addEventListener("click", (e) => { if (e.target === newspaperModal) newspaperModal.classList.remove("open"); });
  document.getElementById("closeGiftBtn").addEventListener("click", () => giftModal.classList.remove("open"));
  const nextGiftBtn = document.getElementById("nextGiftBtn");
  if (nextGiftBtn) nextGiftBtn.addEventListener("click", () => openGiftModal(giftIdx));
  const closeGiftOkBtn = document.getElementById("closeGiftOkBtn");
  if (closeGiftOkBtn) closeGiftOkBtn.addEventListener("click", () => giftModal.classList.remove("open"));
  giftModal.addEventListener("click", (e) => { if (e.target === giftModal) giftModal.classList.remove("open"); });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      newspaperModal.classList.remove("open");
      giftModal.classList.remove("open");
    }
  });

  // ============================================================
  // PROCEDURAL TEXTURES (PBR Canvas Textures - siêu nhẹ, nét!)
  // ============================================================
  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeWoodTexture(baseHex, grainHex, planks, seed) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    const rand = mulberry32(seed || 42);
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 512, 512);

    const pH = 512 / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * pH;
      const shade = (rand() - 0.5) * 24;
      g.fillStyle = shade > 0 ? `rgba(255,215,175,${shade / 255})` : `rgba(0,0,0,${-shade / 200})`;
      g.fillRect(0, y, 512, pH);

      g.strokeStyle = grainHex;
      for (let i = 0; i < 28; i++) {
        g.globalAlpha = 0.08 + rand() * 0.14;
        g.lineWidth = 1 + rand() * 2;
        const gy = y + rand() * pH;
        g.beginPath();
        g.moveTo(0, gy);
        g.bezierCurveTo(170, gy + (rand() - 0.5) * 8, 340, gy + (rand() - 0.5) * 8, 512, gy + (rand() - 0.5) * 5);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = "rgba(10,5,3,0.5)";
      g.fillRect(0, y, 512, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeStoneTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    const rand = mulberry32(77);
    g.fillStyle = "#2b221e";
    g.fillRect(0, 0, 512, 512);

    const rows = 10;
    const rH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4 + Math.floor(rand() * 2);
      const offset = r % 2 === 0 ? 0 : 48;
      for (let k = -1; k <= cols; k++) {
        const bw = 512 / cols;
        const x = k * bw + offset;
        const y = r * rH;
        const v = 76 + Math.floor(rand() * 34);
        g.fillStyle = `rgb(${v + 12}, ${v + 2}, ${v - 6})`;
        g.fillRect(x + 4, y + 4, bw - 8, rH - 8);
        g.fillStyle = "rgba(255,220,185,0.08)";
        g.fillRect(x + 4, y + 4, bw - 8, 6);
        g.fillStyle = "rgba(0,0,0,0.22)";
        g.fillRect(x + 4, y + rH - 10, bw - 8, 6);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 2.2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeWallTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    const rand = mulberry32(101);
    g.fillStyle = "#4b352c";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 64; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(255,220,190,0.025)" : "rgba(0,0,0,0.035)";
      g.fillRect(i * 8, 0, 4, 512);
    }
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = rand() > 0.5 ? "rgba(255,230,200,0.02)" : "rgba(0,0,0,0.03)";
      g.fillRect(rand() * 512, rand() * 512, 3, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1.5);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRugTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 384;
    const g = c.getContext("2d");
    g.fillStyle = "#5c1a1f";
    g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "#c99b52";
    g.lineWidth = 14;
    g.strokeRect(20, 20, 472, 344);
    g.strokeStyle = "#8a2930";
    g.lineWidth = 6;
    g.strokeRect(42, 42, 428, 300);
    g.strokeStyle = "#dfba73";
    g.lineWidth = 3;
    g.strokeRect(58, 58, 396, 268);

    // Hoa văn thoi cổ điển giữa thảm
    g.fillStyle = "#7a2026";
    g.beginPath();
    g.moveTo(256, 98); g.lineTo(356, 192); g.lineTo(256, 286); g.lineTo(156, 192);
    g.closePath();
    g.fill();
    g.strokeStyle = "#dfba73";
    g.lineWidth = 4;
    g.stroke();

    g.fillStyle = "#c99b52";
    g.beginPath();
    g.arc(256, 192, 22, 0, Math.PI * 2);
    g.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePineBranchTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d");
    const rand = mulberry32(999);
    g.clearRect(0, 0, 256, 256);

    // Cuống cành gỗ ở giữa
    g.strokeStyle = "#3a2515";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(128, 250);
    g.lineTo(128, 24);
    g.stroke();

    // Từng đôi lá kim xanh dày đặc tự nhiên
    for (let y = 240; y >= 22; y -= 5) {
      const progress = (240 - y) / 218;
      const spread = (1 - progress * 0.65) * 98 + 18;
      const count = 4;
      for (let side of [-1, 1]) {
        for (let k = 0; k < count; k++) {
          const len = spread * (0.6 + rand() * 0.48);
          const angle = -Math.PI / 2 + side * (0.45 + rand() * 0.72);
          const ex = 128 + Math.cos(angle) * len;
          const ey = y + Math.sin(angle) * len * 0.72;
          const shade = rand();
          if (shade < 0.3) g.strokeStyle = "#0f3d23";
          else if (shade < 0.65) g.strokeStyle = "#1a5c35";
          else if (shade < 0.9) g.strokeStyle = "#267846";
          else g.strokeStyle = "#3b9659";
          g.lineWidth = 2.6 + rand() * 1.6;
          g.beginPath();
          g.moveTo(128 + side * 2, y);
          g.lineTo(ex, ey);
          g.stroke();
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeNewspaperTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 360;
    const g = c.getContext("2d");
    g.fillStyle = "#efe3cb";
    g.fillRect(0, 0, 512, 360);
    g.strokeStyle = "#c4b08e";
    g.lineWidth = 4;
    g.strokeRect(8, 8, 496, 344);

    g.fillStyle = "#2c2017";
    g.fillRect(26, 26, 460, 4);
    g.font = "bold 34px Georgia, serif";
    g.textAlign = "center";
    g.fillText("BÁO ĐÊM GIÁNG SINH", 256, 68);
    g.fillRect(26, 80, 460, 3);
    g.fillStyle = "#8a222b";
    g.font = "bold 18px sans-serif";
    g.fillText("SỐ ĐẶC BIỆT • ĐÊM GIÁNG SINH 24/12", 256, 108);

    // Giả lập cột chữ báo
    g.fillStyle = "#4d3e31";
    for (let col = 0; col < 2; col++) {
      const cx = 36 + col * 232;
      for (let line = 0; line < 11; line++) {
        g.fillRect(cx, 134 + line * 18, line === 10 ? 140 : 206, 6);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGlowTexture(innerColor) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, innerColor || "rgba(255,235,170,1)");
    grad.addColorStop(0.3, "rgba(255,195,95,0.45)");
    grad.addColorStop(1, "rgba(255,140,40,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  // ============================================================
  // THREE.JS SCENE, RENDERER & DOORS-STYLE CAMERA
  // ============================================================
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c0807);
  scene.fog = new THREE.FogExp2(0x160e0b, 0.048);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.08, 45);
  camera.position.set(0, 1.42, 2.38);

  const interactables = [];
  function registerInteractable(obj, meta) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactMeta = meta;
        interactables.push(child);
      }
    });
  }

  // ============================================================
  // ÁNH SÁNG ẤM ÁP TƯƠI SÁNG (THAM KHẢO ẢNH PHÒNG KHÁCH TRANG TRÍ NOEL)
  // ============================================================
  scene.fog = new THREE.FogExp2(0x2a1f19, 0.022);
  scene.background = new THREE.Color(0x241a15);

  const hemiLight = new THREE.HemisphereLight(0xfff1dc, 0x5c4230, 0.85);
  scene.add(hemiLight);

  // Đèn phòng khách ấm áp chiếu sáng rõ tường kem, vòng hoa & kệ gỗ
  const ceilingLight = new THREE.PointLight(0xffe1ba, 2.35, 14, 1.2);
  ceilingLight.position.set(0, 3.25, 0.7);
  ceilingLight.castShadow = true;
  ceilingLight.shadow.mapSize.set(1024, 1024);
  ceilingLight.shadow.bias = -0.001;
  scene.add(ceilingLight);

  // Ánh trăng xanh dịu hắt từ cửa sổ bên trái
  const moonLight = new THREE.SpotLight(0xa0c8ff, 1.8, 11, Math.PI / 3.6, 0.65, 1.3);
  moonLight.position.set(-3.15, 2.25, -3.1);
  moonLight.target.position.set(-1.1, 0.4, 0.6);
  scene.add(moonLight);
  scene.add(moonLight.target);

  // Ánh lửa cam bập bùng hắt từ lò sưởi (CAST SHADOWS!)
  const fireLight = new THREE.PointLight(0xff8c3b, 4.6, 9.5, 1.35);
  fireLight.position.set(-1.55, 0.68, -2.52);
  fireLight.castShadow = true;
  fireLight.shadow.mapSize.set(1024, 1024);
  fireLight.shadow.bias = -0.002;
  scene.add(fireLight);

  // Ánh sáng vàng ấm từ cây thông Noel
  const treeGlowLight = new THREE.PointLight(0xffd782, 3.2, 7.0, 1.45);
  treeGlowLight.position.set(0.82, 1.65, -1.75);
  scene.add(treeGlowLight);

  // ============================================================
  // PHÒNG KHÁCH 3D SÁNG ẤM (TƯỜNG KEM + PHÀO CHỈ + VÒNG HOA + KỆ GỖ)
  // ============================================================
  const floorTex = makeWoodTexture("#9e734e", "#69472c", 8, 11);
  floorTex.repeat.set(3, 3);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.55,
    metalness: 0.04
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.4), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe3d3be, roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.72 });
  const oakMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture("#a87a52", "#6e492c", 4, 21), roughness: 0.58 });

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.0), wallMat);
  backWall.position.set(0, 2.0, -3.55);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Len chân tường trắng kem thanh lịch
  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.2, 0.08), trimMat);
  backBaseboard.position.set(0, 0.1, -3.51);
  scene.add(backBaseboard);

  // Phào chỉ khung chữ nhật trang trí trên tường sau (giống ảnh tham khảo #1!)
  [-2.6, 0.0, 2.4].forEach((px) => {
    const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.95, 0.03), trimMat);
    panelFrame.position.set(px, 2.25, -3.535);
    scene.add(panelFrame);
    const panelInner = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.79, 0.035), wallMat);
    panelInner.position.set(px, 2.25, -3.532);
    scene.add(panelInner);
  });

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.0), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-4.5, 2.0, 0);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.0), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(4.5, 2.0, 0);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  // Trần nhà kem sáng + dầm gỗ sồi ấm
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xdccbb4, roughness: 0.92 });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.4), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.85;
  scene.add(ceiling);

  const beamMat = new THREE.MeshStandardMaterial({ color: 0x6e4a30, roughness: 0.72 });
  for (let bz = -2.4; bz <= 2.4; bz += 1.6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 0.18), beamMat);
    beam.position.set(0, 3.76, bz);
    scene.add(beam);
  }

  // Thảm lông kem ấm áp trải giữa phòng
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.022, 3.4),
    new THREE.MeshStandardMaterial({ color: 0xe6d9c5, roughness: 0.98 })
  );
  rug.position.set(-0.05, 0.011, -0.2);
  rug.receiveShadow = true;
  scene.add(rug);

  // ============================================================
  // KỆ GỖ TREO TƯỜNG TRÁI + ĐÈN NHÀ GỖ & CÂY XANH (tham khảo ảnh #1)
  // ============================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-3.2, 0, -2.25);
  scene.add(shelfGroup);
  // 2 giá đỡ sắt đen mảnh + 2 tấm gỗ sồi
  [1.75, 2.38].forEach((sy, sIdx) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.045, 0.28), oakMat);
    plank.position.set(0, sy, 0);
    plank.castShadow = true;
    shelfGroup.add(plank);
    // Đèn nến / nhà gỗ phát sáng mini trên kệ
    const miniHouse = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.18, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xf5ebd8, emissive: 0xffc86b, emissiveIntensity: 0.55 })
    );
    miniHouse.position.set(sIdx === 0 ? -0.32 : 0.28, sy + 0.11, 0.02);
    shelfGroup.add(miniHouse);
    // Chậu cây thông nhỏ xinh trên kệ
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0x9c5a3c, roughness: 0.8 }));
    pot.position.set(sIdx === 0 ? 0.34 : -0.28, sy + 0.07, 0);
    const miniPine = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0x1d5e37, roughness: 0.85 }));
    miniPine.position.set(sIdx === 0 ? 0.34 : -0.28, sy + 0.22, 0);
    shelfGroup.add(pot, miniPine);
  });

  // ============================================================
  // DÂY ĐÈN & BÔNG TUYẾT PHÁT SÁNG TREO TRÊN TƯỜNG (tham khảo ảnh #1)
  // ============================================================
  function addFairyString(x1, y1, z1, x2, y2, z2, count) {
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const sx = x1 + (x2 - x1) * u;
      const sz = z1 + (z2 - z1) * u;
      const sag = Math.sin(u * Math.PI) * 0.22;
      const sy = y1 + (y2 - y1) * u - sag;
      pts.push(new THREE.Vector3(sx, sy, sz));
      if (i > 0 && i < count) {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe6a6 })
        );
        bulb.position.set(sx, sy - 0.02, sz);
        scene.add(bulb);
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    scene.add(new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.005, 4, false),
      new THREE.MeshBasicMaterial({ color: 0x4f3b28 })
    ));
  }
  addFairyString(-4.1, 3.35, -3.45, -0.35, 3.35, -3.45, 16);
  addFairyString(-0.35, 3.35, -3.45, 3.6, 3.35, -3.45, 16);

  // ============================================================
  // CỬA SỔ ĐÊM TUYẾT RƠI 3D (BACK WALL LEFT: x = -3.35)
  // ============================================================
  const winGroup = new THREE.Group();
  winGroup.position.set(-3.32, 1.85, -3.49);
  scene.add(winGroup);

  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 256; skyCanvas.height = 384;
  const sk = skyCanvas.getContext("2d");
  const skG = sk.createLinearGradient(0, 0, 0, 384);
  skG.addColorStop(0, "#08102b");
  skG.addColorStop(0.6, "#162656");
  skG.addColorStop(1, "#2a3e78");
  sk.fillStyle = skG;
  sk.fillRect(0, 0, 256, 384);
  // Mặt trăng & quầng sáng
  const moonG = sk.createRadialGradient(184, 86, 6, 184, 86, 64);
  moonG.addColorStop(0, "rgba(255,248,214,1)");
  moonG.addColorStop(0.32, "rgba(200,224,255,0.3)");
  moonG.addColorStop(1, "rgba(200,224,255,0)");
  sk.fillStyle = moonG;
  sk.fillRect(100, 0, 156, 180);
  // Đồi tuyết xa
  sk.fillStyle = "#cde0f5";
  sk.beginPath();
  sk.ellipse(128, 392, 160, 74, 0, 0, Math.PI * 2);
  sk.fill();

  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 2.02),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyPlane.position.z = -0.02;
  winGroup.add(skyPlane);

  // Hạt tuyết rơi ngay ngoài kính cửa sổ
  const snowCount = 90;
  const snowGeo = new THREE.BufferGeometry();
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 1.28;
    snowPos[i * 3 + 1] = (Math.random() - 0.5) * 1.92;
    snowPos[i * 3 + 2] = 0.0;
  }
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.036, transparent: true, opacity: 0.9 })
  );
  winGroup.add(snowPoints);

  // Khung gỗ cửa sổ & đố chữ thập
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x45281a, roughness: 0.65 });
  const topF = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.14), frameMat);
  topF.position.set(0, 1.02, 0.04); winGroup.add(topF);
  const botF = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.12, 0.24), frameMat);
  botF.position.set(0, -1.02, 0.08); winGroup.add(botF);
  const lF = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.04, 0.14), frameMat);
  lF.position.set(-0.7, 0, 0.04); winGroup.add(lF);
  const rF = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.04, 0.14), frameMat);
  rF.position.set(0.7, 0, 0.04); winGroup.add(rF);
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.98, 0.07), frameMat);
  mullV.position.set(0, 0, 0.04); winGroup.add(mullV);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.05, 0.07), frameMat);
  mullH.position.set(0, 0.06, 0.04); winGroup.add(mullH);

  // Rèm đỏ nhung hai bên cửa sổ
  const curtainMat = new THREE.MeshStandardMaterial({ color: 0x6f1a22, roughness: 0.9 });
  [-0.82, 0.82].forEach((cx) => {
    const curt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.35, 12), curtainMat);
    curt.position.set(cx, 0.02, 0.14);
    winGroup.add(curt);
  });

  // ============================================================
  // LÒ SƯỞI TRẮNG KEM & VÒNG HOA GIÁNG SINH 3D (tham khảo ảnh #1)
  // ============================================================
  const fpGroup = new THREE.Group();
  fpGroup.position.set(-1.60, 0, -3.12);
  scene.add(fpGroup);

  const mantleWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4ede2, roughness: 0.65 });
  const mantelSurround = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.44, 0.62), mantleWhiteMat);
  mantelSurround.position.set(0, 0.72, 0);
  mantelSurround.castShadow = true;
  mantelSurround.receiveShadow = true;
  fpGroup.add(mantelSurround);

  // Kệ gỗ sồi / trắng phía trên lò sưởi
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.13, 0.82), mantleWhiteMat);
  mantel.position.set(0, 1.44, 0.08);
  mantel.castShadow = true;
  fpGroup.add(mantel);

  // Bệ đá dưới chân lò sưởi
  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.96), new THREE.MeshStandardMaterial({ color: 0xe6dcd0, roughness: 0.8 }));
  hearthBase.position.set(0, 0.07, 0.14);
  hearthBase.receiveShadow = true;
  fpGroup.add(hearthBase);

  // Vòng nguyệt quế Giáng Sinh lớn + nơ đỏ treo ngay trên lò sưởi!
  const wreathGroup = new THREE.Group();
  wreathGroup.position.set(0, 2.28, -0.34);
  const wreathRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.13, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0x1a5430, roughness: 0.88 })
  );
  wreathGroup.add(wreathRing);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const isBerry = i % 2 === 0;
    const deco = new THREE.Mesh(
      new THREE.SphereGeometry(isBerry ? 0.036 : 0.024, 8, 8),
      isBerry
        ? new THREE.MeshStandardMaterial({ color: 0xc92232, roughness: 0.35 })
        : new THREE.MeshBasicMaterial({ color: 0xffe49c })
    );
    deco.position.set(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.13);
    wreathGroup.add(deco);
  }
  // Nơ đỏ trên đỉnh vòng hoa
  const bowMat = new THREE.MeshStandardMaterial({ color: 0xb81d2c, roughness: 0.55 });
  const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), bowMat);
  bowL.rotation.z = Math.PI / 2.2; bowL.position.set(-0.12, 0.44, 0.14);
  const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), bowMat);
  bowR.rotation.z = -Math.PI / 2.2; bowR.position.set(0.12, 0.44, 0.14);
  wreathGroup.add(bowL, bowR);
  fpGroup.add(wreathGroup);

  // Dây thông trang trí (garland) + đèn vàng trên kệ lò sưởi
  for (let gx = -0.88; gx <= 0.88; gx += 0.14) {
    const tuft = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 8, 8),
      new THREE.MeshStandardMaterial({ color: Math.abs(gx) % 0.28 < 0.14 ? 0x1b5c34 : 0x144728, roughness: 0.9 })
    );
    tuft.position.set(gx, 1.50, 0.42);
    fpGroup.add(tuft);
    if (Math.random() > 0.35) {
      const mini = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe6a0 }));
      mini.position.set(gx, 1.52, 0.50);
      fpGroup.add(mini);
    }
  }

  // Đèn lồng & nến đỏ trang trí trên kệ lò sưởi
  [-0.58, -0.44].forEach((cx, i) => {
    const cRed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, i === 0 ? 0.20 : 0.15, 12),
      new THREE.MeshStandardMaterial({ color: 0xb81f2c, roughness: 0.45 })
    );
    cRed.position.set(cx, 1.58 + (i === 0 ? 0.03 : 0), 0.18);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.045, 6), new THREE.MeshBasicMaterial({ color: 0xffdf78 }));
    fl.position.set(cx, 1.70 + (i === 0 ? 0.05 : 0), 0.18);
    fpGroup.add(cRed, fl);
  });
  const lantern = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x2a2422, emissive: 0xffb85c, emissiveIntensity: 0.55, roughness: 0.4 })
  );
  lantern.position.set(0.56, 1.62, 0.18);
  fpGroup.add(lantern);

  // Hốc lò tối
  const firebox = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.92, 0.42), new THREE.MeshStandardMaterial({ color: 0x0b0706, roughness: 1.0 }));
  firebox.position.set(0, 0.62, 0.22);
  fpGroup.add(firebox);

  // Củi cháy & than hồng bên trong lò
  const logMat = new THREE.MeshStandardMaterial({ color: 0x2d1810, roughness: 0.95 });
  const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.72, 10), logMat);
  log1.rotation.z = Math.PI / 2;
  log1.rotation.y = 0.25;
  log1.position.set(0, 0.24, 0.34);
  fpGroup.add(log1);
  const log2 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.66, 10), logMat);
  log2.rotation.z = Math.PI / 2 + 0.18;
  log2.rotation.y = -0.35;
  log2.position.set(0.04, 0.32, 0.32);
  fpGroup.add(log2);

  // 3 lớp ngọn lửa 3D mềm mại sống động (dùng additive glow sprites thay vì hình nón cứng)
  const flameTexCore = makeGlowTexture("rgba(255, 248, 195, 1)");
  const flameTexMid = makeGlowTexture("rgba(255, 152, 48, 0.95)");
  const flameTexOuter = makeGlowTexture("rgba(255, 72, 18, 0.85)");
  const flameMeshes = [];
  const flameDefs = [
    { tex: flameTexOuter, x: 0, y: 0.50, z: 0.46, sx: 0.72, sy: 0.76 },
    { tex: flameTexMid, x: -0.11, y: 0.46, z: 0.48, sx: 0.48, sy: 0.58 },
    { tex: flameTexMid, x: 0.11, y: 0.47, z: 0.48, sx: 0.46, sy: 0.54 },
    { tex: flameTexCore, x: 0, y: 0.40, z: 0.50, sx: 0.38, sy: 0.46 }
  ];
  flameDefs.forEach((fd) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: fd.tex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sp.position.set(fd.x, fd.y, fd.z);
    sp.scale.set(fd.sx, fd.sy, 1);
    sp.userData.baseSx = fd.sx;
    sp.userData.baseSy = fd.sy;
    sp.userData.baseX = fd.x;
    fpGroup.add(sp);
    flameMeshes.push(sp);
  });

  // Tất Giáng Sinh treo trên lò sưởi
  [-0.52, 0, 0.52].forEach((sx, idx) => {
    const sockMat = new THREE.MeshStandardMaterial({ color: idx === 1 ? 0x1e603a : 0x9e212d, roughness: 0.85 });
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.07), sockMat);
    leg.position.set(sx, 1.17, 0.42);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.08, 0.09), new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.9 }));
    cuff.position.set(sx, 1.32, 0.42);
    fpGroup.add(leg, cuff);
  });

  // Hạt tàn lửa bay lên
  const emberCount = 28;
  const emberGeo = new THREE.BufferGeometry();
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 0.62;
    emberPos[i * 3 + 1] = 0.25 + Math.random() * 0.72;
    emberPos[i * 3 + 2] = 0.32 + Math.random() * 0.15;
  }
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  const embers = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({ color: 0xffc857, size: 0.032, transparent: true, opacity: 0.9 })
  );
  fpGroup.add(embers);

  // ============================================================
  // CÂY THÔNG NOEL 3D THỰC TẾ (x = 0.82, z = -2.35)
  // ============================================================
  const treeGroup = new THREE.Group();
  treeGroup.position.set(0.82, 0, -2.35);
  treeGroup.scale.setScalar(0.88);
  scene.add(treeGroup);

  // Váy phủ gốc cây thông màu kem
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.92, 0.035, 32),
    new THREE.MeshStandardMaterial({ color: 0xe6dac6, roughness: 0.95 })
  );
  skirt.position.y = 0.018;
  skirt.receiveShadow = true;
  treeGroup.add(skirt);

  // Thân cây gỗ thông
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.125, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.95 })
  );
  trunk.position.y = 0.275;
  trunk.castShadow = true;
  treeGroup.add(trunk);

  // Lõi cây thông tối nhẹ để tạo chiều sâu không bị hở nền
  const coreCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.86, 2.55, 16),
    new THREE.MeshStandardMaterial({ color: 0x0c301c, roughness: 0.92 })
  );
  coreCone.position.y = 1.62;
  coreCone.castShadow = true;
  treeGroup.add(coreCone);

  // Hàng trăm nhánh lá kim 3D xếp tầng xoắn ốc tự nhiên (dày tán phủ kín ruy băng & đèn)
  const branchTex = makePineBranchTexture();
  const branchMat = new THREE.MeshStandardMaterial({
    map: branchTex,
    alphaTest: 0.22,
    side: THREE.DoubleSide,
    roughness: 0.78
  });

  const rand = mulberry32(20261225);
  const treeLightBulbs = [];
  const tiers = 15;

  for (let t = 0; t < tiers; t++) {
    const p = t / (tiers - 1); // 0 đáy -> 1 đỉnh
    const y = 0.44 + p * 2.42;
    const radius = 1.12 * (1 - p * 0.86);
    const branchesInTier = Math.max(6, Math.floor(17 - p * 9));

    for (let b = 0; b < branchesInTier; b++) {
      const angle = (b / branchesInTier) * Math.PI * 2 + t * 0.62 + (rand() - 0.5) * 0.25;
      const bw = 0.52 + (1 - p) * 0.52;
      const bh = 0.58 + (1 - p) * 0.46;

      const plane = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), branchMat);
      const rPos = radius * (0.58 + rand() * 0.24);
      plane.position.set(
        Math.cos(angle) * rPos,
        y + (rand() - 0.5) * 0.08,
        Math.sin(angle) * rPos
      );
      plane.rotation.y = -angle + Math.PI / 2;
      plane.rotation.x = 0.62 + (1 - p) * 0.22 + (rand() - 0.5) * 0.12;
      plane.castShadow = false;
      treeGroup.add(plane);
    }

    // Dây đèn LED nổi bật ngay trên bề mặt tán lá thông
    const lightCount = Math.max(3, Math.floor(11 - p * 7));
    for (let l = 0; l < lightCount; l++) {
      const angle = (l / lightCount) * Math.PI * 2 + t * 0.85;
      const lr = radius * 0.96 + 0.03;
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), bulbMat);
      bulb.position.set(
        Math.cos(angle) * lr,
        y + (rand() - 0.5) * 0.10,
        Math.sin(angle) * lr
      );
      treeGroup.add(bulb);
      treeLightBulbs.push({ mesh: bulb, mat: bulbMat, phase: rand() * Math.PI * 2, speed: 2 + rand() * 2.5, idx: treeLightBulbs.length });
    }
  }

  // Dây ruy băng vàng lụa ôm quanh mặt ngoài tán cây thông (TubeGeometry 3D)
  const ribbonPts = [];
  for (let i = 0; i <= 100; i++) {
    const u = i / 100;
    const ang = u * Math.PI * 2 * 4.5;
    const y = 0.50 + u * 2.24;
    const r = (1.03 * (1 - u * 0.85)) + 0.03;
    ribbonPts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
  }
  const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPts);
  const ribbonMesh = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurve, 120, 0.015, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xe3b452, metalness: 0.65, roughness: 0.28 })
  );
  treeGroup.add(ribbonMesh);

  // Quả châu thủy tinh 3D sáng bóng nổi bật ngoài tán lá
  const orbColors = [0xb31f2b, 0xdba53b, 0xc7512e, 0xe8dfd1];
  for (let i = 0; i < 48; i++) {
    const p = 0.06 + rand() * 0.82;
    const y = 0.48 + p * 2.28;
    const r = 1.00 * (1 - p * 0.84) + 0.03;
    const angle = rand() * Math.PI * 2;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.056 + (1 - p) * 0.025, 16, 16),
      new THREE.MeshStandardMaterial({
        color: orbColors[i % orbColors.length],
        metalness: 0.82,
        roughness: 0.16
      })
    );
    orb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    treeGroup.add(orb);
  }

  // Ngôi sao 3D rực sáng trên đỉnh cây thông
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 0.22 : 0.09;
    const ang = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else starShape.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  starShape.closePath();
  const starMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: 0xffe478, emissive: 0xffc63b, emissiveIntensity: 1.5, metalness: 0.5, roughness: 0.2 })
  );
  starMesh.position.set(0, 3.06, -0.03);
  treeGroup.add(starMesh);

  const starGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeGlowTexture("rgba(255,235,140,0.95)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  starGlow.position.set(0, 3.06, 0.05);
  starGlow.scale.set(1.1, 1.1, 1);
  treeGroup.add(starGlow);

  // Chữ "TQZ" phát sáng trên đỉnh cây thông!
  const tqzCanvas = document.createElement("canvas");
  tqzCanvas.width = 256; tqzCanvas.height = 96;
  const tq = tqzCanvas.getContext("2d");
  tq.font = "bold 56px 'Playfair Display', Georgia, serif";
  tq.textAlign = "center";
  tq.textBaseline = "middle";
  tq.shadowColor = "rgba(255, 210, 90, 0.95)";
  tq.shadowBlur = 18;
  tq.fillStyle = "#fff4cc";
  tq.fillText("★ TQZ ★", 128, 48);
  const tqzTex = new THREE.CanvasTexture(tqzCanvas);
  tqzTex.colorSpace = THREE.SRGBColorSpace;
  const tqzSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tqzTex, transparent: true, depthWrite: false }));
  tqzSprite.position.set(0, 3.48, 0.06);
  tqzSprite.scale.set(1.05, 0.39, 1);
  treeGroup.add(tqzSprite);

  registerInteractable(treeGroup, { id: "tree", label: "✨ Đổi chế độ đèn cây thông" });

  // 6 hộp quà 3D bọc giấy đẹp dưới gốc cây
  const giftsGroup = new THREE.Group();
  const giftSpecs = [
    { x: 0.16, z: -1.86, w: 0.36, h: 0.28, d: 0.34, box: 0xa6232e, rib: 0xf0c975, ry: 0.25 },
    { x: 0.62, z: -1.58, w: 0.30, h: 0.24, d: 0.28, box: 0xd49a3b, rib: 0x8f1a24, ry: -0.2 },
    { x: 1.10, z: -1.68, w: 0.40, h: 0.30, d: 0.36, box: 0x1e5c3b, rib: 0xf6e6c8, ry: 0.18 },
    { x: 1.48, z: -2.02, w: 0.28, h: 0.26, d: 0.28, box: 0x7c2d3a, rib: 0xf0c975, ry: -0.35 }
  ];
  giftSpecs.forEach((gs) => {
    const g = new THREE.Group();
    g.position.set(gs.x, gs.h / 2, gs.z);
    g.rotation.y = gs.ry;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(gs.w, gs.h, gs.d),
      new THREE.MeshStandardMaterial({ color: gs.box, roughness: 0.55 })
    );
    box.castShadow = true;
    box.receiveShadow = true;
    g.add(box);
    const ribMat = new THREE.MeshStandardMaterial({ color: gs.rib, metalness: 0.45, roughness: 0.32 });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(gs.w + 0.015, gs.h + 0.012, 0.055), ribMat);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.055, gs.h + 0.012, gs.d + 0.015), ribMat);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 16), ribMat);
    bow.position.y = gs.h / 2 + 0.03;
    bow.rotation.x = Math.PI / 2;
    g.add(r1, r2, bow);
    giftsGroup.add(g);
  });
  scene.add(giftsGroup);
  registerInteractable(giftsGroup, { id: "gifts", label: "🎁 Mở lời chúc Giáng Sinh" });

  // ============================================================
  // TRANG TRÍ THÊM SÀN NHÀ: CÂY THÔNG MINI & ĐOÀN TÀU ĐỒ CHƠI CHẠY VÒNG QUANH
  // ============================================================
  function addMiniChristmasTree(x, z, scale) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale || 1);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: 0x8f2630, roughness: 0.65 })
    );
    pot.position.y = 0.12;
    pot.castShadow = true;
    g.add(pot);

    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x16522e, roughness: 0.85 });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x1f6b3d, roughness: 0.82 });
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.36 - i * 0.07, 0.42 - i * 0.05, 12),
        i % 2 === 0 ? pineMat1 : pineMat2
      );
      cone.position.y = 0.36 + i * 0.22;
      cone.castShadow = true;
      g.add(cone);

      // Đèn nhỏ & quả châu trên cây thông phụ
      for (let b = 0; b < 5; b++) {
        const ang = (b / 5) * Math.PI * 2 + i * 0.7;
        const br = (0.31 - i * 0.06);
        const deco = new THREE.Mesh(
          new THREE.SphereGeometry(0.026, 8, 8),
          b % 2 === 0
            ? new THREE.MeshBasicMaterial({ color: 0xffe599 })
            : new THREE.MeshStandardMaterial({ color: 0xc92634, metalness: 0.6, roughness: 0.25 })
        );
        deco.position.set(Math.cos(ang) * br, 0.28 + i * 0.22, Math.sin(ang) * br);
        g.add(deco);
      }
    }
    const topper = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.06, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe478 })
    );
    topper.position.y = 1.24;
    g.add(topper);

    scene.add(g);
  }

  // Thêm 3 cây thông mini ở các góc sàn để phòng ấm áp & đầy đặn hơn
  addMiniChristmasTree(-3.45, -1.65, 1.05);
  addMiniChristmasTree(-2.75, -0.35, 0.78);
  addMiniChristmasTree(3.15, -0.15, 0.92);

  // Mô hình đường ray & đoàn tàu Giáng Sinh chạy vòng quanh gốc cây thông!
  const trainCenter = { x: 0.82, z: -2.05 };
  const trackRadius = 1.18;
  const trackGroup = new THREE.Group();
  trackGroup.position.set(trainCenter.x, 0.015, trainCenter.z);
  scene.add(trackGroup);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x8b6c4e, metalness: 0.45, roughness: 0.45 });
  const outerRail = new THREE.Mesh(new THREE.TorusGeometry(trackRadius + 0.045, 0.01, 6, 48), railMat);
  outerRail.rotation.x = Math.PI / 2;
  const innerRail = new THREE.Mesh(new THREE.TorusGeometry(trackRadius - 0.045, 0.01, 6, 48), railMat);
  innerRail.rotation.x = Math.PI / 2;
  trackGroup.add(outerRail, innerRail);

  const tieMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.9 });
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.025), tieMat);
    tie.position.set(Math.cos(a) * trackRadius, -0.005, Math.sin(a) * trackRadius);
    tie.rotation.y = -a;
    trackGroup.add(tie);
  }

  function makeTrainCar(type) {
    const car = new THREE.Group();
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1d1d22, roughness: 0.5, metalness: 0.4 });
    [[-0.06, -0.07], [0.06, -0.07], [-0.06, 0.07], [0.06, 0.07]].forEach(([wx, wz]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 10), wheelMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.032, wz);
      car.add(wh);
    });

    if (type === "engine") {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.24), new THREE.MeshStandardMaterial({ color: 0x1b1b20, roughness: 0.5 }));
      base.position.y = 0.06;
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xa8202c, roughness: 0.4, metalness: 0.3 }));
      boiler.rotation.x = Math.PI / 2;
      boiler.position.set(0, 0.115, 0.03);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.09), new THREE.MeshStandardMaterial({ color: 0x8f1a24, roughness: 0.45 }));
      cab.position.set(0, 0.13, -0.075);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.02, 0.11), new THREE.MeshStandardMaterial({ color: 0xd9a84c, metalness: 0.6, roughness: 0.3 }));
      roof.position.set(0, 0.20, -0.075);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.08, 10), new THREE.MeshStandardMaterial({ color: 0x222228, roughness: 0.4 }));
      stack.position.set(0, 0.185, 0.085);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe89e }));
      lamp.position.set(0, 0.115, 0.118);
      car.add(base, boiler, cab, roof, stack, lamp);
    } else {
      const color = type === "red" ? 0xb52432 : 0x1d633c;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.20), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
      body.position.y = 0.09;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.018, 0.208), new THREE.MeshStandardMaterial({ color: 0xe8be64, metalness: 0.5, roughness: 0.3 }));
      trim.position.y = 0.138;
      // Quà nhỏ trên toa tàu
      const miniGift = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.07), new THREE.MeshStandardMaterial({ color: type === "red" ? 0x1d633c : 0xd49a3b, roughness: 0.45 }));
      miniGift.position.set(0, 0.165, 0);
      car.add(body, trim, miniGift);
    }
    return car;
  }

  const trainCars = [
    { mesh: makeTrainCar("engine"), offset: 0 },
    { mesh: makeTrainCar("green"), offset: -0.26 },
    { mesh: makeTrainCar("red"), offset: -0.50 }
  ];
  trainCars.forEach((tc) => trackGroup.add(tc.mesh));

  // ============================================================
  // TRANG TRÍ TƯỜNG 2 BÊN (VÒNG HOA, TRANH GIÁNG SINH, DÂY ĐÈN)
  // ============================================================
  function makeHolidayPosterTexture(line1, line2, bgHex, accentHex) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 320;
    const g = c.getContext("2d");
    g.fillStyle = bgHex;
    g.fillRect(0, 0, 256, 320);
    g.strokeStyle = accentHex;
    g.lineWidth = 8;
    g.strokeRect(18, 18, 220, 284);
    g.fillStyle = accentHex;
    g.font = "bold 30px Georgia, serif";
    g.textAlign = "center";
    g.fillText(line1, 128, 148);
    g.fillText(line2, 128, 192);
    g.font = "42px sans-serif";
    g.fillText("❄", 128, 88);
    g.fillText("🎄", 128, 258);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function addWallDecor(isLeft) {
    const x = isLeft ? -4.44 : 4.44;
    const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;

    // Vòng hoa thông treo tường bên
    const wG = new THREE.Group();
    wG.position.set(x, 2.25, -0.8);
    wG.rotation.y = rotY;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.10, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x195430, roughness: 0.88 })
    );
    wG.add(ring);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 8, 8),
        i % 2 === 0
          ? new THREE.MeshStandardMaterial({ color: 0xc92232, roughness: 0.35 })
          : new THREE.MeshBasicMaterial({ color: 0xffe49c })
      );
      d.position.set(Math.cos(a) * 0.37, Math.sin(a) * 0.37, 0.09);
      wG.add(d);
    }
    scene.add(wG);

    // Khung tranh Giáng Sinh treo tường bên
    const posterTex = isLeft
      ? makeHolidayPosterTexture("MERRY", "CHRISTMAS", "#6f1a22", "#f5d48a")
      : makeHolidayPosterTexture("WARM &", "COZY", "#18472e", "#f5d48a");
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 1.06, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x4f2e1d, roughness: 0.6 })
    );
    frame.position.set(x, 2.25, 0.75);
    frame.rotation.y = rotY;
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.74, 0.94),
      new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.75 })
    );
    art.position.set(x + (isLeft ? 0.028 : -0.028), 2.25, 0.75);
    art.rotation.y = rotY;
    scene.add(frame, art);

    // Dây đèn vàng ấm chạy dọc tường bên
    addFairyString(x + (isLeft ? 0.05 : -0.05), 3.30, -3.2, x + (isLeft ? 0.05 : -0.05), 3.30, 2.2, 18);
  }
  addWallDecor(true);
  addWallDecor(false);

  // ============================================================
  // TỦ KỆ & TIVI 3D (RIGHT: x = 2.75, z = -2.02)
  // ============================================================
  const tvUnit = new THREE.Group();
  tvUnit.position.set(2.75, 0, -2.05);
  tvUnit.rotation.y = -0.45;
  scene.add(tvUnit);

  const walnutMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture("#3e2417", "#1a0c06", 4, 55), roughness: 0.5 });
  const credenza = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.58, 0.56), walnutMat);
  credenza.position.y = 0.42;
  credenza.castShadow = true;
  credenza.receiveShadow = true;
  tvUnit.add(credenza);

  [-0.78, 0.78].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.46), walnutMat);
    leg.position.set(lx, 0.07, 0);
    tvUnit.add(leg);
  });

  // Đèn ngủ ấm cạnh TV
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 14), new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.5 }));
  lampBase.position.set(0.66, 0.83, -0.05);
  tvUnit.add(lampBase);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.18, 0.24, 18),
    new THREE.MeshStandardMaterial({ color: 0xf5d498, emissive: 0xffb357, emissiveIntensity: 0.85, roughness: 0.8 })
  );
  lampShade.position.set(0.66, 1.05, -0.05);
  tvUnit.add(lampShade);
  const lampLight = new THREE.PointLight(0xffc36e, 1.8, 4.2, 1.6);
  lampLight.position.set(0.66, 1.05, 0.08);
  tvUnit.add(lampLight);

  // TV Frame + Dynamic CanvasTexture Screen
  const tvBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.82, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x151519, roughness: 0.3, metalness: 0.5 })
  );
  tvBody.position.set(-0.1, 1.24, 0);
  tvBody.castShadow = true;
  tvUnit.add(tvBody);

  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.24), new THREE.MeshStandardMaterial({ color: 0x202026, roughness: 0.4 }));
  tvStand.position.set(-0.1, 0.77, 0);
  tvUnit.add(tvStand);

  const tvCanvas = document.createElement("canvas");
  tvCanvas.width = 512; tvCanvas.height = 304;
  const tvCtx = tvCanvas.getContext("2d");
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.74),
    new THREE.MeshBasicMaterial({ map: tvTex })
  );
  tvScreen.position.set(-0.1, 1.24, 0.032);
  tvUnit.add(tvScreen);
  registerInteractable(tvBody, { id: "tv", label: "📺 Bật / chuyển kênh Tivi" });
  registerInteractable(tvScreen, { id: "tv", label: "📺 Bật / chuyển kênh Tivi" });

  // Ánh sáng phản chiếu từ màn hình Tivi hắt ra kệ
  const tvBounceLight = new THREE.PointLight(0xffcf99, 1.35, 3.8, 1.6);
  tvBounceLight.position.set(-0.1, 1.24, 0.55);
  tvUnit.add(tvBounceLight);

  // ============================================================
  // TV SLIDESHOW & VIDEO THẬT CÓ TIẾNG (window.TV_PHOTOS)
  // Hỗ trợ cả ảnh (.jpg, .png...) VÀ video (.mp4, .webm, .mov...) mọi tỉ lệ khung!
  // ============================================================
  const tvSoundBtn = document.getElementById("tvSoundBtn");
  let tvSoundEnabled = true;

  const rawMedia = Array.isArray(window.TV_PHOTOS) ? window.TV_PHOTOS : [];
  const mediaItems = rawMedia.map((item) => {
    if (typeof item === "string") {
      const isVid = /\.(mp4|webm|mov|m4v|ogv)$/i.test(item);
      return { src: item, type: isVid ? "video" : "image" };
    }
    return item;
  });

  // Preload ảnh & giữ ĐÚNG THỨ TỰ như trong tv_photos.js!
  const loadedMedia = mediaItems.map((m) => {
    const entry = { type: "image", img: null, ready: false, src: m.src };
    const img = new Image();
    img.onload = () => {
      entry.img = img;
      entry.ready = true;
    };
    img.src = encodeURI(m.src);
    return entry;
  });
  let activeVideoEl = null;
  let activeMediaIdx = 0;
  let mediaStartTime = 0;
  let videoEnded = false;

  const tvVideo = document.createElement("video");
  tvVideo.playsInline = true;
  tvVideo.preload = "auto";
  tvVideo.muted = !tvSoundEnabled;
  tvVideo.volume = 0.85;
  tvVideo.addEventListener("ended", () => {
    videoEnded = true;
  });

  if (tvSoundBtn) {
    tvSoundBtn.addEventListener("click", () => {
      tvSoundEnabled = !tvSoundEnabled;
      tvVideo.muted = !tvSoundEnabled;
      tvSoundBtn.textContent = tvSoundEnabled ? "🔊 Tiếng TV: Bật" : "🔇 Tiếng TV: Tắt";
      if (tvSoundEnabled && activeVideoEl) {
        tvVideo.play().catch(() => {});
      }
    });
  }

  function startMediaAt(idx, tNow) {
    if (loadedMedia.length === 0) return;
    activeMediaIdx = idx % loadedMedia.length;
    mediaStartTime = tNow;
    videoEnded = false;
    const item = loadedMedia[activeMediaIdx];
    if (item.type === "video") {
      activeVideoEl = tvVideo;
      tvVideo.src = encodeURI(item.src);
      tvVideo.muted = !tvSoundEnabled;
      tvVideo.currentTime = 0;
      tvVideo.play().catch(() => {
        // Nếu trình duyệt chặn autoplay có tiếng thì tạm tắt tiếng để video vẫn chạy mượt
        tvVideo.muted = true;
        tvVideo.play().catch(() => {});
      });
    } else {
      activeVideoEl = null;
      tvVideo.pause();
    }
  }

  const SLIDE_DURATION = 4.2; // giây mỗi ảnh
  const FADE_DURATION = 0.7;

  function drawSmartFitMedia(ctx2d, el, iw, ih, w, h, alpha, zoom) {
    if (!el || !iw || !ih) return;
    const imgAspect = iw / ih;
    const boxAspect = w / h;

    ctx2d.save();
    ctx2d.globalAlpha = alpha;

    // 1. Nền cover-fit mờ dịu
    let bgW, bgH;
    if (imgAspect > boxAspect) {
      bgH = h * 1.12; bgW = bgH * imgAspect;
    } else {
      bgW = w * 1.12; bgH = bgW / imgAspect;
    }
    ctx2d.save();
    if (typeof ctx2d.filter === "string") {
      ctx2d.filter = "blur(16px) brightness(0.45)";
    }
    ctx2d.drawImage(el, (w - bgW) / 2, (h - bgH) / 2, bgW, bgH);
    ctx2d.restore();
    if (typeof ctx2d.filter !== "string") {
      ctx2d.fillStyle = "rgba(10, 6, 5, 0.55)";
      ctx2d.fillRect(0, 0, w, h);
    }

    // 2. Foreground contain-fit sắc nét (không méo ảnh/video!)
    let fgW, fgH;
    if (imgAspect > boxAspect) {
      fgW = w * 0.94 * zoom; fgH = fgW / imgAspect;
    } else {
      fgH = h * 0.90 * zoom; fgW = fgH * imgAspect;
    }
    const fgX = (w - fgW) / 2;
    const fgY = (h - fgH) / 2;

    ctx2d.shadowColor = "rgba(0,0,0,0.6)";
    ctx2d.shadowBlur = 16;
    ctx2d.drawImage(el, fgX, fgY, fgW, fgH);
    ctx2d.shadowBlur = 0;

    ctx2d.strokeStyle = "rgba(255, 232, 185, 0.4)";
    ctx2d.lineWidth = 2;
    ctx2d.strokeRect(fgX, fgY, fgW, fgH);

    ctx2d.restore();
  }

  let tvChannel = mediaItems.length > 0 ? 1 : 2;
  const tvChannelNames = [
    "Đang tắt",
    "Kênh 1: Ảnh Kỷ Niệm 📸",
    "Kênh 2: Phim Noel",
    "Kênh 3: Nhạc Live",
    "Kênh 4: Chúc mừng Giáng Sinh"
  ];
  function cycleTvChannel(forceOn) {
    tvChannel = forceOn && tvChannel === 0 ? (loadedMedia.length > 0 ? 1 : 2) : (tvChannel + 1) % 5;
    if (tvChannel !== 1) {
      activeVideoEl = null;
      tvVideo.pause();
    } else {
      mediaStartTime = 0;
    }
    showToast(tvChannel === 0 ? "📺 Đã tắt Tivi" : "📺 Chuyển sang " + tvChannelNames[tvChannel]);
  }

  function updateTvScreen(t) {
    const w = 512, h = 304;
    if (tvChannel === 0) {
      tvBounceLight.intensity = 0.08;
      tvCtx.fillStyle = "#0b0b0e";
      tvCtx.fillRect(0, 0, w, h);
    } else if (tvChannel === 1) {
      tvBounceLight.color.setHex(0xffd7a8);
      tvBounceLight.intensity = 1.45;
      tvCtx.fillStyle = "#0d0908";
      tvCtx.fillRect(0, 0, w, h);

      if (loadedMedia.length === 0) {
        tvCtx.fillStyle = "#ffeac2";
        tvCtx.font = "600 22px sans-serif";
        tvCtx.textAlign = "center";
        tvCtx.fillText("📸 Đang tải ảnh / video...", w / 2, h / 2 - 10);
        tvCtx.font = "16px sans-serif";
        tvCtx.fillStyle = "#d9b98c";
        tvCtx.fillText("Thêm .jpg/.png/.mp4 rồi chạy cap_nhat_anh_tv.bat", w / 2, h / 2 + 24);
      } else {
        if (mediaStartTime === 0) {
          startMediaAt(activeMediaIdx, t);
        }
        const cur = loadedMedia[activeMediaIdx % loadedMedia.length];
        const elapsed = t - mediaStartTime;

        if (cur.type === "video") {
          if (tvVideo.readyState >= 2) {
            drawSmartFitMedia(tvCtx, tvVideo, tvVideo.videoWidth, tvVideo.videoHeight, w, h, 1, 1);
          }
          if (videoEnded) {
            startMediaAt(activeMediaIdx + 1, t);
          }
        } else if (cur.ready && cur.img) {
          const zoom = 1.0 + Math.min(1, elapsed / SLIDE_DURATION) * 0.06;
          drawSmartFitMedia(tvCtx, cur.img, cur.img.naturalWidth, cur.img.naturalHeight, w, h, 1, zoom);
          if (loadedMedia.length > 1 && elapsed > SLIDE_DURATION - FADE_DURATION) {
            const nxt = loadedMedia[(activeMediaIdx + 1) % loadedMedia.length];
            if (nxt.ready && nxt.img) {
              const fadeAlpha = Math.min(1, (elapsed - (SLIDE_DURATION - FADE_DURATION)) / FADE_DURATION);
              drawSmartFitMedia(tvCtx, nxt.img, nxt.img.naturalWidth, nxt.img.naturalHeight, w, h, fadeAlpha, 1.0);
            }
          }
          if (elapsed >= SLIDE_DURATION) {
            startMediaAt(activeMediaIdx + 1, t);
          }
        } else if (elapsed > 1.5) {
          startMediaAt(activeMediaIdx + 1, t);
        }

        tvCtx.fillStyle = "rgba(10, 6, 5, 0.56)";
        tvCtx.fillRect(0, h - 30, w, 30);
        tvCtx.fillStyle = "#ffe9c4";
        tvCtx.font = "600 15px sans-serif";
        tvCtx.textAlign = "center";
        const icon = cur.type === "video" ? "🎥 Video" : "🎞️ Ảnh";
        tvCtx.fillText(`${icon} ${(activeMediaIdx % loadedMedia.length) + 1}/${loadedMedia.length}  •  Chúc mừng Giáng Sinh!`, w / 2, h - 10);
      }
    } else if (tvChannel === 2) {
      tvBounceLight.color.setHex(0x8bb6ff);
      tvBounceLight.intensity = 1.1;
      const g = tvCtx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0b193f"); g.addColorStop(1, "#2a4987");
      tvCtx.fillStyle = g; tvCtx.fillRect(0, 0, w, h);
      tvCtx.fillStyle = "#fff4bd"; tvCtx.beginPath(); tvCtx.arc(410, 82, 34, 0, Math.PI * 2); tvCtx.fill();
      const sx = ((t * 80) % (w + 140)) - 70;
      tvCtx.fillStyle = "#14182e";
      tvCtx.fillRect(sx, 86 + Math.sin(t * 3) * 10, 52, 16);
      tvCtx.fillStyle = "#e6f2ff"; tvCtx.fillRect(0, h - 62, w, 62);
      tvCtx.fillStyle = "#5c3420"; tvCtx.fillRect(92, h - 118, 86, 60);
      tvCtx.fillStyle = "#ffd366"; tvCtx.fillRect(122, h - 92, 24, 24);
      tvCtx.fillStyle = "rgba(0,0,0,0.5)"; tvCtx.fillRect(0, h - 40, w, 40);
      tvCtx.fillStyle = "#fff4d9"; tvCtx.font = "bold 21px sans-serif"; tvCtx.textAlign = "center";
      tvCtx.fillText("🎬 Phim: Đêm Tuyết Bình Yên", w / 2, h - 13);
    } else if (tvChannel === 3) {
      tvBounceLight.color.setHex(0xff9f66);
      tvBounceLight.intensity = 1.2;
      const g = tvCtx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#32111c"); g.addColorStop(1, "#140912");
      tvCtx.fillStyle = g; tvCtx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        const bh = 28 + Math.abs(Math.sin(t * 5 + i * 0.6)) * 90;
        tvCtx.fillStyle = i % 2 === 0 ? "#f5cb78" : "#d94e5a";
        tvCtx.fillRect(54 + i * 26, 200 - bh, 16, bh);
      }
      tvCtx.fillStyle = "#ffe9c4"; tvCtx.font = "bold 23px sans-serif"; tvCtx.textAlign = "center";
      tvCtx.fillText(musicPlaying ? "♫ " + tracks[trackIndex].title : "♫ Bấm nút nhạc để nghe cùng TV", w / 2, 256);
    } else {
      tvBounceLight.color.setHex(0xa8d4f0);
      tvBounceLight.intensity = 1.0;
      tvCtx.fillStyle = "#162d3d"; tvCtx.fillRect(0, 0, w, h);
      tvCtx.fillStyle = "#a62432"; tvCtx.fillRect(0, 0, w, 56);
      tvCtx.fillStyle = "#ffffff"; tvCtx.font = "bold 24px sans-serif"; tvCtx.textAlign = "center";
      tvCtx.fillText("🎄 CHÚC MỪNG GIÁNG SINH 🎄", w / 2, 36);
      tvCtx.fillStyle = "#ffeac2"; tvCtx.font = "bold 36px sans-serif";
      tvCtx.fillText("Merry Christmas!", w / 2, 148);
      tvCtx.font = "600 22px sans-serif";
      tvCtx.fillText("— TQZ & from tdk —", w / 2, 205);
    }
    tvTex.needsUpdate = true;
  }

  // ============================================================
  // CHIẾC BÀN GỖ 3D NGAY TRƯỚC MẶT NGƯỜI NGỒI (z = 0.88, top y = 0.68)
  // ============================================================
  const tableTopY = 0.68;
  const tableGroup = new THREE.Group();
  tableGroup.position.set(0, 0, 0.88);
  scene.add(tableGroup);

  const tableWoodMat = new THREE.MeshStandardMaterial({
    map: makeWoodTexture("#5c3522", "#261208", 5, 88),
    roughness: 0.42,
    metalness: 0.08
  });

  // Mặt bàn gỗ óc chó có viền
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.055, 0.82), tableWoodMat);
  tabletop.position.y = tableTopY - 0.0275;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  tableGroup.add(tabletop);

  // Yếm bàn dưới mặt
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.09, 0.64), tableWoodMat);
  apron.position.y = tableTopY - 0.095;
  tableGroup.add(apron);

  // 4 chân bàn gỗ 3D đứng chắc trên sàn y=0
  [[-0.66, -0.28], [0.66, -0.28], [-0.66, 0.28], [0.66, 0.28]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, tableTopY - 0.05, 10), tableWoodMat);
    leg.position.set(lx, (tableTopY - 0.05) / 2, lz);
    leg.castShadow = true;
    tableGroup.add(leg);
  });

  // Khăn trải bàn runner đỏ viền vàng
  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.008, 0.84),
    new THREE.MeshStandardMaterial({ color: 0x7d1c26, roughness: 0.92 })
  );
  runner.position.y = tableTopY + 0.004;
  runner.receiveShadow = true;
  tableGroup.add(runner);

  // --- ĐĨA BÁNH NGỌT 3D TRÊN BÀN (left: x = -0.46) ---
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(-0.46, tableTopY + 0.006, 0.04);
  tableGroup.add(cakeGroup);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.14, 0.022, 28),
    new THREE.MeshStandardMaterial({ color: 0xf4eee6, roughness: 0.25, metalness: 0.05 })
  );
  plate.position.y = 0.011;
  plate.castShadow = true;
  plate.receiveShadow = true;
  cakeGroup.add(plate);

  // 3 lát bánh khúc cây socola + kem trắng + dâu đỏ + bánh quy gừng
  const cakeSlices = [];
  const chocoMat = new THREE.MeshStandardMaterial({ color: 0x4b2617, roughness: 0.85 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff4e6, roughness: 0.65 });
  for (let i = 0; i < 3; i++) {
    const sl = new THREE.Group();
    sl.position.set(-0.075 + i * 0.056, 0.055, -0.01);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.068, 0.105), chocoMat);
    body.castShadow = true;
    const icing = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.018, 0.108), creamMat);
    icing.position.y = 0.04;
    sl.add(body, icing);
    if (i === 1) {
      const berry = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xc92232, roughness: 0.25 })
      );
      berry.position.y = 0.06;
      sl.add(berry);
    }
    cakeGroup.add(sl);
    cakeSlices.push(sl);
  }
  const cookie = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.016, 16),
    new THREE.MeshStandardMaterial({ color: 0xb86d35, roughness: 0.82 })
  );
  cookie.position.set(0.095, 0.028, 0.05);
  cookie.castShadow = true;
  cakeGroup.add(cookie);
  let cakeLeft = 4;

  registerInteractable(cakeGroup, { id: "cake", label: "🍰 Ăn bánh" });

  // --- CỐC CACAO NÓNG 3D (center-left: x = -0.10) ---
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.10, tableTopY + 0.006, -0.04);
  tableGroup.add(mugGroup);

  const mugMat = new THREE.MeshStandardMaterial({ color: 0xa62634, roughness: 0.28, metalness: 0.08 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.056, 0.115, 22), mugMat);
  mugBody.position.y = 0.058;
  mugBody.castShadow = true;
  mugGroup.add(mugBody);

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 10, 18, Math.PI * 1.15), mugMat);
  mugHandle.position.set(0.058, 0.058, 0);
  mugHandle.rotation.z = -Math.PI / 2;
  mugGroup.add(mugHandle);

  const cocoaTop = new THREE.Mesh(
    new THREE.CircleGeometry(0.054, 20),
    new THREE.MeshStandardMaterial({ color: 0x3b1d12, roughness: 0.2 })
  );
  cocoaTop.rotation.x = -Math.PI / 2;
  cocoaTop.position.y = 0.116;
  mugGroup.add(cocoaTop);

  // Kẹo marshmallow nổi trên cốc cacao
  [[-0.018, -0.01], [0.015, 0.012], [0.0, -0.024]].forEach(([mx, mz]) => {
    const mm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.022), new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.85 }));
    mm.position.set(mx, 0.122, mz);
    mugGroup.add(mm);
  });

  // Hơi nước ấm mềm mại bay lên từ cốc cacao
  const steamTex = makeGlowTexture("rgba(255, 248, 238, 0.6)");
  const steamSprites = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.26, depthWrite: false })
    );
    sp.position.set((Math.random() - 0.5) * 0.03, 0.16 + i * 0.06, 0);
    sp.scale.set(0.09, 0.12, 1);
    mugGroup.add(sp);
    steamSprites.push({ sp, phase: i * 1.4 });
  }
  registerInteractable(mugGroup, { id: "cocoa", label: "☕ Cacao" });

  // --- NẾN NHỎ ẤM ÁP TRÊN BÀN (center: x = 0.06, z = -0.22) ---
  const candleHolder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.036, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0xffd388, transparent: true, opacity: 0.55, roughness: 0.2 })
  );
  candleHolder.position.set(0.06, tableTopY + 0.034, -0.22);
  tableGroup.add(candleHolder);

  const candleFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.012, 0.038, 8),
    new THREE.MeshBasicMaterial({ color: 0xffdf78 })
  );
  candleFlame.position.set(0.06, tableTopY + 0.075, -0.22);
  tableGroup.add(candleFlame);

  const candleLight = new THREE.PointLight(0xffb454, 0.85, 2.2, 2);
  candleLight.position.set(0.06, tableTopY + 0.16, -0.22);
  tableGroup.add(candleLight);

  // --- TỜ BÁO 3D TRÊN BÀN (center-right: x = 0.28) ---
  const paperMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.014, 0.23),
    new THREE.MeshStandardMaterial({ map: makeNewspaperTexture(), roughness: 0.92 })
  );
  paperMesh.position.set(0.28, tableTopY + 0.014, 0.04);
  paperMesh.rotation.y = -0.24;
  paperMesh.castShadow = true;
  paperMesh.receiveShadow = true;
  tableGroup.add(paperMesh);
  registerInteractable(paperMesh, { id: "newspaper", label: "📰 Báo đêm Giáng Sinh" });

  // --- ĐIỀU KHIỂN TIVI 3D (right: x = 0.58) ---
  const remoteGroup = new THREE.Group();
  remoteGroup.position.set(0.58, tableTopY + 0.016, 0.02);
  remoteGroup.rotation.y = 0.3;
  const remoteBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.024, 0.19),
    new THREE.MeshStandardMaterial({ color: 0x1e1d22, roughness: 0.45, metalness: 0.2 })
  );
  remoteBody.castShadow = true;
  remoteGroup.add(remoteBody);
  const pwrBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.012, 10),
    new THREE.MeshBasicMaterial({ color: 0xe63946 })
  );
  pwrBtn.position.set(0, 0.014, -0.055);
  remoteGroup.add(pwrBtn);
  tableGroup.add(remoteGroup);
  registerInteractable(remoteGroup, { id: "remote", label: "📺 Bấm điều khiển Tivi" });

  // Tay vịn ghế bành 3D hai bên chỗ người ngồi
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x4b1d1b, roughness: 0.72 });
  [-0.58, 0.58].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.72), chairMat);
    arm.position.set(ax, 0.72, 1.88);
    scene.add(arm);
    const armTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.72, 12), chairMat);
    armTop.rotation.x = Math.PI / 2;
    armTop.position.set(ax, 0.83, 1.88);
    scene.add(armTop);
  });

  // ============================================================
  // ĐIỀU KHIỂN ĐÈN CÂY THÔNG & XỬ LÝ TƯƠNG TÁC
  // ============================================================
  let treeLightMode = 0;
  const treeLightNames = ["Vàng ấm cổ điển ✨", "Lễ hội lung linh 🎉", "Ánh nến dịu nhẹ 🕯️"];
  const cocoaSips = [
    "☕ Nhấp một ngụm cacao kẹo dẻo, ấm từ đầu tới chân!",
    "☕ Mùi socola nóng quyện với hương gỗ thông thật dễ chịu~",
    "☕ Ngoài kia tuyết rơi, còn ở đây ấm áp ghê!"
  ];
  let sipIdx = 0;

  function handleAction(id) {
    if (id === "tree") {
      treeLightMode = (treeLightMode + 1) % 3;
      showToast("🎄 Đèn cây thông: " + treeLightNames[treeLightMode]);
    } else if (id === "gifts") {
      openGiftModal(giftIdx);
    } else if (id === "tv" || id === "remote") {
      cycleTvChannel(false);
    } else if (id === "newspaper") {
      newspaperModal.classList.add("open");
    } else if (id === "cocoa") {
      showToast(cocoaSips[sipIdx % cocoaSips.length]);
      sipIdx++;
    } else if (id === "cake") {
      if (cakeLeft > 0) {
        if (cakeLeft === 4) {
          cookie.visible = false;
          showToast("🍪 Măm chiếc bánh quy gừng giòn tan thơm quế!");
        } else {
          const sl = cakeSlices[3 - cakeLeft];
          if (sl) sl.visible = false;
          showToast("🍰 Bánh khúc cây socola mềm béo ngon quá!");
        }
        cakeLeft--;
      } else {
        cakeLeft = 4;
        cookie.visible = true;
        cakeSlices.forEach((s) => (s.visible = true));
        showToast("✨ Đã bày thêm đĩa bánh mới nóng hổi!");
      }
    }
  }

  // --- HẠT BỤI VÀNG ẤM ÁP LƠ LỬNG TRONG PHÒNG (CINEMATIC ATMOSPHERE) ---
  const dustCount = 130;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeed = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 6.8;
    dustPos[i * 3 + 1] = 0.25 + Math.random() * 2.95;
    dustPos[i * 3 + 2] = -2.8 + Math.random() * 4.4;
    dustSeed[i] = Math.random() * Math.PI * 2;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustTex = makeGlowTexture("rgba(255, 224, 152, 0.95)");
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      map: dustTex,
      size: 0.048,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  scene.add(dustPoints);

  // ============================================================
  // CAMERA TỰ XOAY MƯỢT THEO CON TRỎ CHUỘT (KHÔNG CẦN KÉO THẢ!)
  // ============================================================
  const presets = {
    relaxed: { pos: new THREE.Vector3(0, 1.42, 2.38), yaw: -0.02, pitch: -0.09, fov: 58 },
    tree: { pos: new THREE.Vector3(0.55, 1.46, 0.95), yaw: -0.08, pitch: 0.05, fov: 52 },
    fire: { pos: new THREE.Vector3(-0.98, 1.15, 0.65), yaw: 0.16, pitch: -0.08, fov: 50 },
    tv: { pos: new THREE.Vector3(1.55, 1.32, 0.35), yaw: -0.44, pitch: -0.04, fov: 48 }
  };

  let curPos = presets.relaxed.pos.clone();
  let targetPos = presets.relaxed.pos.clone();
  let baseYaw = presets.relaxed.yaw;
  let basePitch = presets.relaxed.pitch;
  let targetFov = presets.relaxed.fov;

  let touchYaw = 0;
  let touchPitch = 0;
  let isTouchDrag = false;
  let lastTouchX = 0;
  let lastTouchY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let smoothLookYaw = 0;
  let smoothLookPitch = 0;
  let prevLookYaw = 0;

  document.querySelectorAll(".view-pills .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".view-pills .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const pr = presets[btn.dataset.focus] || presets.relaxed;
      targetPos.copy(pr.pos);
      baseYaw = pr.yaw;
      basePitch = pr.pitch;
      targetFov = pr.fov;
      touchYaw = 0;
      touchPitch = 0;
      if (btn.dataset.focus === "tv" && tvChannel === 0) cycleTvChannel(true);
    });
  });

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(0, 0);
  let hoveredMeta = null;

  // ============================================================
  // CAMERA FPS KHÓA TÂM CHUỘT KIỂU ROBLOX DOORS (POINTER LOCK API)
  // ============================================================
  const fpsLockBtn = document.getElementById("fpsLockBtn");
  let isPointerLocked = false;
  let fpsYaw = 0;
  let fpsPitch = 0;

  if (fpsLockBtn) {
    fpsLockBtn.addEventListener("click", () => {
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      } else {
        renderer.domElement.requestPointerLock();
      }
    });
  }

  document.addEventListener("pointerlockchange", () => {
    isPointerLocked = document.pointerLockElement === renderer.domElement;
    if (fpsLockBtn) {
      fpsLockBtn.classList.toggle("active", isPointerLocked);
      fpsLockBtn.textContent = isPointerLocked ? "🔓 ESC mở khóa" : "🎮 Khóa chuột FPS";
    }
    if (isPointerLocked) {
      fpsYaw = smoothLookYaw;
      fpsPitch = smoothLookPitch;
      showToast("🎮 Đã khóa tâm chuột! Nhìn quanh bằng chuột, ESC để mở khóa");
    }
  });

  function updateHover(clientX, clientY) {
    if (isPointerLocked) {
      // Lấy đúng tâm màn hình (0, 0) làm tâm góc nhìn như Roblox DOORS
      pointerNdc.set(0, 0);
    } else {
      pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
      mouseX = pointerNdc.x;
      mouseY = pointerNdc.y;
    }

    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(interactables, false);
    if (hits.length > 0 && hits[0].object.userData.interactMeta) {
      hoveredMeta = hits[0].object.userData.interactMeta;
      reticleDot.classList.add("active");
      reticlePrompt.textContent = hoveredMeta.label;
      reticlePrompt.classList.add("show");
      container.style.cursor = "pointer";
    } else {
      hoveredMeta = null;
      reticleDot.classList.remove("active");
      reticlePrompt.classList.remove("show");
      container.style.cursor = "default";
    }
  }

  // Di chuyển chuột: khi khóa chuột FPS thì xoay trực tiếp quanh tâm reticle
  window.addEventListener("pointermove", (e) => {
    if (isPointerLocked) {
      fpsYaw = Math.max(-1.35, Math.min(1.35, fpsYaw - e.movementX * 0.0024));
      fpsPitch = Math.max(-0.55, Math.min(0.48, fpsPitch - e.movementY * 0.0022));
      updateHover(window.innerWidth / 2, window.innerHeight / 2);
      return;
    }
    if (e.pointerType === "touch" && isTouchDrag) {
      const dx = e.clientX - lastTouchX;
      const dy = e.clientY - lastTouchY;
      lastTouchX = e.clientX;
      lastTouchY = e.clientY;
      touchYaw = Math.max(-0.65, Math.min(0.65, touchYaw - dx * 0.004));
      touchPitch = Math.max(-0.32, Math.min(0.28, touchPitch - dy * 0.003));
    }
    updateHover(e.clientX, e.clientY);
  });

  container.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") {
      isTouchDrag = true;
      lastTouchX = e.clientX;
      lastTouchY = e.clientY;
    }
    // Bật tiếng video sau thao tác click đầu tiên của người dùng
    if (activeVideoEl && tvSoundEnabled) {
      tvVideo.muted = false;
      tvVideo.play().catch(() => {});
    }
  });

  window.addEventListener("pointerup", (e) => {
    if (e.pointerType === "touch") isTouchDrag = false;
    if (e.target.closest(".top-bar") || e.target.closest(".modal-backdrop")) return;
    updateHover(e.clientX, e.clientY);
    if (hoveredMeta) {
      handleAction(hoveredMeta.id);
    }
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ============================================================
  // VÒNG LẶP RENDER 3D
  // ============================================================
  const clock = new THREE.Clock();
  const modePalettes = [
    [0xffe28a, 0xffcc5c, 0xfff3c4, 0xffb347],
    [0xffe28a, 0xff5964, 0x66e0ff, 0xff9f43],
    [0xffcc66, 0xffa83d, 0xffe6a8, 0xff9436]
  ];

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Camera mượt mà xoay theo chuột + nghiêng đầu nhẹ (roll) kiểu Roblox DOORS
    curPos.lerp(targetPos, Math.min(1, dt * 4.5));
    const breathY = Math.sin(t * 1.45) * 0.012;
    camera.position.set(curPos.x, curPos.y + breathY, curPos.z);

    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 4.5);
    camera.updateProjectionMatrix();

    const desiredYaw = isPointerLocked ? fpsYaw : (-mouseX * 0.50 + touchYaw);
    const desiredPitch = isPointerLocked ? fpsPitch : (mouseY * 0.24 + touchPitch);
    const lookLerp = isPointerLocked ? Math.min(1, dt * 18) : Math.min(1, dt * 5.2);
    smoothLookYaw += (desiredYaw - smoothLookYaw) * lookLerp;
    smoothLookPitch += (desiredPitch - smoothLookPitch) * lookLerp;
    const yawVel = (smoothLookYaw - prevLookYaw) / Math.max(0.008, dt);
    prevLookYaw = smoothLookYaw;
    const subtleRoll = Math.max(-0.025, Math.min(0.025, yawVel * 0.018));

    const euler = new THREE.Euler(
      basePitch + smoothLookPitch,
      baseYaw + smoothLookYaw,
      subtleRoll,
      "YXZ"
    );
    camera.quaternion.setFromEuler(euler);

    // Hạt bụi vàng trôi bồng bềnh trong không khí
    const dArr = dustPoints.geometry.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      const sd = dustSeed[i];
      dArr[i * 3 + 1] += dt * (0.035 + (i % 3) * 0.012);
      dArr[i * 3] += Math.sin(t * 0.65 + sd) * dt * 0.03;
      if (dArr[i * 3 + 1] > 3.2) {
        dArr[i * 3 + 1] = 0.25;
      }
    }
    dustPoints.geometry.attributes.position.needsUpdate = true;

    // Ánh lửa bập bùng
    const flicker = Math.sin(t * 11) * 0.55 + Math.cos(t * 17) * 0.35;
    fireLight.intensity = 5.2 + flicker * 0.95;
    fireLight.position.x = -1.55 + Math.sin(t * 9) * 0.04;
    flameMeshes.forEach((sp, idx) => {
      sp.scale.x = sp.userData.baseSx * (0.94 + Math.cos(t * (10 + idx * 2) + idx) * 0.1);
      sp.scale.y = sp.userData.baseSy * (0.92 + Math.sin(t * (9 + idx * 3) + idx) * 0.16);
      sp.position.x = sp.userData.baseX + Math.sin(t * (7 + idx) + idx) * 0.025;
    });

    // Tàn lửa bay lên
    const eArr = embers.geometry.attributes.position.array;
    for (let i = 0; i < emberCount; i++) {
      eArr[i * 3 + 1] += dt * (0.28 + (i % 4) * 0.08);
      eArr[i * 3] += Math.sin(t * 3 + i) * dt * 0.05;
      if (eArr[i * 3 + 1] > 1.15) {
        eArr[i * 3 + 1] = 0.26;
        eArr[i * 3] = (Math.random() - 0.5) * 0.55;
      }
    }
    embers.geometry.attributes.position.needsUpdate = true;

    // Tuyết rơi ngoài cửa sổ
    const sArr = snowPoints.geometry.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      sArr[i * 3 + 1] -= dt * (0.35 + (i % 5) * 0.07);
      sArr[i * 3] += Math.sin(t * 1.2 + i) * dt * 0.04;
      if (sArr[i * 3 + 1] < -0.96) {
        sArr[i * 3 + 1] = 0.96;
        sArr[i * 3] = (Math.random() - 0.5) * 1.28;
      }
    }
    snowPoints.geometry.attributes.position.needsUpdate = true;

    // Đèn cây thông lấp lánh
    const pal = modePalettes[treeLightMode];
    const spd = treeLightMode === 2 ? 0.45 : treeLightMode === 1 ? 1.55 : 1.0;
    treeLightBulbs.forEach((b) => {
      const wave = 0.55 + 0.45 * Math.sin(t * b.speed * spd + b.phase);
      b.mat.color.setHex(pal[b.idx % pal.length]);
      b.mesh.scale.setScalar(0.75 + wave * 0.55);
    });
    starGlow.scale.setScalar(1.0 + Math.sin(t * 2.6) * 0.14);

    // Đoàn tàu đồ chơi chạy vòng tròn quanh cây thông
    const trainAngle = t * 0.42;
    trainCars.forEach((tc) => {
      const a = trainAngle + tc.offset / trackRadius;
      tc.mesh.position.set(Math.cos(a) * trackRadius, 0.012, Math.sin(a) * trackRadius);
      tc.mesh.rotation.y = -a;
    });

    // Nến trên bàn nhấp nháy & hơi nóng cacao bay lên
    candleLight.intensity = 0.8 + Math.sin(t * 13) * 0.12;
    candleFlame.scale.y = 0.9 + Math.sin(t * 15) * 0.18;
    steamSprites.forEach((item) => {
      const p = ((t * 0.5 + item.phase) % 1);
      item.sp.position.y = 0.14 + p * 0.28;
      item.sp.position.x = Math.sin(t * 2 + item.phase) * 0.015;
      item.sp.material.opacity = Math.sin(p * Math.PI) * 0.22;
    });

    updateTvScreen(t);
    renderer.render(scene, camera);
  }

  animate();
})();
