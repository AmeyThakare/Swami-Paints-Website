// Birla Opus - Scroll Animation Reveal & Custom Shade Engine

const startFrame = 8;
const endFrame = 240;
const totalFrames = endFrame - startFrame + 1;
const framePaths = [];

// Precompute frame file paths
for (let i = startFrame; i <= endFrame; i++) {
  const paddedIndex = i.toString().padStart(3, '0');
  framePaths.push(`./frames/ezgif-frame-${paddedIndex}.jpg`);
}

const images = [];
let loadedCount = 0;
let animationStarted = false;
let currentScrollY = 0;
let targetScrollY = 0;
const lerpFactor = 0.06; // Buttery smooth deceleration coefficient

// Canvas setup
const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');

// Color shading overlay variables
let selectedColorRgb = null; // null represents Original Platinum

// Preloader implementation
function initPreloader() {
  const loader = document.getElementById('loader');
  const progressBar = document.getElementById('loader-progress-bar');
  const percentageDisplay = document.getElementById('loader-percentage');

  framePaths.forEach((path, index) => {
    const img = new Image();
    img.src = path;
    img.onload = () => {
      loadedCount++;
      const percent = Math.round((loadedCount / totalFrames) * 100);
      
      // Update progress bar width and label
      progressBar.style.width = `${percent}%`;
      percentageDisplay.textContent = `Loading Brilliance ${percent}%`;

      if (loadedCount === totalFrames) {
        // Complete preload transition
        setTimeout(() => {
          loader.classList.add('fade-out');
          startVisualEngine();
        }, 600);
      }
    };
    img.onerror = () => {
      console.error(`Failed to load frame: ${path}`);
      loadedCount++; // Avoid blocking the loader in case of a frame error
    };
    images.push(img);
  });
}

