/**
 * EventContact Wallpaper Generator
 * 100% Client-Side Lock Screen Wallpaper & vCard QR Code Generator
 */

// Global State
const state = {
  // Contact fields
  name: 'Felipe Araújo',
  title: 'Senior Frontend Engineer',
  company: 'Tech Corp',
  phone: '+55 (11) 98765-4321',
  email: 'felipe.araujo@exemplo.com',
  url: 'https://linkedin.com/in/felipearaujo',
  note: 'Aponte a câmera para salvar meu contato',
  avatarImage: null, // Image object if loaded

  // Device & Canvas Dimensions
  devicePreset: 'iphone_15_16_pro',
  canvasWidth: 1179,
  canvasHeight: 2556,
  isCustomResolution: false,

  // Theme & Visual Customization (Apple Minimalist Default)
  theme: 'oled_black',
  accentColor: '#2997ff',
  verticalOffset: 0, // -15 to +15 %
  showCardFrame: true,

  // Lockscreen simulation overlay
  overlayMode: 'ios', // 'ios' | 'android' | 'none'
};

// Device Presets with real lockscreen pixel resolutions
const DEVICE_PRESETS = {
  'iphone_15_16_pro': { name: 'iPhone 15 / 16 / 14 Pro / 15 Pro', width: 1179, height: 2556, ratio: '9 / 19.5' },
  'iphone_15_16_promax': { name: 'iPhone 15 Pro Max / 16 Pro Max / 14 Pro Max', width: 1290, height: 2796, ratio: '9 / 19.5' },
  'iphone_13_14_12': { name: 'iPhone 13 / 14 / 12 / 12 Pro', width: 1170, height: 2532, ratio: '9 / 19.5' },
  'iphone_13_12_mini': { name: 'iPhone 13 mini / 12 mini', width: 1080, height: 2340, ratio: '9 / 19.5' },
  'iphone_se_16_9': { name: 'iPhone SE / Modelos 16:9', width: 1080, height: 1920, ratio: '9 / 16' },
  'samsung_s23_s24_ultra': { name: 'Samsung Galaxy S24 / S23 Ultra', width: 1440, height: 3120, ratio: '9 / 19.5' },
  'samsung_s23_s24_plus': { name: 'Samsung Galaxy S24+ / S23+', width: 1080, height: 2340, ratio: '9 / 19.5' },
  'samsung_s_series_base': { name: 'Samsung Galaxy S24 / S23 / Linha A', width: 1080, height: 2340, ratio: '9 / 19.5' },
  'android_20_9': { name: 'Xiaomi / Motorola / Android 20:9', width: 1080, height: 2400, ratio: '9 / 20' },
  'android_20_5_9': { name: 'Padrão 20.5:9 Moderno', width: 1080, height: 2460, ratio: '9 / 20.5' },
  'android_19_5_9': { name: 'Padrão 19.5:9', width: 1080, height: 2340, ratio: '9 / 19.5' },
};

// DOM Elements Cache
let elements = {};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  cacheDOMElements();
  loadSavedState();
  initLucideIcons();
  setupEventListeners();
  updateLiveClock();
  setInterval(updateLiveClock, 30000);
  renderWallpaper();
});

