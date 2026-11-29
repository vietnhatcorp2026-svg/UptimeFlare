import type { NextRequest } from 'next/server'

export const runtime = 'edge'

const FALLBACK_NODES = [
  { label: 'Trang chủ DSG', path: 'dsg.com.vn/' },
  { label: 'Giải pháp An ninh mạng', path: '/giai-phap-an-ninh-mang' },
  { label: 'Hạ tầng & Cloud', path: '/ha-tang-cloud' },
  { label: 'Dịch vụ SOC 24/7', path: '/dich-vu-soc' },
  { label: 'Tư vấn & Tích hợp', path: '/tu-van-tich-hop' },
  { label: 'Sản phẩm Bảo mật', path: '/san-pham' },
  { label: 'Tin tức & Cảnh báo', path: '/tin-tuc' },
  { label: 'Liên hệ Hỗ trợ', path: '/lien-he' },
]

export default async function handler(req: NextRequest) {
  try {
    const res = await fetch('https://dsg.com.vn/sitemap.xml', {
      headers: { 'User-Agent': 'DSG-Status-Monitor/1.0' },
    })

    if (!res.ok) {
      return new Response(JSON.stringify({ nodes: FALLBACK_NODES }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const xml = await res.text()
    const locMatches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim())

    if (locMatches.length === 0) {
      return new Response(JSON.stringify({ nodes: FALLBACK_NODES }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const nodes = locMatches.slice(0, 14).map((url) => {
      try {
        const u = new URL(url)
        const cleanPath = u.pathname === '/' ? 'dsg.com.vn/' : u.pathname.replace(/\/$/, '')
        const slug = cleanPath.split('/').filter(Boolean).pop() || 'Trang chủ DSG'
        const label = decodeURIComponent(slug)
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
        return { label, path: cleanPath }
      } catch {
        return { label: url, path: url }
      }
    })

    return new Response(JSON.stringify({ nodes }), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 's-maxage=3600',
      },
    })
  } catch {
    return new Response(JSON.stringify({ nodes: FALLBACK_NODES }), {
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
