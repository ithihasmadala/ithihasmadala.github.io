// style.css is linked from index.html's <head>, so the page never paints unstyled
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type {ParticleStudio, ParticleFieldSettings} from './field/engine'

gsap.registerPlugin(ScrollTrigger)

const root = document.documentElement
// <head> adds .motion unless the visitor asked for reduced motion; everything below keys off it
const motion = root.classList.contains('motion')
const mq = (q: string) => window.matchMedia(q).matches
const phone = mq('(max-width: 760px)')
const coarse = mq('(pointer: coarse)')
const EASE = 'expo.out'
const header = document.getElementById('header') as HTMLElement
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/* ---------- light and dark: <head> already picked the theme; the switch changes it and remembers ---------- */
type Theme = 'light' | 'dark'
type WithTransitions = Document & {startViewTransition?: (update: () => void) => {ready: Promise<void>}}
const themeBtn = document.getElementById('theme') as HTMLButtonElement | null
const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
const savedTheme = () => {
    try {
        return localStorage.getItem('theme')
    } catch {
        return null
    }
}
function setTheme(t: Theme, save: boolean) {
    root.dataset.theme = t
    themeMeta?.setAttribute('content', t === 'dark' ? '#0f0f0e' : '#faf9f7')
    themeBtn?.setAttribute('aria-pressed', String(t === 'dark'))
    if (!save) return
    try {
        localStorage.setItem('theme', t)
    } catch {
        // storage blocked: the choice lasts for this visit
    }
}
setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false)
themeBtn?.addEventListener('click', () => {
    const next: Theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    const doc = document as WithTransitions
    if (!motion || !doc.startViewTransition) return setTheme(next, true)
    // the new theme opens as a circle from the button
    const r = themeBtn.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const vt = doc.startViewTransition(() => setTheme(next, true))
    void vt.ready.then(() =>
        root.animate(
            {clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`]},
            {duration: 850, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)'}
        )
    )
})
// with no saved choice, follow the system when it changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light', false)
})

/* ---------- smooth scroll (Lenis on GSAP's clock, so scroll and every scrubbed effect share one frame) ---------- */
let lenis: Lenis | null = null
if (motion) {
    lenis = new Lenis({lerp: 0.085, smoothWheel: true, autoRaf: false})
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis?.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
}

// in-page links glide there, land below the header, and move focus for keyboard and screen-reader users
document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return
    const id = a.getAttribute('href') ?? ''
    const el = id === '#top' ? document.body : document.querySelector<HTMLElement>(id)
    if (!el) return
    e.preventDefault()
    // the gap left above the section: small on the way down (the header hides), header-sized on the way up
    const gap = el.getBoundingClientRect().top > 0 ? 16 : header.offsetHeight + 16
    if (id === '#top') {
        if (lenis) lenis.scrollTo(0, {duration: 1.5, easing: (t: number) => 1 - Math.pow(1 - t, 4)})
        else window.scrollTo({top: 0})
    } else if (lenis) {
        // Lenis already keeps the page's scroll-padding-top above its target
        const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
        lenis.scrollTo(el, {offset: pad - gap, duration: 1.5, easing: (t: number) => 1 - Math.pow(1 - t, 4)})
    } else window.scrollTo({top: el.getBoundingClientRect().top + window.scrollY - gap})
    history.replaceState(null, '', id)
    if (id !== '#top') {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
        el.focus({preventScroll: true})
    }
})

/* ---------- header: hides on the way down, returns on the way up; a hairline shows how far you are ---------- */
let lastY = window.scrollY
const onScroll = (y: number) => {
    if (Math.abs(y - lastY) < 6) return
    header.classList.toggle('hide', y > lastY && y > 520)
    lastY = y
}
if (lenis) lenis.on('scroll', (l: Lenis) => onScroll(l.scroll))
else window.addEventListener('scroll', () => onScroll(window.scrollY), {passive: true})

const progress = header.querySelector<HTMLElement>('.progress i')
ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (s) => {
        if (progress) progress.style.transform = `scaleX(${s.progress.toFixed(4)})`
    }
})

const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav a'))
for (const a of navLinks) {
    const section = document.querySelector<HTMLElement>(a.hash)
    if (!section) continue
    ScrollTrigger.create({
        trigger: section,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (s) => a.setAttribute('aria-current', s.isActive ? 'true' : 'false')
    })
}

/* ---------- Bengaluru time ---------- */
const clock = document.getElementById('clock') as HTMLTimeElement | null
const fmt = new Intl.DateTimeFormat('en-GB', {hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata'})
const tick = () => {
    if (!clock) return
    const d = new Date()
    clock.textContent = `${fmt.format(d)} IST`
    clock.dateTime = d.toISOString()
}
tick()
setInterval(tick, 15_000)

/* ---------- splitting type: a hidden plain copy for screen readers, animated pieces for the eye ---------- */
function el(tag: string, cls?: string, text?: string) {
    const n = document.createElement(tag)
    if (cls) n.className = cls
    if (text !== undefined) n.textContent = text
    return n
}
function shell(h: HTMLElement) {
    const text = (h.textContent ?? '').replace(/\s+/g, ' ').trim()
    h.textContent = ''
    h.append(el('span', 'sr', text))
    const vis = el('span')
    vis.setAttribute('aria-hidden', 'true')
    h.append(vis)
    return {text, vis}
}
function splitInto(h: HTMLElement, piece: (word: string) => HTMLElement, pick: string) {
    const {text, vis} = shell(h)
    const words = text.split(' ')
    words.forEach((w, i) => {
        vis.append(piece(w))
        if (i < words.length - 1) vis.append(' ')
    })
    return Array.from(vis.querySelectorAll<HTMLElement>(pick))
}
const splitWords = (h: HTMLElement) =>
    splitInto(
        h,
        (w) => {
            const mask = el('span', 'wm')
            mask.append(el('span', 'w', w))
            return mask
        },
        '.w'
    )
const splitChars = (h: HTMLElement) =>
    splitInto(
        h,
        (w) => {
            const mask = el('span', 'wm')
            for (const ch of w) mask.append(el('span', 'c', ch))
            return mask
        },
        '.c'
    )
const splitPlain = (h: HTMLElement) => splitInto(h, (w) => el('span', 'fw', w), '.fw')

/* ---------- the opening ---------- */
function intro() {
    root.classList.add('booted')
    if (!motion) return
    const name = document.getElementById('name')
    const chars = name ? splitChars(name) : []
    const tl = gsap.timeline({defaults: {ease: EASE}})
    tl.fromTo('.status', {y: 14, opacity: 0}, {y: 0, opacity: 1, duration: 1}, 0.05)
    if (name) tl.set(name, {opacity: 1}, 0.1).fromTo(chars, {yPercent: 112}, {yPercent: 0, duration: 1.25, stagger: 0.028}, 0.12)
    tl.fromTo(['.lead', '.lead2', '.acts', '.where'], {y: 22, opacity: 0}, {y: 0, opacity: 1, duration: 1.1, stagger: 0.08}, 0.45)
        .fromTo('.hero-art', {opacity: 0}, {opacity: 1, duration: 1.2}, 0.2)
        .fromTo(
            '.orb',
            {clipPath: 'inset(16% 16% 16% 16% round 48px)', scale: 1.06},
            {clipPath: 'inset(0% 0% 0% 0% round 28px)', scale: 1, duration: 1.9, clearProps: 'clipPath,transform'},
            0.2
        )
}

/* ---------- scroll: the hero drifts apart as you leave it, and the shape comes closer ---------- */
let studio: ParticleStudio | null = null
const HOME = 4.3
function heroScroll() {
    if (!motion) return
    ScrollTrigger.create({
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        onUpdate: (s) => studio?.setDistance(HOME - 1.4 * s.progress)
    })
    if (phone) return
    const leave = {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}
    gsap.to('.hero-art', {yPercent: 16, ease: 'none', scrollTrigger: leave})
    gsap.to('.hero-copy', {yPercent: -8, ease: 'none', scrollTrigger: {...leave}})
}

/* ---------- scroll: everything else arrives once, in reading order ---------- */
function reveals() {
    if (!motion) return

    // headings rise word by word out of their own masks
    document.querySelectorAll<HTMLElement>('.split').forEach((h) => {
        const words = splitWords(h)
        gsap.set(words, {yPercent: 112})
        ScrollTrigger.create({
            trigger: h,
            start: 'top 88%',
            once: true,
            onEnter: () => gsap.to(words, {yPercent: 0, duration: 1.25, ease: EASE, stagger: 0.07})
        })
    })

    // lines of copy, cards and list rows settle in, staggered when they arrive together
    const batch = (sel: string, from: gsap.TweenVars, stagger: number, duration = 1.1) => {
        const items = gsap.utils.toArray<HTMLElement>(sel)
        if (!items.length) return
        gsap.set(items, {opacity: 0, ...from})
        ScrollTrigger.batch(items, {
            start: 'top 92%',
            once: true,
            onEnter: (els) => gsap.to(els, {opacity: 1, x: 0, y: 0, duration, ease: EASE, stagger, overwrite: true})
        })
    }
    batch('.rv', {y: 26}, 0.08)
    batch('.rise', {y: 64}, 0.12, 1.4)
    batch('.post', {y: 30}, 0.08)
    batch('.store', {y: 40}, 0.09, 1.2)
    batch('.links li', {x: -24}, 0.07)
    batch('.wins li', {y: 16}, 0.1)

    // the three columns: their rule draws across, then the text follows
    document.querySelectorAll<HTMLElement>('.cols').forEach((c) => {
        const cols = c.querySelectorAll('.col')
        gsap.set(c, {'--rule': 0})
        gsap.set(cols, {opacity: 0, y: 24})
        ScrollTrigger.create({
            trigger: c,
            start: 'top 88%',
            once: true,
            onEnter: () => {
                gsap.to(c, {'--rule': 1, duration: 1.4, ease: 'expo.inOut'})
                gsap.to(cols, {opacity: 1, y: 0, duration: 1.1, ease: EASE, stagger: 0.1, delay: 0.2})
            }
        })
    })
    document.querySelectorAll<HTMLElement>('.row').forEach((r) => {
        gsap.set(r, {'--rule': 0})
        ScrollTrigger.create({trigger: r, start: 'top 90%', once: true, onEnter: () => gsap.to(r, {'--rule': 1, duration: 1.6, ease: 'expo.inOut'})})
    })

    // the proof line fills in, word by word, as you read down to it
    const fill = document.querySelector<HTMLElement>('.fill')
    if (fill) {
        const words = splitPlain(fill)
        gsap.fromTo(words, {opacity: 0.14}, {opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: {trigger: fill, start: 'top 88%', end: 'top 48%', scrub: true}})
    }

    // each screenshot window opens as it comes up the screen, its page settling inside it
    document.querySelectorAll<HTMLElement>('.gal .win').forEach((win) => {
        const zoom = win.querySelector<HTMLElement>('.zoom')
        if (phone) {
            gsap.set(win, {opacity: 0, y: 40})
            ScrollTrigger.create({trigger: win, start: 'top 92%', once: true, onEnter: () => gsap.to(win, {opacity: 1, y: 0, duration: 1.2, ease: EASE})})
            return
        }
        const apply = (p: number) => {
            const e = 1 - Math.pow(1 - p, 3)
            const done = p >= 0.999
            const side = ((1 - e) * 7).toFixed(2)
            win.style.clipPath = done ? '' : `inset(${((1 - e) * 12).toFixed(2)}% ${side}% 0% ${side}% round 16px)`
            win.style.transform = done ? '' : `scale(${(0.955 + 0.045 * e).toFixed(4)})`
            if (zoom) zoom.style.transform = done ? '' : `scale(${(1.16 - 0.16 * e).toFixed(4)})`
        }
        apply(0)
        ScrollTrigger.create({trigger: win, start: 'top 96%', end: 'top 28%', onUpdate: (s) => apply(s.progress), onRefresh: (s) => apply(s.progress)})
    })

    // the rover photos drift inside their frame (the wrapper drifts, so changing photo never fights the drift)
    const team = document.querySelector<HTMLElement>('.ph .drift')
    if (team) gsap.fromTo(team, {scale: 1.16, yPercent: -6}, {yPercent: 6, ease: 'none', scrollTrigger: {trigger: '.ph', start: 'top bottom', end: 'bottom top', scrub: true}})
}

/* ---------- galleries: whole screenshots, cross-faded, by thumb, arrow button or arrow key ---------- */
function galleries() {
    document.querySelectorAll<HTMLElement>('[data-gallery]').forEach((g) => {
        const shot = g.querySelector<HTMLImageElement>('.shot')
        const thumbs = Array.from(g.querySelectorAll<HTMLButtonElement>('.th'))
        const cap = g.querySelector<HTMLElement>('.ctext')
        const count = g.querySelector<HTMLElement>('.count')
        if (!shot || !thumbs.length) return
        let i = 0
        let token = 0
        const show = (n: number) => {
            n = (n + thumbs.length) % thumbs.length
            if (n === i) return
            i = n
            const t = thumbs[n]
            const name = t.dataset.img ?? ''
            const alt = t.dataset.alt ?? ''
            thumbs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === n)))
            if (cap) cap.textContent = alt
            if (count) count.textContent = `${n + 1} / ${thumbs.length}`
            const next = new Image()
            // a thumb names a pair of sizes (data-img), or one file (data-src) for photos that only come in one
            const src = t.dataset.src
            if (!src) {
                next.sizes = shot.sizes
                next.srcset = `/img/${name}-800.webp 800w, /img/${name}-1600.webp 1600w`
            }
            next.src = src ?? `/img/${name}-1600.webp`
            const mine = ++token
            const swap = () => {
                if (mine !== token) return
                shot.srcset = next.srcset
                shot.src = next.src
                shot.alt = alt
                if (motion) gsap.fromTo(shot, {opacity: 0, scale: 1.025}, {opacity: 1, scale: 1, duration: 0.9, ease: EASE, overwrite: true})
            }
            const ready = next.decode().catch(() => undefined)
            if (motion) gsap.to(shot, {opacity: 0, duration: 0.22, ease: 'power2.in', overwrite: true, onComplete: () => void ready.then(swap)})
            else void ready.then(swap)
        }
        thumbs.forEach((b, k) => b.addEventListener('click', () => show(k)))
        g.querySelectorAll<HTMLButtonElement>('.arr').forEach((b) => b.addEventListener('click', () => show(i + Number(b.dataset.step))))
        g.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') show(i + 1)
            if (e.key === 'ArrowLeft') show(i - 1)
        })
    })
}

/* ---------- the rover video loads only when asked for ---------- */
function videos() {
    document.querySelectorAll<HTMLAnchorElement>('a[data-yt]').forEach((a) =>
        a.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return
            e.preventDefault()
            const f = document.createElement('iframe')
            f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`
            f.title = 'Our URC 2022 review video'
            f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
            f.allowFullscreen = true
            const box = el('div', 'vid')
            box.append(f)
            a.replaceWith(box)
            f.focus()
        })
    )
}

/* ---------- the shape: the GetLayers particle engine, live in its tile ---------- */
const FORMS = [
    {kind: 'attractor', seed: 0, a: '#25b8ff', b: '#b04dff', name: 'Attractor'},
    {kind: 'coral', seed: 3, a: '#2f6bff', b: '#8dd8ff', name: 'Coral'},
    {kind: 'portal', seed: 2, a: '#8f5bff', b: '#69beff', name: 'Portal'},
    {kind: 'tornado', seed: 5, a: '#ff1f4a', b: '#ffb03d', name: 'Tornado'},
    {kind: 'nebula', seed: 7, a: '#4c97ff', b: '#b04dff', name: 'Nebula'},
    {kind: 'magneto', seed: 1, a: '#ff4a1c', b: '#ffd2a1', name: 'Magnetosphere'}
]
function hexLerp(a: string, b: string, t: number) {
    const pa = parseInt(a.slice(1), 16)
    const pb = parseInt(b.slice(1), 16)
    const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t)
    return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`
}
async function shape() {
    const orb = document.getElementById('orb')
    const canvas = document.getElementById('shape') as HTMLCanvasElement | null
    const cap = document.getElementById('shape-cap')
    const nextBtn = document.getElementById('next-shape') as HTMLButtonElement | null
    if (!motion || !orb || !canvas) return // reduced motion keeps the still
    let gl = false
    try {
        gl = !!document.createElement('canvas').getContext('webgl2')
    } catch {
        gl = false
    }
    if (!gl) return
    const nav = navigator as Navigator & {deviceMemory?: number}
    const lite = phone || coarse || (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4
    const {ParticleStudio} = await import('./field/engine')
    const settings: ParticleFieldSettings = {
        count: lite ? 60000 : 150000,
        size: lite ? 2.3 : 2,
        speed: 0.45,
        opacity: 0.72,
        bloomStrength: 0.75,
        bloomRadius: 0.08,
        bloomThreshold: 0.21,
        colorA: FORMS[0].a,
        colorB: FORMS[0].b,
        autorotate: false
    }
    const s = new ParticleStudio(canvas, settings)
    studio = s
    s.setDistance(HOME) // eases in from the engine's own home, a slow push toward the shape
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2)
    const fit = () => {
        const r = orb.getBoundingClientRect()
        s.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)), dpr)
    }
    fit()
    new ResizeObserver(fit).observe(orb)

    // draw only while the tile is on screen and the tab is visible
    let onScreen = true
    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        s.renderFrame(dt)
        raf = requestAnimationFrame(frame)
    }
    const run = () => {
        cancelAnimationFrame(raf)
        if (onScreen && !document.hidden) {
            last = performance.now()
            raf = requestAnimationFrame(frame)
        }
    }
    new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting
        run()
    }).observe(orb)
    document.addEventListener('visibilitychange', run)
    run()

    const hint = coarse ? '' : ' · drag to turn it'
    const caption = (n: number) => {
        if (cap) cap.textContent = `${FORMS[n].name} · drawn live with Three.js${hint}`
    }
    await s.showForm(FORMS[0].kind, FORMS[0].seed, 'gather')
    orb.classList.add('live')
    caption(0)
    if (!nextBtn) return
    nextBtn.hidden = false
    let at = 0
    const colour = {a: FORMS[0].a, b: FORMS[0].b}
    nextBtn.addEventListener('click', () => {
        const from = {...colour}
        at = (at + 1) % FORMS.length
        const f = FORMS[at]
        void s.showForm(f.kind, f.seed, 'morph')
        caption(at)
        const mix = {t: 0}
        gsap.to(mix, {
            t: 1,
            duration: 1.6,
            ease: 'power2.inOut',
            overwrite: true,
            onUpdate: () => {
                colour.a = hexLerp(from.a, f.a, mix.t)
                colour.b = hexLerp(from.b, f.b, mix.t)
                s.setColors(colour.a, colour.b)
            }
        })
    })
}

/* ---------- the loader: counts while the fonts and the first picture arrive, then lifts like a curtain ---------- */
// resolves when the opening should start: mid-lift with the loader, or once the fonts are in (700ms at most) without it
function loader(): Promise<void> {
    const fontsReady = (document.fonts?.ready ?? Promise.resolve()).then(() => undefined)
    const box = document.getElementById('loader')
    if (!motion || !box || !root.classList.contains('loading')) return Promise.race([fontsReady, wait(700)])
    root.classList.add('ld-js') // the CSS fallbacks stand down; this script lifts the curtain
    lenis?.stop()
    const n = document.getElementById('ld-n')
    const bar = document.getElementById('ld-bar')
    const shown = {v: 0}
    const draw = () => {
        if (n) n.textContent = String(Math.round(shown.v))
        if (bar) bar.style.transform = `scaleX(${(shown.v / 100).toFixed(4)})`
    }
    const still = document.querySelector<HTMLImageElement>('.orb img')
    const ready = Promise.all([fontsReady, still?.decode().catch(() => undefined), wait(650)])
    // the count runs ahead to 88 and waits there for the real work; it never holds the page past 2.2s
    const count = gsap.to(shown, {v: 88, duration: 1.6, ease: 'power3.out', onUpdate: draw})
    return Promise.race([ready, wait(2200)]).then(
        () =>
            new Promise<void>((open) => {
                count.kill()
                gsap.set(box, {clipPath: 'inset(0% 0% 0% 0%)'})
                gsap.timeline({
                    defaults: {ease: 'expo.inOut'},
                    onComplete: () => {
                        root.classList.add('loaded')
                        root.classList.remove('loading')
                        lenis?.start()
                    }
                })
                    .to(shown, {v: 100, duration: 0.45, ease: 'power2.out', onUpdate: draw})
                    .to(['.ld-name span', '.ld-n span'], {yPercent: -110, duration: 0.7, ease: 'expo.in', stagger: 0.05}, '+=0.05')
                    .to(bar, {scaleX: 0, transformOrigin: '100% 50%', duration: 0.5, ease: 'expo.in'}, '<')
                    .to(box, {clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05}, '-=0.15')
                    .add(() => open(), '-=0.6')
            })
    )
}

/* ---------- start ---------- */
galleries()
videos()
reveals()
heroScroll()
const opened = loader()
void opened.then(() => {
    intro()
    ScrollTrigger.refresh()
})
const loaded = new Promise<void>((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', () => r(), {once: true})))
void loaded.then(() => ScrollTrigger.refresh())
// the shape compiles its shaders after the curtain is up, so the count never stutters
void Promise.all([opened, loaded]).then(() => setTimeout(() => void shape(), 120))
// web fonts and late images can change the page's height after load; measure the triggers again when they do
let remeasure = 0
new ResizeObserver(() => {
    clearTimeout(remeasure)
    remeasure = window.setTimeout(() => ScrollTrigger.refresh(), 120)
}).observe(document.body)