function cacheDOMElements() {
  elements = {
    // Inputs
    inputName: document.getElementById('inputName'),
    inputTitle: document.getElementById('inputTitle'),
    inputCompany: document.getElementById('inputCompany'),
    inputPhone: document.getElementById('inputPhone'),
    inputEmail: document.getElementById('inputEmail'),
    inputUrl: document.getElementById('inputUrl'),
    inputNote: document.getElementById('inputNote'),
    avatarInput: document.getElementById('avatarInput'),
    avatarImg: document.getElementById('avatarImg'),
    avatarPlaceholderIcon: document.getElementById('avatarPlaceholderIcon'),
    btnRemoveAvatar: document.getElementById('btnRemoveAvatar'),

    // Device / Resolution
    devicePresetSelect: document.getElementById('devicePresetSelect'),
    btnAutoDetectScreen: document.getElementById('btnAutoDetectScreen'),
    customResolutionContainer: document.getElementById('customResolutionContainer'),
    customWidth: document.getElementById('customWidth'),
    customHeight: document.getElementById('customHeight'),
    activeResolutionBadge: document.getElementById('activeResolutionBadge'),

    // Themes & Customization
    themeSelectorGrid: document.getElementById('themeSelectorGrid'),
    customAccentPicker: document.getElementById('customAccentPicker'),
    verticalOffsetSlider: document.getElementById('verticalOffsetSlider'),
    verticalOffsetValue: document.getElementById('verticalOffsetValue'),
    toggleCardFrame: document.getElementById('toggleCardFrame'),

    // Mockup & Canvases
    phoneMockupFrame: document.getElementById('phoneMockupFrame'),
    previewCanvas: document.getElementById('previewCanvas'),
    exportCanvas: document.getElementById('exportCanvas'),
    mockupNotch: document.getElementById('mockupNotch'),
    iosLockscreenOverlay: document.getElementById('iosLockscreenOverlay'),
    androidLockscreenOverlay: document.getElementById('androidLockscreenOverlay'),
    mockupTime: document.getElementById('mockupTime'),
    mockupDate: document.getElementById('mockupDate'),

    // Buttons
    btnLoadExample: document.getElementById('btnLoadExample'),
    btnResetForm: document.getElementById('btnResetForm'),
    btnDownloadWallpaper: document.getElementById('btnDownloadWallpaper'),
    btnDownloadVCard: document.getElementById('btnDownloadVCard'),
    btnDownloadQR: document.getElementById('btnDownloadQR'),
    btnShareWallpaper: document.getElementById('btnShareWallpaper'),
    toastContainer: document.getElementById('toastContainer'),
  };
}

function initLucideIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// vCard 3.0 Formatter
function formatVCardString(data) {
  const clean = (str) => (str || '').trim().replace(/;/g, '\\;').replace(/\n/g, ' ');
  
  const rawName = (data.name || 'Contato').trim();
  const parts = rawName.split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ') || '';

  let vcard = 'BEGIN:VCARD\r\n';
  vcard += 'VERSION:3.0\r\n';
  vcard += `N:${clean(lastName)};${clean(firstName)};;;\r\n`;
  vcard += `FN:${clean(rawName)}\r\n`;

  if (data.company) {
    vcard += `ORG:${clean(data.company)}\r\n`;
  }
  if (data.title) {
    vcard += `TITLE:${clean(data.title)}\r\n`;
  }
  if (data.phone) {
    vcard += `TEL;TYPE=CELL,VOICE:${clean(data.phone)}\r\n`;
  }
  if (data.email) {
    vcard += `EMAIL;TYPE=INTERNET,HOME:${clean(data.email)}\r\n`;
  }
  if (data.url) {
    let url = data.url.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }
    vcard += `URL:${clean(url)}\r\n`;
  }
  vcard += 'END:VCARD';

  return vcard;
}

