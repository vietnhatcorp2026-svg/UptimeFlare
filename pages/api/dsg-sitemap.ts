import type { NextRequest } from 'next/server'

export const runtime = 'edge'

const BASE_URL = 'https://www.dsg.com.vn'

function getLocsFromXml(xml: string): string[] {
  const results: string[] = []
  const parts = xml.split('<loc>')
  for (let i = 1; i < parts.length; i++) {
    const endIdx = parts[i].indexOf('</loc>')
    if (endIdx !== -1) {
      const val = parts[i].substring(0, endIdx).trim()
      if (val) results.push(val)
    }
  }
  return results
}

function getLinksFromHtml(html: string) {
  const results: any[] = []
  const seen: Record<string, boolean> = {}
  const parts = html.split('<a ')

  for (let i = 1; i < parts.length; i++) {
    const chunk = parts[i]
    const hrefMatch = chunk.match(/href=["']([^"'#]+)["']/i)
    if (!hrefMatch) continue

    const closeTagIdx = chunk.indexOf('>')
    const endAIdx = chunk.indexOf('</a>')
    let text = ''
    if (closeTagIdx !== -1 && endAIdx !== -1 && endAIdx > closeTagIdx) {
      text = chunk
        .substring(closeTagIdx + 1, endAIdx)
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    }

    try {
      const u = new URL(hrefMatch[1].trim(), BASE_URL)
      if (u.hostname !== 'www.dsg.com.vn' && u.hostname !== 'dsg.com.vn') continue
      const cleanPath = u.pathname.replace(/\/$/, '') || '/'
      if (seen[cleanPath]) continue
      seen[cleanPath] = true

      results.push({
        path: cleanPath,
        label: text.length >= 2 && text.length <= 50 ? text : '',
      })
    } catch {
      continue
    }
  }
  return results
}

function humanizeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug)
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
  } catch {
    return slug
  }
}

export default async function handler(req: NextRequest) {
  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  }

  const urlSet: Record<string, boolean> = {}
  const labelMap: Record<string, string> = {}

  try {
    const xmlEndpoints = [`${BASE_URL}/sitemap.xml`, `${BASE_URL}/sitemap_index.xml`]
    for (const endpoint of xmlEndpoints) {
      const res = await fetch(endpoint, { headers })
      if (!res.ok) continue

      const xml = await res.text()
      const locs = getLocsFromXml(xml)
      const subSitemaps = locs.filter((u) => u.endsWith('.xml'))
      const directUrls = locs.filter((u) => !u.endsWith('.xml'))

      directUrls.forEach((u) => {
        urlSet[u] = true
      })

      if (subSitemaps.length > 0) {
        for (const subUrl of subSitemaps.slice(0, 4)) {
          try {
            const subRes = await fetch(subUrl, { headers })
            if (subRes.ok) {
              const subXml = await subRes.text()
              const subLocs = getLocsFromXml(subXml)
              subLocs.forEach((u) => {
                if (!u.endsWith('.xml')) urlSet[u] = true
              })
            }
          } catch {
            continue
          }
        }
      }

      if (Object.keys(urlSet).length > 0) break
    }

    const homeRes = await fetch(`${BASE_URL}/`, { headers })
    if (homeRes.ok) {
      const html = await homeRes.text()
      const topLinks = getLinksFromHtml(html)
      topLinks.forEach((item) => {
        urlSet[`${BASE_URL}${item.path}`] = true
        if (item.label) labelMap[item.path] = item.label
      })

      const level1Paths = topLinks
        .map((l) => l.path)
        .filter((p) => p !== '/' && p.split('/').filter(Boolean).length === 1)
        .slice(0, 4)

      for (const p of level1Paths) {
        try {
          const pageRes = await fetch(`${BASE_URL}${p}`, { headers })
          if (pageRes.ok) {
            const pageHtml = await pageRes.text()
            const subLinks = getLinksFromHtml(pageHtml)
            subLinks.forEach((item) => {
              urlSet[`${BASE_URL}${item.path}`] = true
              if (item.label && !labelMap[item.path]) {
                labelMap[item.path] = item.label
              }
            })
          }
        } catch {
          continue
        }
      }
    }
  } catch {
    // Ignore errors
  }

  const treeMap: Record<string, any> = {}
  const sparkNodes: any[] = []

  const sortedPaths = Object.keys(urlSet)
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
    const rootTitle = labelMap[rootPath] || humanizeSlug(rootSlug)

    if (!treeMap[rootPath]) {
      treeMap[rootPath] = {
        title: rootTitle,
        path: rootPath,
        depth: 1,
        children: [],
      }
    }

    const rootNode = treeMap[rootPath]

    if (segments.length === 1) {
      sparkNodes.push({
        label: rootTitle,
        breadcrumb: `www.dsg.com.vn › ${rootTitle}`,
        path: rootPath,
        depth: 1,
      })
    } else if (segments.length === 2) {
      const childPath = `/${segments[0]}/${segments[1]}`
      const childTitle = labelMap[childPath] || humanizeSlug(segments[1])

      if (
        !rootNode.children.some((c: any) => c.path === childPath) &&
        rootNode.children.length < 6
      ) {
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
      const childTitle = labelMap[childPath] || humanizeSlug(segments[1])
      let childNode = rootNode.children.find((c: any) => c.path === childPath)

      if (!childNode && rootNode.children.length < 6) {
        childNode = { title: childTitle, path: childPath, subChildren: [] }
        rootNode.children.push(childNode)
      }

      if (childNode && childNode.subChildren.length < 4) {
        const leafTitle = labelMap[fullPath] || humanizeSlug(segments[segments.length - 1])
        if (!childNode.subChildren.some((s: any) => s.path === fullPath)) {
          childNode.subChildren.push({ title: leafTitle, path: fullPath })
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

  const tree = Object.values(treeMap).slice(0, 8)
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