// Draw a frame dynamically scaling (CSS cover equivalence) with custom composite shades
function drawFrame(img) {
  if (!img) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = img.naturalWidth || img.width;
  const imgHeight = img.naturalHeight || img.height;

  if (canvasWidth === 0 || canvasHeight === 0 || imgWidth === 0 || imgHeight === 0) return;

  // Set image smoothing quality to high for sharp, high-definition rendering
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Determine cover scaling
  const scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
  const x = (canvasWidth / 2) - (imgWidth / 2) * scale;
  const y = (canvasHeight / 2) - (imgHeight / 2) * scale;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(img, x, y, imgWidth * scale, imgHeight * scale);

  // Apply custom interactive color shading if selected
  if (selectedColorRgb) {
    ctx.save();
    
    // Composite tint layer
    ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = `rgba(${selectedColorRgb}, 0.38)`; // Blend the color into the paint bucket and splashes
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    
    // Composite overlay lighting layer to retain metallic depth
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(${selectedColorRgb}, 0.25)`;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    
    ctx.restore();
  }
}

// Window sizing adjustment
function resizeCanvas() {
  // Respecting device pixel ratio for Retina screens
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  
  // Re-draw current frame immediately to prevent blank flashes
  renderCurrentScrollState();
}

// Direct render of frame based on exact scroll position
function renderCurrentScrollState() {
  const paintsSections = document.getElementById('swami-paints-sections');
  const animationScrollLimit = paintsSections ? paintsSections.offsetTop : (document.documentElement.scrollHeight - window.innerHeight);
  
  const scrollFraction = animationScrollLimit <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / animationScrollLimit));
  const frameIndex = Math.min(totalFrames - 1, Math.floor(scrollFraction * totalFrames));
  
  const img = images[frameIndex];
  if (img && img.complete) {
    drawFrame(img);
  }
}

// Start frame updates and smooth interpolation loop
function startVisualEngine() {
  animationStarted = true;
  resizeCanvas();
  
  // Kickstart scroll listener and render loop
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('scroll', handleWindowScroll);
  
  // Animation ticker
  requestAnimationFrame(tickEngine);
}

function handleWindowScroll() {
  targetScrollY = window.scrollY;
  updateSectionTransitions();
}

// Linear interpolation frame loop for smooth decel effect
function tickEngine() {
  if (!animationStarted) return;

  // Lerp equation: Current = Current + (Target - Current) * Speed
  currentScrollY += (targetScrollY - currentScrollY) * lerpFactor;

  // Prevent endless tiny calculations
  if (Math.abs(targetScrollY - currentScrollY) < 0.05) {
    currentScrollY = targetScrollY;
  }

  const paintsSections = document.getElementById('swami-paints-sections');
  const animationScrollLimit = paintsSections ? paintsSections.offsetTop : (document.documentElement.scrollHeight - window.innerHeight);
  
  const scrollFraction = animationScrollLimit <= 0 ? 0 : Math.min(1, Math.max(0, currentScrollY / animationScrollLimit));
  
  // Map fractional scroll to frame array bounds
  const frameIndex = Math.min(totalFrames - 1, Math.floor(scrollFraction * totalFrames));
  
  const img = images[frameIndex];
  if (img && img.complete) {
    drawFrame(img);
  }

  requestAnimationFrame(tickEngine);
}

// Handle active CSS states of HTML sections as scroll proceeds
function updateSectionTransitions() {
  const sections = document.querySelectorAll('.scroll-section');
  const navLinks = document.querySelectorAll('.nav-link');
  
  const paintsSections = document.getElementById('swami-paints-sections');
  const animationScrollLimit = paintsSections ? paintsSections.offsetTop : (document.documentElement.scrollHeight - window.innerHeight);
  
  if (animationScrollLimit <= 0) return;
  const scrollRatio = window.scrollY / animationScrollLimit;

  let activeIndex = 0;
  
  // Divide viewport mapping
  if (scrollRatio < 0.15) {
    activeIndex = 0;
  } else if (scrollRatio >= 0.15 && scrollRatio < 0.48) {
    activeIndex = 1;
  } else if (scrollRatio >= 0.48 && scrollRatio < 0.78) {
    activeIndex = 2;
  } else if (scrollRatio >= 0.78 && scrollRatio <= 1.05) {
    activeIndex = 3;
  } else {
    activeIndex = -1; // Deactivate all navbar highlights when scrolling past animation wrapper
  }

  sections.forEach((sec, idx) => {
    if (idx === activeIndex) {
      sec.classList.add('scroll-active');
    } else {
      sec.classList.remove('scroll-active');
    }
  });

  navLinks.forEach((link, idx) => {
    if (idx === activeIndex) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Setup Paint Requirement Calculator
function setupPaintCalculator() {
  const areaInput = document.getElementById('calc-area');
  const typeSelect = document.getElementById('calc-type');
  const resultDisplay = document.getElementById('calc-result');
  const whatsappBtn = document.getElementById('calc-whatsapp-btn');

  if (!areaInput || !typeSelect || !resultDisplay || !whatsappBtn) return;

  function calculate() {
    const area = parseFloat(areaInput.value) || 0;
    const coverage = parseFloat(typeSelect.value) || 1; // sq.ft per unit
    const label = typeSelect.options[typeSelect.selectedIndex].text;
    
    let quantity = (area / coverage).toFixed(1);
    
    // Determine unit
    let unit = "Liters";
    if (label.includes("Putty")) {
      unit = "Kgs";
    }
    
    resultDisplay.textContent = `${quantity} ${unit}`;
    
    // Update WhatsApp link with pre-filled calculator inquiry details
    const message = `Hi Swami Paints! I calculated my paint requirement using your website calculator: ${quantity} ${unit} of ${label} for ${area} sq.ft. Can I get a quote?`;
    whatsappBtn.href = `https://wa.me/918208722694?text=${encodeURIComponent(message)}`;
  }

  areaInput.addEventListener('input', calculate);
  typeSelect.addEventListener('change', calculate);
  
  // Run initial calculation
  calculate();
}

// Setup Modal Popups
function setupModal() {
  const modal = document.getElementById('consultation-modal');
  const openButtons = [
    document.querySelector('.nav-cta')
  ];
  const closeButton = document.querySelector('.close-modal');

  openButtons.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.classList.add('active');
      });
    }
  });

  if (closeButton) {
    closeButton.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }

  // Close when clicking outside card
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }
}

// Page load initialization
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  setupPaintCalculator();
  setupModal();
});