// Event Listeners Setup
function setupEventListeners() {
  // Input fields binding
  const inputMap = [
    { el: elements.inputName, key: 'name' },
    { el: elements.inputTitle, key: 'title' },
    { el: elements.inputCompany, key: 'company' },
    { el: elements.inputPhone, key: 'phone' },
    { el: elements.inputEmail, key: 'email' },
    { el: elements.inputUrl, key: 'url' },
    { el: elements.inputNote, key: 'note' },
  ];

  inputMap.forEach(({ el, key }) => {
    if (!el) return;
    el.addEventListener('input', (e) => {
      state[key] = e.target.value;
      debounceRender();
      saveState();
    });
  });

  // Avatar Upload
  elements.avatarInput.addEventListener('change', handleAvatarUpload);
  elements.btnRemoveAvatar.addEventListener('click', handleRemoveAvatar);

  // Device Preset Selection
  elements.devicePresetSelect.addEventListener('change', handleDevicePresetChange);

  // Custom Resolution Inputs
  elements.customWidth.addEventListener('input', handleCustomResolutionInput);
  elements.customHeight.addEventListener('input', handleCustomResolutionInput);

  // Auto Detect Screen Button
  elements.btnAutoDetectScreen.addEventListener('click', handleAutoDetectScreen);

  // Theme selector buttons
  const themeBtns = document.querySelectorAll('.theme-btn');
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme = btn.getAttribute('data-theme');
      debounceRender();
      saveState();
    });
  });

  // Accent Color Buttons
  const accentBtns = document.querySelectorAll('.accent-color-btn');
  accentBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      accentBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.accentColor = btn.getAttribute('data-accent');
      elements.customAccentPicker.value = state.accentColor;
      debounceRender();
      saveState();
    });
  });

  // Custom Accent Picker
  elements.customAccentPicker.addEventListener('input', (e) => {
    state.accentColor = e.target.value;
    accentBtns.forEach(b => b.classList.remove('active'));
    debounceRender();
    saveState();
  });

  // Vertical Offset Slider
  elements.verticalOffsetSlider.addEventListener('input', (e) => {
    state.verticalOffset = parseInt(e.target.value, 10) || 0;
    elements.verticalOffsetValue.textContent = `${state.verticalOffset > 0 ? '+' : ''}${state.verticalOffset}%`;
    debounceRender();
    saveState();
  });

  // Card Frame Toggle
  elements.toggleCardFrame.addEventListener('change', (e) => {
    state.showCardFrame = e.target.checked;
    debounceRender();
    saveState();
  });

  // Overlay Mode Buttons
  const overlayBtns = document.querySelectorAll('.overlay-btn');
  overlayBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      overlayBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.getAttribute('data-overlay');
      setOverlayMode(mode);
    });
  });

  // Action Buttons
  elements.btnLoadExample.addEventListener('click', loadExampleData);
  elements.btnResetForm.addEventListener('click', resetForm);
  elements.btnDownloadWallpaper.addEventListener('click', downloadWallpaper);
  elements.btnDownloadVCard.addEventListener('click', downloadVCard);
  elements.btnDownloadQR.addEventListener('click', downloadQRCodeOnly);
  elements.btnShareWallpaper.addEventListener('click', shareWallpaper);
}

// Handle Avatar Upload
function handleAvatarUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    showToast('Imagem muito grande (máximo 5MB).', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      state.avatarImage = img;
      elements.avatarImg.src = event.target.result;
      elements.avatarImg.classList.remove('hidden');
      elements.avatarPlaceholderIcon.classList.add('hidden');
      elements.btnRemoveAvatar.classList.remove('hidden');
      elements.btnRemoveAvatar.classList.add('flex');
      debounceRender();
      showToast('Foto carregada com sucesso!', 'success');
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function handleRemoveAvatar() {
  state.avatarImage = null;
  elements.avatarInput.value = '';
  elements.avatarImg.src = '';
  elements.avatarImg.classList.add('hidden');
  elements.avatarPlaceholderIcon.classList.remove('hidden');
  elements.btnRemoveAvatar.classList.add('hidden');
  elements.btnRemoveAvatar.classList.remove('flex');
  debounceRender();
  showToast('Foto removida.', 'info');
}

// Device Preset Change Handler
function handleDevicePresetChange(e) {
  const presetKey = e.target.value;
  state.devicePreset = presetKey;

  if (presetKey === 'custom') {
    state.isCustomResolution = true;
    elements.customResolutionContainer.classList.remove('hidden');
    state.canvasWidth = parseInt(elements.customWidth.value, 10) || 1080;
    state.canvasHeight = parseInt(elements.customHeight.value, 10) || 2400;
  } else {
    state.isCustomResolution = false;
    elements.customResolutionContainer.classList.add('hidden');
    const preset = DEVICE_PRESETS[presetKey];
    if (preset) {
      state.canvasWidth = preset.width;
      state.canvasHeight = preset.height;
      updateMockupAspectRatio(preset.ratio);
    }
  }

  updateResolutionBadge();
  debounceRender();
  saveState();
}

function handleCustomResolutionInput() {
  const w = parseInt(elements.customWidth.value, 10) || 1080;
  const h = parseInt(elements.customHeight.value, 10) || 2400;
  state.canvasWidth = Math.max(400, Math.min(4500, w));
  state.canvasHeight = Math.max(800, Math.min(6000, h));
  updateResolutionBadge();
  updateMockupAspectRatio(`${w} / ${h}`);
  debounceRender();
}

function handleAutoDetectScreen() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(window.screen.width * dpr);
  const h = Math.round(window.screen.height * dpr);

  state.canvasWidth = w;
  state.canvasHeight = h;
  state.isCustomResolution = true;

  // Check if matches known preset
  let matchedKey = 'custom';
  for (const [key, preset] of Object.entries(DEVICE_PRESETS)) {
    if (preset.width === w && preset.height === h) {
      matchedKey = key;
      state.isCustomResolution = false;
      break;
    }
  }

  elements.devicePresetSelect.value = matchedKey;
  if (state.isCustomResolution) {
    elements.customResolutionContainer.classList.remove('hidden');
    elements.customWidth.value = w;
    elements.customHeight.value = h;
  } else {
    elements.customResolutionContainer.classList.add('hidden');
  }

  updateResolutionBadge();
  updateMockupAspectRatio(`${w} / ${h}`);
  debounceRender();
  saveState();
  showToast(`Tela detectada: ${w} × ${h} px (DPR: ${dpr.toFixed(1)}x)`, 'success');
}

