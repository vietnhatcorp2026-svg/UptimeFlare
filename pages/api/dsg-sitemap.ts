import type { NextRequest } from 'next/server'

export const runtime = 'edge'

const BASE_URL = 'https://www.dsg.com.vn'

export interface DeepBranch {
  title: string
  path: string
  depth: number
  children: {
    title: string
    path: string
    subChildren?: { title: string; path: string }[]
  }[]
}

function extractTagValues(xml: string, regex: RegExp): string[] {
  const results: string[] = []
  let match: RegExpExecArray | null
  while ((match = regex.exec(xml)) !== null) {
    if (match[1]) results.push(match[1].trim())
  }
  return results
}

export default async function handler(req: NextRequest) {
  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  }

  const allUrls = new Set<string>()
  const labelMap = new Map<string, string>()

  try {
    // 1. Quét sâu toàn bộ sitemap.xml & tất cả sub-sitemap
    const xmlEndpoints = [`${BASE_URL}/sitemap.xml`, `${BASE_URL}/sitemap_index.xml`]
    for (const endpoint of xmlEndpoints) {
      const res = await fetch(endpoint, { headers })
      if (!res.ok) continue

      const xml = await res.text()
      const locs = extractTagValues(xml, /<loc>(.*?)<\/loc>/gi)
      const subSitemaps = locs.filter((u) => u.endsWith('.xml'))
      const directUrls = locs.filter((u) => !u.endsWith('.xml'))

      directUrls.forEach((u) => allUrls.add(u))

      if (subSitemaps.length > 0) {
        const subResults = await Promise.allSettled(
          subSitemaps
            .slice(0, 5)
            .map((subUrl) => fetch(subUrl, { headers }).then((r) => (r.ok ? r.text() : '')))
        )
        for (const r of subResults) {
          if (r.status === 'fulfilled' && r.value) {
            const subLocs = extractTagValues(r.value, /<loc>(.*?)<\/loc>/gi)
            subLocs.filter((u) => !u.endsWith('.xml')).forEach((u) => allUrls.add(u))
          }
        }
      }

      if (allUrls.size > 0) break
    }

    // 2. Quét thêm trang chủ & các nhánh cấp 1 từ HTML để lấy tên tiếng Việt có dấu + nhánh sâu
    const homeRes = await fetch(`${BASE_URL}/`, { headers })
    if (homeRes.ok) {
      const html = await homeRes.text()
      const topLinks = extractLinksFromHtml(html)
      topLinks.forEach(({ path, label }) => {
        allUrls.add(`${BASE_URL}${path}`)
        if (label) labelMap.set(path, label)
      })

      const level1Paths = topLinks
        .map((l) => l.path)
        .filter((p) => p !== '/' && p.split('/').filter(Boolean).length === 1)
        .slice(0, 4)

      const deepPages = await Promise.allSettled(
        level1Paths.map((p) =>
          fetch(`${BASE_URL}${p}`, { headers }).then((r) => (r.ok ? r.text() : ''))
        )
      )
      for (const page of deepPages) {
        if (page.status === 'fulfilled' && page.value) {
          const subLinks = extractLinksFromHtml(page.value)
          subLinks.forEach(({ path, label }) => {
            allUrls.add(`${BASE_URL}${path}`)
            if (label && !labelMap.has(path)) labelMap.set(path, label)
          })
        }
      }
    }
  } catch {
    // Bỏ qua lỗi mạng lẻ tẻ
  }

  // 3. Xây dựng cây phân cấp Deep Sitemap (Tầng 1 -> Tầng 2 -> Tầng 3)
  const treeMap = new Map<string, DeepBranch>()
  const sparkNodes: { label: string; breadcrumb: string; path: string; depth: number }[] = []

  const sortedPaths = Array.from(allUrls)
    .map((u) => {
      try {
        return new URL(u, BASE_URL).pathname.replace(/\/$/, '') || '/'
      } catch {
        return ''
      }
    })
    .filter((p) => p && p !== '/' && !/\.(jpg|jpeg|png|gif|svg|pdf|css|js|xml)$/i.test(p))
    .sort((a, b) => a.split('/').length - b.split('/').length)

  for (const fullPath of sortedPaths) {
    const segments = fullPath.split('/').filter(Boolean)
    if (segments.length === 0) continue

    const rootSlug = segments[0]
    const rootPath = `/${rootSlug}`
    const rootTitle = labelMap.get(rootPath) || humanizeSlug(rootSlug)

    if (!treeMap.has(rootPath)) {
      treeMap.set(rootPath, {
        title: rootTitle,
        path: rootPath,
        depth: 1,
        children: [],
      })
    }

    const rootNode = treeMap.get(rootPath)!

    if (segments.length === 1) {
      sparkNodes.push({
        label: rootTitle,
        breadcrumb: `www.dsg.com.vn › ${rootTitle}`,
        path: rootPath,
        depth: 1,
      })
    } else if (segments.length === 2) {
      const childPath = `/${segments[0]}/${segments[1]}`
      const childTitle = labelMap.get(childPath) || humanizeSlug(segments[1])

      if (!rootNode.children.some((c) => c.path === childPath) && rootNode.children.length < 6) {
        rootNode.children.push({ title: childTitle, path: childPath, subChildren: [] })
        sparkNodes.push({
          label: childTitle,
          breadcrumb: `${rootTitle} › ${childTitle}`,
          path: childPath,
          depth: 2,
        })
      }
    } else if (segments.length >= 3) {
      const childPath = `/${segments[0]}/${segments[1]}`
      const childTitle = labelMap.get(childPath) || humanizeSlug(segments[1])
      let childNode = rootNode.children.find((c) => c.path === childPath)

      if (!childNode && rootNode.children.length < 6) {
        childNode = { title: childTitle, path: childPath, subChildren: [] }
        rootNode.children.push(childNode)
      }

      if (childNode && (childNode.subChildren?.length || 0) < 4) {
        const leafTitle = labelMap.get(fullPath) || humanizeSlug(segments[segments.length - 1])
        if (!childNode.subChildren!.some((s) => s.path === fullPath)) {
          childNode.subChildren!.push({ title: leafTitle, path: fullPath })
          sparkNodes.push({
            label: leafTitle,
            breadcrumb: `${rootTitle} › ${childTitle} › ${leafTitle}`,
            path: fullPath,
            depth: 3,
          })
        }
      }
    }
  }

  const tree = Array.from(treeMap.values()).slice(0, 8)
  const prioritizedSparks = [
    ...sparkNodes.filter((n) => n.depth >= 2).slice(0, 12),
    ...sparkNodes.filter((n) => n.depth === 1).slice(0, 6),
  ]

  return new Response(
    JSON.stringify({
      totalUrls: sortedPaths.length,
      tree,
      sparks:
        prioritizedSparks.length > 0
          ? prioritizedSparks
          : [{ label: 'Trang chủ DSG', breadcrumb: 'www.dsg.com.vn/', path: '/', depth: 1 }],
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 's-maxage=1800',
      },
    }
  )
}

function extractLinksFromHtml(html: string) {
  const regex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi
  const results: { path: string; label: string }[] = []
  const seen = new Set<string>()
  let m: RegExpExecArray | null

  while ((m = regex.exec(html)) !== null) {
    const href = m[1].trim()
    const text = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    try {
      const u = new URL(href, BASE_URL)
      if (u.hostname !== 'www.dsg.com.vn' && u.hostname !== 'dsg.com.vn') continue
      const cleanPath = u.pathname.replace(/\/$/, '') || '/'
      if (seen.has(cleanPath)) continue
      seen.add(cleanPath)
      results.push({ path: cleanPath, label: text.length >= 2 && text.length <= 50 ? text : '' })
    } catch {
      continue
    }
  }
  return results
}

function humanizeSlug(slug: string) {
  return decodeURIComponent(slug)
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}
