/* ============================================
   THE WEBCRAFT — Interactions & Animations
   ============================================ */

/* --------------------------------------------
   1. CUSTOM CURSOR
-------------------------------------------- */
const dot = document.getElementById('cursorDot')
const ring = document.getElementById('cursorRing')
let mouseX = -100, mouseY = -100
let ringX = -100, ringY = -100

if (window.matchMedia('(pointer: fine)').matches) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX
    mouseY = e.clientY
    dot.style.left = mouseX + 'px'
    dot.style.top = mouseY + 'px'
  })

  // Smooth trailing ring via rAF
  const animateRing = () => {
    ringX += (mouseX - ringX) * 0.18
    ringY += (mouseY - ringY) * 0.18
    ring.style.left = ringX + 'px'
    ring.style.top = ringY + 'px'
    requestAnimationFrame(animateRing)
  }
  animateRing()

  // Hover state on interactive elements
  const hoverTargets = 'a, button, .tilt-card, .copy-btn, .contact-value'
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) ring.classList.add('hovering')
  })
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) ring.classList.remove('hovering')
  })
}

/* --------------------------------------------
   2. MAGNETIC BUTTONS
-------------------------------------------- */
document.querySelectorAll('.magnetic').forEach((el) => {
  const strength = 0.35
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
  })
  el.addEventListener('mouseleave', () => {
    el.style.transform = 'translate(0, 0)'
  })
})

/* --------------------------------------------
   3. PARTICLE WEB BACKGROUND (Hero)
-------------------------------------------- */
const canvas = document.getElementById('particleCanvas')
if (canvas) {
  const ctx = canvas.getContext('2d')
  let particles = []
  let mouse = { x: null, y: null }
  let w, h
  const DPR = Math.min(window.devicePixelRatio || 1, 2)

  const COLORS = ['0, 240, 255', '168, 85, 247', '0, 255, 157']
  const PARTICLE_COUNT = window.innerWidth < 768 ? 45 : 90
  const MAX_DIST = 130
  const MOUSE_DIST = 200

  function resize() {
    w = canvas.offsetWidth
    h = canvas.offsetHeight
    canvas.width = w * DPR
    canvas.height = h * DPR
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
  }

  function createParticles() {
    particles = []
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.8 + 0.6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      })
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h)

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x
        const dy = particles[i].y - particles[j].y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.25
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`
          ctx.lineWidth = 0.6
          ctx.beginPath()
          ctx.moveTo(particles[i].x, particles[i].y)
          ctx.lineTo(particles[j].x, particles[j].y)
          ctx.stroke()
        }
      }

      // Mouse connections
      if (mouse.x !== null) {
        const dx = particles[i].x - mouse.x
        const dy = particles[i].y - mouse.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < MOUSE_DIST) {
          const alpha = (1 - dist / MOUSE_DIST) * 0.4
          ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(particles[i].x, particles[i].y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.stroke()
        }
      }
    }

    // Draw particles
    particles.forEach((p) => {
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${p.color}, 0.8)`
      ctx.shadowColor = `rgba(${p.color}, 0.6)`
      ctx.shadowBlur = 8
      ctx.fill()
      ctx.shadowBlur = 0
    })

    // Update positions
    particles.forEach((p) => {
      p.x += p.vx
      p.y += p.vy

      // Soft mouse repulsion
      if (mouse.x !== null) {
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 80) {
          p.x += (dx / dist) * 0.6
          p.y += (dy / dist) * 0.6
        }
      }

      // Wrap around edges
      if (p.x < -20) p.x = w + 20
      if (p.x > w + 20) p.x = -20
      if (p.y < -20) p.y = h + 20
      if (p.y > h + 20) p.y = -20
    })

    requestAnimationFrame(draw)
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect()
    mouse.x = e.clientX - rect.left
    mouse.y = e.clientY - rect.top
  })
  canvas.addEventListener('mouseleave', () => {
    mouse.x = null
    mouse.y = null
  })

  // Pause when hero is off-screen for performance
  let running = true
  const heroSection = document.getElementById('home')
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting
    }, { threshold: 0 }).observe(heroSection)
  }

  const originalDraw = draw
  draw = function () {
    if (running) originalDraw()
    else requestAnimationFrame(draw)
  }

  resize()
  createParticles()
  draw()

  window.addEventListener('resize', () => {
    resize()
    createParticles()
  })
}

