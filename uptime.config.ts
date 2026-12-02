// Don't edit this line
import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

const pageConfig: PageConfig = {
  // Tiêu đề hiển thị trên tab trình duyệt
  title: 'Trạng Thái Hệ Thống — Công Ty TNHH Giải Pháp Số Toàn Cầu (DSG)',
  // Logo & Favicon đặt trong thư mục public/ trên GitHub
  logo: '/logo.png',
  favicon: '/favicon.png',
  // Các liên kết điều hướng ở góc trên bên phải
  links: [
    { link: 'https://www.dsg.com.vn/', label: 'Trang chủ DSG' },
    { link: 'https://vietnhatcorp.vn/', label: 'Trang chủ Việt Nhật Corp' },
  ],
  // Gom nhóm các website hiển thị trên trang Status
  group: {
    '🌐 Hệ thống Website & Dịch vụ Trực tuyến': ['dsg_web', 'vietnhatcorp_web'],
  },
  // Footer 2 tông màu Đỏ cam (#D93829) & Đen (#181818) đồng bộ thương hiệu DSG
  customFooter: `
    <div style="margin-top: 48px; width: 100%; font-family: system-ui, -apple-system, sans-serif; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.12);">
      <div style="display: flex; flex-wrap: wrap;">
        <div style="flex: 1 1 320px; background: linear-gradient(135deg, #D93829 0%, #B81812 100%); color: #FFFFFF; padding: 28px 32px;">
          <div style="font-size: 16px; font-weight: 700; margin-bottom: 8px;">Công Ty TNHH Giải Pháp Số Toàn Cầu (DSG)</div>
          <div style="font-size: 13px; line-height: 1.6; opacity: 0.95;">
            MST/GPKD: 0305486031<br/>
            Giờ hoạt động: Thứ 2 - Thứ 6 / 08:00 - 17:30<br/>
            Địa chỉ: 150 Đường 2, KĐT Vạn Phúc, Quốc lộ 13, P. Hiệp Bình, TP. Hồ Chí Minh
          </div>
          <div style="margin-top: 16px; display: flex; flex-wrap: wrap; gap: 10px;">
            <a href="tel:+842899999996" style="background: #F28C28; color: #FFFFFF; text-decoration: none; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 600;">📞 +84-28-9999-9996</a>
            <a href="mailto:info@dsg.com.vn" style="background: #F28C28; color: #FFFFFF; text-decoration: none; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 600;">✉️ info@dsg.com.vn</a>
          </div>
        </div>
        <div style="flex: 1 1 280px; background-color: #181818; color: #E5E7EB; padding: 28px 32px; display: flex; flex-direction: column; justify-content: center;">
          <div style="font-size: 14px; font-weight: 700; color: #FFFFFF; letter-spacing: 0.5px; margin-bottom: 10px;">HỆ THỐNG GIÁM SÁT VẬN HÀNH 24/7</div>
          <div style="font-size: 13px; color: #9CA3AF; line-height: 1.6; margin-bottom: 14px;">
            Cập nhật tự động theo thời gian thực các cổng thông tin và dịch vụ trực tuyến của DSG &amp; Việt Nhật Corp.
          </div>
          <div style="font-size: 12px; color: #6B7280; border-top: 1px solid #2D2D2D; padding-top: 12px;">
            © 2026 Công Ty TNHH Giải Pháp Số Toàn Cầu (DSG) — Technologies That Simplify.
          </div>
        </div>
      </div>
    </div>
  `,
}