function updateResolutionBadge() {
  elements.activeResolutionBadge.textContent = `${state.canvasWidth} × ${state.canvasHeight} px`;
}

function updateMockupAspectRatio(ratio) {
  if (elements.phoneMockupFrame) {
    elements.phoneMockupFrame.style.aspectRatio = ratio;
  }
}

// Overlay simulation switcher
function setOverlayMode(mode) {
  state.overlayMode = mode;
  if (mode === 'ios') {
    elements.iosLockscreenOverlay.classList.remove('hidden');
    elements.androidLockscreenOverlay.classList.add('hidden');
    elements.mockupNotch.classList.remove('hidden');
  } else if (mode === 'android') {
    elements.iosLockscreenOverlay.classList.add('hidden');
    elements.androidLockscreenOverlay.classList.remove('hidden');
    elements.mockupNotch.classList.add('hidden');
  } else {
    elements.iosLockscreenOverlay.classList.add('hidden');
    elements.androidLockscreenOverlay.classList.add('hidden');
    elements.mockupNotch.classList.add('hidden');
  }
}

// Live Time for Mockup
function updateLiveClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  if (elements.mockupTime) {
    elements.mockupTime.textContent = `${hours}:${minutes}`;
  }

  const options = { weekday: 'long', day: 'numeric', month: 'long' };
  const dateStr = now.toLocaleDateString('pt-BR', options);
  if (elements.mockupDate) {
    elements.mockupDate.textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
  }
}

// Debounce helper for instant smooth UI response
let renderTimeout = null;
function debounceRender() {
  if (renderTimeout) clearTimeout(renderTimeout);
  renderTimeout = setTimeout(() => {
    renderWallpaper();
  }, 40);
}

