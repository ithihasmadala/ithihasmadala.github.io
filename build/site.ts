// What the page fills in when it builds: the handles, the Writing list (the Opus Aether blog's feed and my own
// posts in posts/*.md), this site's RSS feed and a page for each of my own posts.
import {readFile, readdir} from 'node:fs/promises'
import {join} from 'node:path'
import {marked} from 'marked'
import type {Plugin, Rollup} from 'vite'

export const SITE = {
    url: 'https://ithihasmadala.github.io',
    name: 'Ithihas Madala',
    x: 'helloithihas',
    /** Instagram handle without the @; empty hides every Instagram link. */
    instagram: '',
    /** Show "IRC 2023: 4th in the world, and the Excellence Award" once it's confirmed. */
    ircConfirmed: false,
    /** The company blog's RSS feed: a URL, or a local file for previews (FEED_URL=path pnpm dev). */
    feed: process.env.FEED_URL ?? 'https://opusaether.com/blog/feed.xml',
    /** How many posts the home page lists; the RSS feed carries all of them. */
    listed: 8
}

export type Post = {
    title: string
    url: string
    date: Date
    author: string
    kind: string
    summary: string
    /** Mine, on this site, with its own page; otherwise a company post that links back to opusaether.com. */
    slug?: string
    html?: string
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const unxml = (s: string) =>
    s
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&(apos|#39);/g, "'")
        .replace(/&amp;/g, '&')
const tag = (xml: string, name: string) => {
    const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`))
    return m ? unxml(m[1].trim()) : ''
}
const day = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'})
const iso = (d: Date) => d.toISOString().slice(0, 10)

/** The company blog's posts. A feed that can't be read leaves the list to my own posts, and the build goes on. */
export async function companyPosts(feed = SITE.feed): Promise<Post[]> {
    let xml: string
    try {
        if (/^https?:\/\//.test(feed)) {
            const res = await fetch(feed, {signal: AbortSignal.timeout(15_000), headers: {accept: 'application/rss+xml, application/xml'}})
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            xml = await res.text()
        } else xml = await readFile(feed, 'utf8')
    } catch (err) {
        console.warn(`[writing] the company feed wasn't read (${feed}): ${(err as Error).message}`)
        return []
    }
    return Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g), ([, item]) => ({
        title: tag(item, 'title'),
        url: tag(item, 'link'),
        date: new Date(tag(item, 'pubDate')),
        author: tag(item, 'dc:creator'),
        kind: tag(item, 'category'),
        summary: tag(item, 'description')
    })).filter((p) => p.title && p.url.startsWith('https://opusaether.com/') && !Number.isNaN(p.date.getTime()))
}

/** My own posts: posts/<slug>.md with a front matter of title, date (YYYY-MM-DD), summary, and optionally kind and draft. */
export async function ownPosts(dir = 'posts'): Promise<Post[]> {
    let files: string[]
    try {
        files = (await readdir(dir)).filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    } catch {
        return []
    }
    const posts: Post[] = []
    for (const file of files) {
        const slug = file.replace(/\.md$/, '')
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`posts/${file}: name it in lowercase words joined by hyphens`)
        const src = await readFile(join(dir, file), 'utf8')
        const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
        if (!m) throw new Error(`posts/${file}: it needs a front matter between --- lines`)
        const meta: Record<string, string> = {}
        for (const line of m[1].split(/\r?\n/)) {
            const kv = line.match(/^(\w+):\s*(.*)$/)
            if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim()
        }
        if (meta.draft === 'true') continue
        const date = new Date(`${meta.date}T09:00:00+05:30`)
        if (!meta.title || Number.isNaN(date.getTime())) throw new Error(`posts/${file}: title and date (YYYY-MM-DD) are required`)
        posts.push({
            title: meta.title,
            url: `${SITE.url}/writing/${slug}/`,
            date,
            author: SITE.name,
            kind: meta.kind || 'Note',
            summary: meta.summary ?? '',
            slug,
            html: await marked.parse(m[2])
        })
    }
    return posts
}

export async function writing() {
    const [company, own] = await Promise.all([companyPosts(), ownPosts()])
    return [...own, ...company].sort((a, b) => b.date.getTime() - a.date.getTime())
}

function listItem(p: Post) {
    const by = p.author && p.author !== SITE.name ? ` · by ${esc(p.author)}` : ''
    const href = p.slug ? `/writing/${p.slug}/` : p.url
    const from = p.slug ? '' : '<span class="from">Opus Aether blog</span>'
    return `<li class="post"><time datetime="${iso(p.date)}">${day.format(p.date)}</time><div><a href="${esc(href)}">${esc(p.title)}</a><p>${esc(p.kind)}${by}</p></div>${from}</li>`
}

