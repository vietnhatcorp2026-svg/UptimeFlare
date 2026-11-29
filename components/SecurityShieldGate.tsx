import type { NextRequest } from 'next/server'

export const config = {
  runtime: 'edge',
}

export default async function handler(req: NextRequest) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, message: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = (await req.json()) as { username?: string; password?: string }
    const user = (body?.username || '').trim()
    const pass = body?.password || ''

    // Đọc trực tiếp từ Secret trên Cloudflare (mặc định admin / dsg@2026 nếu chưa cấu hình)
    const validUser = process.env.DSG_ADMIN_USER || 'admin'
    const validPass = process.env.DSG_ADMIN_PASS || 'dsg@2026'

    if (user === validUser && pass === validPass) {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(
      JSON.stringify({ ok: false, message: '⚠️ Sai tên đăng nhập hoặc mật khẩu truy cập!' }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  } catch {
    return new Response(JSON.stringify({ ok: false, message: 'Lỗi xử lý xác thực' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