/* --------------------------------------------
   4. NAVBAR — Scroll state & mobile menu
-------------------------------------------- */
const navbar = document.getElementById('navbar')
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40)
  }, { passive: true })
}

const hamburger = document.getElementById('hamburger')
const mobileMenu = document.getElementById('mobileMenu')
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active')
    mobileMenu.classList.toggle('open')
  })

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active')
      mobileMenu.classList.remove('open')
    })
  })
}

/* --------------------------------------------
   5. SCROLL REVEAL ANIMATIONS
-------------------------------------------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible')
      revealObserver.unobserve(entry.target)
    }
  })
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el))

// Staggered entrance for page heroes
document.querySelectorAll('.page-hero .reveal').forEach((el, i) => {
  el.style.transitionDelay = (0.15 * i) + 's'
})

/* --------------------------------------------
   6. COUNT-UP STATS
-------------------------------------------- */
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const el = entry.target
      const target = parseInt(el.dataset.target, 10)
      const duration = 1800
      const start = performance.now()

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3) // easeOutCubic
        el.textContent = Math.floor(eased * target)
        if (progress < 1) requestAnimationFrame(tick)
        else el.textContent = target
      }
      requestAnimationFrame(tick)
      statObserver.unobserve(el)
    }
  })
}, { threshold: 0.5 })

document.querySelectorAll('.stat-number').forEach((el) => statObserver.observe(el))

/* --------------------------------------------
   7. 3D TILT CARDS
-------------------------------------------- */
document.querySelectorAll('[data-tilt]').forEach((card) => {
  const maxTilt = 10

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5

    const rotateY = x * maxTilt * 2
    const rotateX = -y * maxTilt * 2

    card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`

    // Glow tracking
    const glowX = (x + 0.5) * 100
    const glowY = (y + 0.5) * 100
    card.style.setProperty('--glow-x', glowX + '%')
    card.style.setProperty('--glow-y', glowY + '%')
  })

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0)'
  })
})

/* --------------------------------------------
   8. COPY TO CLIPBOARD
-------------------------------------------- */
const toast = document.getElementById('toast')
let toastTimer

document.querySelectorAll('.copy-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy
    try {
      await navigator.clipboard.writeText(text)
    } catch (err) {
      // Fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }

    btn.classList.add('copied')
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `

    toast.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toast.classList.remove('show')
      btn.classList.remove('copied')
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
      `
    }, 2000)
  })
})

/* --------------------------------------------
   9. CONTACT FORM — sends inquiry to Gmail
-------------------------------------------- */
const contactForm = document.getElementById('contactForm')
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault()

    const name = document.getElementById('name').value.trim()
    const email = document.getElementById('email').value.trim()
    const projectType = document.getElementById('projectType').value
    const message = document.getElementById('message').value.trim()

    // Build a formatted Gmail message with all form data
    const subject = encodeURIComponent(`New Project Inquiry — The Webcraft`)
    const body = encodeURIComponent(
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Project Type: ${projectType}\n\n` +
      `Project Details:\n${message}`
    )

    // Open Gmail with a pre-filled compose window → sends inquiry to roshwebcraft@gmail.com
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=roshwebcraft@gmail.com&su=${subject}&body=${body}`,
      '_blank'
    )

    // Show confirmation toast
    if (toast) {
      toast.textContent = 'Opening Gmail to send inquiry...'
      toast.classList.add('show')
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => {
        toast.classList.remove('show')
        toast.textContent = 'Copied to clipboard!'
      }, 3000)
    }

    // Reset the form
    contactForm.reset()
  })
}