// ==========================================
// Canvas Rendering Engine (100% Client-Side)
// ==========================================
async function renderWallpaper() {
  const width = state.canvasWidth;
  const height = state.canvasHeight;

  const canvas = elements.exportCanvas;
  const previewCanvas = elements.previewCanvas;

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clear
  ctx.clearRect(0, 0, width, height);

  // 1. Draw Background Theme
  drawThemeBackground(ctx, width, height, state.theme, state.accentColor);

  // 2. Compute Responsive Scaling & Safe Zones
  // Scale reference: normalized relative to 1080 x 2400 standard canvas
  const scale = Math.min(width / 1080, height / 2400);

  // Safe zones:
  // Top: 28% for native clock/widgets
  // Bottom: 18% for home bar/flashlight
  // Usable center: from 0.28 * height to 0.82 * height
  const offsetPx = (state.verticalOffset / 100) * (height * 0.25);
  const targetCenterY = (height * 0.54) + offsetPx;

  // 3. Generate QR Code offscreen
  const vcardText = formatVCardString(state);
  let qrCanvas = null;
  if (window.QRCode && typeof window.QRCode.toCanvas === 'function') {
    try {
      qrCanvas = document.createElement('canvas');
      await window.QRCode.toCanvas(qrCanvas, vcardText, {
        errorCorrectionLevel: 'Q',
        margin: 1,
        width: Math.round(380 * scale),
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });
    } catch (err) {
      console.error('Erro ao gerar QR code:', err);
    }
  } else {
    console.warn('Biblioteca QRCode ainda não carregada.');
  }

  // 4. Render Main Content & Card
  await drawContentBlock(ctx, width, height, targetCenterY, scale, qrCanvas);

  // 5. Blit to visible preview canvas
  previewCanvas.width = width;
  previewCanvas.height = height;
  const previewCtx = previewCanvas.getContext('2d');
  if (previewCtx) {
    previewCtx.clearRect(0, 0, width, height);
    previewCtx.drawImage(canvas, 0, 0);
  }
}