const workerConfig: WorkerConfig = {
  // Cấu hình danh sách các website cần giám sát
  monitors: [
    {
      id: 'dsg_web',
      name: 'Website Chính Thức DSG',
      method: 'HEAD',
      target: 'https://www.dsg.com.vn/',
      tooltip: 'Cổng thông tin Công Ty TNHH Giải Pháp Số Toàn Cầu (dsg.com.vn)',
      statusPageLink: 'https://www.dsg.com.vn/',
      expectedCodes: [200, 301, 302],
      timeout: 30000,
      checkProxy: 'worker://apac',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    },
    {
      id: 'vietnhatcorp_web',
      name: 'Website Việt Nhật Corp',
      method: 'HEAD',
      target: 'https://vietnhatcorp.vn/',
      tooltip: 'Cổng thông tin Việt Nhật Corp (vietnhatcorp.vn)',
      statusPageLink: 'https://vietnhatcorp.vn/',
      expectedCodes: [200, 301, 302],
      timeout: 30000,
      checkProxy: 'worker://apac',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    },
  ],

  // Cấu hình thông báo & múi giờ Việt Nam
  notification: {
    timeZone: 'Asia/Ho_Chi_Minh',
    gracePeriod: 3,
  },

  // Tự động bắn cảnh báo vào Group Zalo khi Website gặp lỗi (DOWN) & khi hết lỗi (UP)
  callbacks: {
    onStatusChange: async (
      env: any,
      monitor: any,
      isUp: boolean,
      timeIncidentStart: number,
      timeNow: number,
      reason: string
    ) => {
      const botToken = env.ZALO_BOT_TOKEN
      const chatId = env.ZALO_CHAT_ID

      if (!botToken || !chatId) {
        console.log('Thiếu ZALO_BOT_TOKEN hoặc ZALO_CHAT_ID trong Cloudflare Secrets')
        return
      }

      const durationSec = Math.max(0, timeNow - timeIncidentStart)

      // Bỏ qua các nhịp lag mạng ngắn dưới 3 phút (180 giây) để tránh báo động giả
      if (!isUp && durationSec < 180) {
        console.log(`[${monitor.name}] Đang theo dõi sự cố (${durationSec}s < 180s), chưa gửi cảnh báo Zalo.`)
        return
      }
      if (isUp && durationSec < 180) {
        console.log(`[${monitor.name}] Đã tự khôi phục sau ${durationSec}s (lag nhẹ), không làm phiền Zalo.`)
        return
      }

      const formatVNTime = (unixSec: number) =>
        new Date(unixSec * 1000).toLocaleString('vi-VN', {
          timeZone: 'Asia/Ho_Chi_Minh',
          hour12: false,
        })

      let message = ''

      if (!isUp) {
        message =
          `🚨 [CẢNH BÁO SỰ CỐ HỆ THỐNG]\n` +
          `━━━━━━━━━━━━━━━━━━━━\n` +
          `• Dịch vụ: ${monitor.name}\n` +
          `• Địa chỉ: ${monitor.target}\n` +
          `• Trạng thái: 🔴 NGỪNG HOẠT ĐỘNG (DOWN)\n` +
          `• Thời điểm lỗi: ${formatVNTime(timeIncidentStart)}\n` +
          `• Nguyên nhân: ${reason || 'Không phản hồi / Timeout'}\n` +
          `• Trang giám sát: https://status.vietnhatcorp.vn`
      } else {
        const mins = Math.floor(durationSec / 60)
        const secs = durationSec % 60
        const durationText = mins > 0 ? `${mins} phút ${secs} giây` : `${secs} giây`

        message =
          `✅ [KHÔI PHỤC HOẠT ĐỘNG]\n` +
          `━━━━━━━━━━━━━━━━━━━━\n` +
          `• Dịch vụ: ${monitor.name}\n` +
          `• Địa chỉ: ${monitor.target}\n` +
          `• Trạng thái: 🟢 ĐÃ HẾT LỖI (UP)\n` +
          `• Thời điểm phục hồi: ${formatVNTime(timeNow)}\n` +
          `• Tổng thời gian gián đoạn: ${durationText}\n` +
          `• Trang giám sát: https://status.vietnhatcorp.vn`
      }

      try {
        await fetch(`https://bot-api.zaloplatforms.com/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
          }),
        })
      } catch (err) {
        console.error('Lỗi gửi cảnh báo vào Group Zalo:', err)
      }
    },
  },
}

// Lịch bảo trì định kỳ (để trống nếu chưa có)
const maintenances: MaintenanceConfig[] = []

// Don't edit this line
export { maintenances, pageConfig, workerConfig }