function rss(posts: Post[]) {
    const items = posts
        .map(
            (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${esc(p.url)}</link>
      <guid isPermaLink="true">${esc(p.url)}</guid>
      <pubDate>${p.date.toUTCString()}</pubDate>
      <dc:creator>${esc(p.author)}</dc:creator>
      <category>${esc(p.kind)}</category>
      <description>${esc(p.summary)}</description>
    </item>`
        )
        .join('\n')
    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${SITE.name}: writing</title>
    <link>${SITE.url}/</link>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Notes from building Opus Aether Industries, with the company blog's posts.</description>
    <language>en-IN</language>
${items}
  </channel>
</rss>
`
}

function postPage(p: Post, css: string) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(p.title)} · ${SITE.name}</title>
<meta name="description" content="${esc(p.summary)}" />
<meta name="theme-color" content="#faf9f7" />
<script>(function(){var d=document.documentElement,t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;document.querySelector('meta[name="theme-color"]').setAttribute('content',t==='dark'?'#0f0f0e':'#faf9f7')})()</script>
<link rel="canonical" href="${esc(p.url)}" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="alternate" type="application/rss+xml" title="${SITE.name}: writing" href="/feed.xml" />
<meta property="og:type" content="article" />
<meta property="og:url" content="${esc(p.url)}" />
<meta property="og:title" content="${esc(p.title)}" />
<meta property="og:description" content="${esc(p.summary)}" />
<meta property="og:image" content="${SITE.url}/og.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:creator" content="@${SITE.x}" />
<link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/${css}" />
</head>
<body>
<main class="article">
<a class="back" href="/#writing">← ${SITE.name}</a>
<h1>${esc(p.title)}</h1>
<p class="meta"><time datetime="${iso(p.date)}">${day.format(p.date)}</time> · ${esc(p.kind)}</p>
<div class="prose">
${p.html ?? ''}
</div>
</main>
</body>
</html>
`
}

/** Every link that leaves the site opens in a new tab, so the visitor keeps this page (noopener keeps it safe). */
const newTab = (html: string) =>
    html.replace(/<a\b([^>]*\bhref="https?:\/\/[^"]*"[^>]*)>/g, (tag: string, attrs: string) => {
        if (/\btarget=/.test(attrs)) return tag
        const rel = /\brel="/.test(attrs) ? attrs.replace(/\brel="([^"]*)"/, 'rel="$1 noopener"') : `${attrs} rel="noopener"`
        return `<a${rel} target="_blank">`
    })

/** Keep a marked block's contents (and drop its markers), or drop the block. */
const block = (html: string, name: string, keep: boolean) =>
    html.replace(new RegExp(`<!--${name}:start-->([\\s\\S]*?)<!--${name}:end-->`, 'g'), (_, inner: string) => (keep ? inner : ''))

export function personalSite(): Plugin {
    let posts: Post[] = []
    return {
        name: 'personal-site',
        async buildStart() {
            posts = await writing()
            const mine = posts.filter((p) => p.slug).length
            console.log(`[writing] ${posts.length} posts: ${mine} of mine, ${posts.length - mine} from the Opus Aether blog`)
        },
        transformIndexHtml: {
            order: 'pre',
            handler(html) {
                const sameAs = [
                    `https://x.com/${SITE.x}`,
                    ...(SITE.instagram ? [`https://www.instagram.com/${SITE.instagram}/`] : []),
                    'https://www.linkedin.com/in/ithihasmadala',
                    'https://github.com/ithihasmadala',
                    'https://www.fiverr.com/ithihaaas'
                ]
                html = block(html, 'ig', !!SITE.instagram)
                html = block(html, 'irc', SITE.ircConfirmed)
                html = block(html, 'writing', posts.length > 0)
                return newTab(
                    html
                        .replace('<!--posts-->', posts.slice(0, SITE.listed).map(listItem).join('\n'))
                        .replace('{{same_as}}', sameAs.map((u) => JSON.stringify(u)).join(', '))
                        .replace(/\{\{x\}\}/g, SITE.x)
                        .replace(/\{\{ig\}\}/g, SITE.instagram)
                )
            }
        },
        generateBundle(this: Rollup.PluginContext, _options: unknown, bundle: Rollup.OutputBundle) {
            if (!posts.length) return
            this.emitFile({type: 'asset', fileName: 'feed.xml', source: rss(posts)})
            const css = Object.values(bundle).find((f) => f.type === 'asset' && f.fileName.endsWith('.css'))?.fileName
            if (!css) this.error('no stylesheet in the bundle for the post pages')
            for (const p of posts) if (p.slug) this.emitFile({type: 'asset', fileName: `writing/${p.slug}/index.html`, source: postPage(p, css!)})
        }
    }
}