// Background Renderer
function drawThemeBackground(ctx, width, height, theme, accentColor) {
  const isLight = theme === 'minimal_light';

  switch (theme) {
    case 'oled_black': {
      // Pure Apple OLED Black
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Subtle ambient spotlight
      const radGlow = ctx.createRadialGradient(width / 2, height * 0.52, 40, width / 2, height * 0.52, width * 0.7);
      radGlow.addColorStop(0, hexToRgba(accentColor, 0.08));
      radGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radGlow;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'minimal_carbon': {
      // Apple Space Gray
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#1c1c1e');
      grad.addColorStop(0.45, '#121214');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const radGlow = ctx.createRadialGradient(width / 2, height * 0.5, 40, width / 2, height * 0.5, width * 0.7);
      radGlow.addColorStop(0, hexToRgba(accentColor, 0.09));
      radGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radGlow;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'midnight_blue': {
      // Apple Midnight
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#0a1628');
      grad.addColorStop(0.45, '#040b14');
      grad.addColorStop(1, '#010408');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const rad = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, width * 0.7);
      rad.addColorStop(0, 'rgba(41, 151, 255, 0.15)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'neon_violet': {
      // Apple Deep Purple (iPhone 14 Pro)
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#1a0d2a');
      grad.addColorStop(0.45, '#0e0618');
      grad.addColorStop(1, '#04010a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const rad = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, width * 0.7);
      rad.addColorStop(0, 'rgba(175, 82, 222, 0.16)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'emerald_dark': {
      // Apple Forest Green
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#082218');
      grad.addColorStop(0.45, '#04120c');
      grad.addColorStop(1, '#010604');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const rad = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, width * 0.7);
      rad.addColorStop(0, 'rgba(52, 199, 89, 0.16)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'sunset_glow': {
      // Apple Sunset
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#2d1118');
      grad.addColorStop(0.45, '#16080c');
      grad.addColorStop(1, '#060203');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const rad = ctx.createRadialGradient(width * 0.5, height * 0.48, 20, width * 0.5, height * 0.48, width * 0.65);
      rad.addColorStop(0, 'rgba(255, 55, 95, 0.15)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'cyber_gold': {
      // Apple Titanium Gold
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#241a05');
      grad.addColorStop(0.45, '#120d02');
      grad.addColorStop(1, '#050300');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const rad = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, width * 0.65);
      rad.addColorStop(0, 'rgba(255, 159, 10, 0.16)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'minimal_light': {
      // Apple Crisp Minimal Light
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#f5f5f7');
      grad.addColorStop(0.6, '#ebebf0');
      grad.addColorStop(1, '#dcdce2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      break;
    }
  }
}

// Content Block Renderer
async function drawContentBlock(ctx, width, height, centerY, scale, qrCanvas) {
  const isLight = state.theme === 'minimal_light';
  const primaryTextColor = isLight ? '#0f172a' : '#ffffff';
  const secondaryTextColor = isLight ? '#475569' : '#94a3b8';
  const accent = state.accentColor;

  // Calculate layout element dimensions
  const hasAvatar = !!state.avatarImage;
  const avatarSize = hasAvatar ? Math.round(110 * scale) : 0;
  const avatarMarginBottom = hasAvatar ? Math.round(16 * scale) : 0;

  const nameFontSize = Math.round(36 * scale);
  const subtitleFontSize = Math.round(18 * scale);
  const ctaFontSize = Math.round(15 * scale);

  const qrSize = qrCanvas ? qrCanvas.width : Math.round(380 * scale);
  const qrContainerPadding = Math.round(16 * scale);
  const qrBoxTotalSize = qrSize + (qrContainerPadding * 2);

  // Calculate total block height
  const nameHeight = nameFontSize * 1.2;
  const subtitleHeight = (state.title || state.company) ? subtitleFontSize * 1.3 : 0;
  const ctaHeight = state.note ? ctaFontSize * 1.3 : 0;
  const gap = Math.round(14 * scale);

  const totalContentHeight = avatarSize + avatarMarginBottom + nameHeight + subtitleHeight + (gap * 2) + qrBoxTotalSize + gap + ctaHeight;

  // Card Container Dimensions
  const cardWidth = Math.min(width * 0.88, Math.round(860 * scale));
  const cardPaddingY = Math.round(34 * scale);
  const cardHeight = totalContentHeight + (cardPaddingY * 2);

  const cardX = (width - cardWidth) / 2;
  const cardY = centerY - (cardHeight / 2);

  // 1. Draw Card Frame (if enabled)
  if (state.showCardFrame) {
    ctx.save();
    
    // Soft shadow
    ctx.shadowColor = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = Math.round(30 * scale);
    ctx.shadowOffsetY = Math.round(12 * scale);

    // Card Background
    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(18, 18, 24, 0.72)';
    const cardRadius = Math.round(32 * scale);
    drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, cardRadius);
    ctx.fill();

    // Card Border
    ctx.lineWidth = Math.max(1, Math.round(1.5 * scale));
    ctx.strokeStyle = isLight ? 'rgba(203, 213, 225, 0.8)' : 'rgba(255, 255, 255, 0.12)';
    ctx.stroke();

    ctx.restore();
  }

  let currentY = cardY + cardPaddingY;

  // 2. Draw Avatar (if exists)
  if (hasAvatar) {
    const avatarRadius = avatarSize / 2;
    const avatarCenterX = width / 2;
    const avatarCenterY = currentY + avatarRadius;

    ctx.save();
    // Avatar highlight ring
    ctx.beginPath();
    ctx.arc(avatarCenterX, avatarCenterY, avatarRadius + Math.round(3 * scale), 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    // Clip circular image
    ctx.beginPath();
    ctx.arc(avatarCenterX, avatarCenterY, avatarRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Draw user image cover-fit
    const img = state.avatarImage;
    const imgAspect = img.width / img.height;
    let sWidth = img.width;
    let sHeight = img.height;
    let sx = 0;
    let sy = 0;

    if (imgAspect > 1) {
      sWidth = img.height;
      sx = (img.width - sWidth) / 2;
    } else {
      sHeight = img.width;
      sy = (img.height - sHeight) / 2;
    }

    ctx.drawImage(img, sx, sy, sWidth, sHeight, avatarCenterX - avatarRadius, avatarCenterY - avatarRadius, avatarSize, avatarSize);
    ctx.restore();

    currentY += avatarSize + avatarMarginBottom;
  }

  // 3. Draw Full Name
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `700 ${nameFontSize}px 'Outfit', 'Plus Jakarta Sans', sans-serif`;
  ctx.fillStyle = primaryTextColor;
  
  const displayName = state.name.trim() || 'Seu Nome Aqui';
  ctx.fillText(displayName, width / 2, currentY);
  currentY += nameHeight + Math.round(4 * scale);
  ctx.restore();

  // 4. Draw Title & Company
  if (state.title || state.company) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = `500 ${subtitleFontSize}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillStyle = secondaryTextColor;

    let subText = '';
    if (state.title && state.company) {
      subText = `${state.title} • ${state.company}`;
    } else {
      subText = state.title || state.company;
    }

    ctx.fillText(subText, width / 2, currentY);
    currentY += subtitleHeight + gap;
    ctx.restore();
  } else {
    currentY += gap;
  }

  // 5. Draw QR Code Container & QR
  if (qrCanvas) {
    const qrBoxX = (width - qrBoxTotalSize) / 2;
    const qrBoxY = currentY;

    ctx.save();
    // High-contrast clean white card for 100% reliable camera scanning
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = Math.round(18 * scale);
    ctx.shadowOffsetY = Math.round(6 * scale);

    const qrRadius = Math.round(20 * scale);
    drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxTotalSize, qrBoxTotalSize, qrRadius);
    ctx.fill();

    // Accent outline around QR box
    ctx.lineWidth = Math.max(1.5, Math.round(2 * scale));
    ctx.strokeStyle = hexToRgba(accent, 0.4);
    ctx.stroke();

    ctx.restore();

    // Draw QR canvas inside
    ctx.drawImage(qrCanvas, qrBoxX + qrContainerPadding, qrBoxY + qrContainerPadding);

    currentY += qrBoxTotalSize + gap;
  }

  // 6. Draw Call to Action / Note
  if (state.note) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = `500 ${ctaFontSize}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
    
    ctx.fillText(state.note, width / 2, currentY);
    ctx.restore();
  }
}

// Rounded Rectangle Helper for Canvas
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// Convert Hex to RGBA
function hexToRgba(hex, alpha = 1) {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ==========================================
// Export & Download Actions
// ==========================================

// Download Wallpaper PNG
function downloadWallpaper() {
  const canvas = elements.exportCanvas;
  if (!canvas) return;

  const rawName = state.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'contato';
  const filename = `wallpaper-${rawName}-${state.canvasWidth}x${state.canvasHeight}.png`;

  canvas.toBlob((blob) => {
    if (!blob) {
      showToast('Erro ao gerar imagem.', 'error');
      return;
    }
    triggerDownload(blob, filename);
    showToast('Wallpaper baixado com sucesso! Defina-o como tela de bloqueio.', 'success');
  }, 'image/png');
}

// Download Standalone vCard (.vcf)
function downloadVCard() {
  const vcardString = formatVCardString(state);
  const blob = new Blob([vcardString], { type: 'text/vcard;charset=utf-8;' });
  const rawName = state.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'contato';
  triggerDownload(blob, `${rawName}.vcf`);
  showToast('Arquivo vCard (.vcf) baixado!', 'success');
}

// Download Standalone QR Code Image
async function downloadQRCodeOnly() {
  const vcardText = formatVCardString(state);
  const tempCanvas = document.createElement('canvas');
  if (!window.QRCode) {
    showToast('Biblioteca de QR Code não disponível.', 'error');
    return;
  }
  try {
    await window.QRCode.toCanvas(tempCanvas, vcardText, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 1000,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });

    tempCanvas.toBlob((blob) => {
      if (!blob) return;
      const rawName = state.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'contato';
      triggerDownload(blob, `qrcode-${rawName}.png`);
      showToast('QR Code individual baixado em alta resolução!', 'success');
    }, 'image/png');
  } catch (err) {
    showToast('Erro ao exportar QR Code.', 'error');
  }
}

// Share Wallpaper (Web Share API)
async function shareWallpaper() {
  const canvas = elements.exportCanvas;
  if (!canvas) return;

  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const rawName = state.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'contato';
    const file = new File([blob], `wallpaper-${rawName}.png`, { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `Wallpaper de Contato - ${state.name}`,
          text: 'Meu papel de parede com QR Code de contato para eventos.',
        });
        showToast('Compartilhado com sucesso!', 'success');
      } catch (err) {
        if (err.name !== 'AbortError') {
          downloadWallpaper();
        }
      }
    } else {
      downloadWallpaper();
    }
  }, 'image/png');
}

// Trigger File Download
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ==========================================
// Preset & State Helpers
// ==========================================

function loadExampleData() {
  state.name = 'Felipe Araújo';
  state.title = 'Senior Software Engineer';
  state.company = 'Apple Developer Ecosystem';
  state.phone = '+55 (11) 98765-4321';
  state.email = 'felipe.araujo@exemplo.com';
  state.url = 'https://linkedin.com/in/felipearaujo';
  state.note = 'Aponte a câmera para salvar meu contato';

  populateFormFromState();
  debounceRender();
  saveState();
  showToast('Exemplo carregado!', 'info');
}

function resetForm() {
  state.name = '';
  state.title = '';
  state.company = '';
  state.phone = '';
  state.email = '';
  state.url = '';
  state.note = 'Aponte a câmera para salvar meu contato';
  handleRemoveAvatar();

  populateFormFromState();
  debounceRender();
  saveState();
  showToast('Formulário limpo.', 'info');
}

function populateFormFromState() {
  elements.inputName.value = state.name;
  elements.inputTitle.value = state.title;
  elements.inputCompany.value = state.company;
  elements.inputPhone.value = state.phone;
  elements.inputEmail.value = state.email;
  elements.inputUrl.value = state.url;
  elements.inputNote.value = state.note;
}

// LocalStorage Persistence
function saveState() {
  try {
    const toSave = {
      name: state.name,
      title: state.title,
      company: state.company,
      phone: state.phone,
      email: state.email,
      url: state.url,
      note: state.note,
      devicePreset: state.devicePreset,
      theme: state.theme,
      accentColor: state.accentColor,
      verticalOffset: state.verticalOffset,
      showCardFrame: state.showCardFrame,
    };
    localStorage.setItem('eventcontact_state', JSON.stringify(toSave));
  } catch (e) {
    // Storage quota or private mode
  }
}

function loadSavedState() {
  try {
    const saved = localStorage.getItem('eventcontact_state');
    if (saved) {
      const data = JSON.parse(saved);
      Object.assign(state, data);
      
      // Update form values
      populateFormFromState();

      // Update preset
      if (data.devicePreset && DEVICE_PRESETS[data.devicePreset]) {
        elements.devicePresetSelect.value = data.devicePreset;
        state.canvasWidth = DEVICE_PRESETS[data.devicePreset].width;
        state.canvasHeight = DEVICE_PRESETS[data.devicePreset].height;
        updateMockupAspectRatio(DEVICE_PRESETS[data.devicePreset].ratio);
      }

      // Update theme active button
      if (data.theme) {
        document.querySelectorAll('.theme-btn').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-theme') === data.theme);
        });
      }

      // Update accent color
      if (data.accentColor) {
        elements.customAccentPicker.value = data.accentColor;
        document.querySelectorAll('.accent-color-btn').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-accent') === data.accentColor);
        });
      }

      // Vertical slider
      if (typeof data.verticalOffset === 'number') {
        elements.verticalOffsetSlider.value = data.verticalOffset;
        elements.verticalOffsetValue.textContent = `${data.verticalOffset > 0 ? '+' : ''}${data.verticalOffset}%`;
      }

      // Card frame toggle
      if (typeof data.showCardFrame === 'boolean') {
        elements.toggleCardFrame.checked = data.showCardFrame;
      }

      updateResolutionBadge();
    } else {
      populateFormFromState();
    }
  } catch (e) {
    populateFormFromState();
  }
}

// Toast notification helper
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = 'toast-msg flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-medium shadow-2xl backdrop-blur-md border';

  let iconName = 'info';
  if (type === 'success') {
    toast.className += ' bg-emerald-950/90 border-emerald-500/30 text-emerald-200';
    iconName = 'check-circle-2';
  } else if (type === 'error') {
    toast.className += ' bg-rose-950/90 border-rose-500/30 text-rose-200';
    iconName = 'alert-circle';
  } else {
    toast.className += ' bg-zinc-900/90 border-zinc-700 text-zinc-200';
  }

  toast.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
  elements.toastContainer.appendChild(toast);
  initLucideIcons();

  setTimeout(() => {
    toast.classList.add('toast-fadeout');
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}
