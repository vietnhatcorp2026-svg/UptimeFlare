// Don't edit this line
import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

const pageConfig: PageConfig = {
  // Tiêu đề hiển thị trên trang Status Page
  title: "Trạng Thái Hệ Thống",
  // Các liên kết ở góc trên bên phải trang Status
  links: [
    { link: 'https://example.com', label: 'Trang chủ' },
    { link: 'mailto:admin@example.com', label: 'Liên hệ', highlight: true },
  ],
}

const workerConfig: WorkerConfig = {
  // Danh sách các dịch vụ cần theo dõi (Monitors)
  monitors: [
    // 1. Mẫu kiểm tra Website (HTTP/HTTPS)
    {
      // `id` phải là duy nhất (không dấu, không khoảng trắng). Giữ nguyên ID để không mất lịch sử.
      id: 'main_website',
      name: 'Website Chính',
      method: 'GET',
      target: 'https://example.com',
      tooltip: 'Trang chủ chính thức',
      statusPageLink: 'https://example.com',
      expectedCodes: [200],
      timeout: 10000,
      headers: {
        'User-Agent': 'Uptimeflare',
      },
    },

    // 2. Mẫu kiểm tra API hoặc trang có kiểm tra từ khóa
    {
      id: 'api_service',
      name: 'Hệ thống API',
      method: 'GET',
      target: 'https://api.example.com/health',
      tooltip: 'Kiểm tra sức khỏe API Backend',
      expectedCodes: [200],
      timeout: 10000,
      // Bắt buộc nội dung trả về phải chứa chữ "ok" mới tính là hoạt động
      responseKeyword: 'ok',
      // Nếu chứa chữ này sẽ báo lỗi ngay lập tức
      responseForbiddenKeyword: 'error',
    },

    // 3. Mẫu kiểm tra cổng dịch vụ (TCP Ping - SSH, Database, Game Server...)
    // (Xóa hoặc comment khối này nếu bạn không dùng)
    {
      id: 'vps_ssh',
      name: 'Server Chính (SSH)',
      method: 'TCP_PING',
      target: '1.2.3.4:22', // Thay bằng IP:Port của bạn
      tooltip: 'Kiểm tra kết nối cổng 22',
      timeout: 5000,
    },
  ],

  // Cấu hình gửi cảnh báo khi sự cố xảy ra
  notification: {
    // Ví dụ cấu hình gửi qua Telegram Bot (Xóa khối `webhook` nếu không cần báo động)
    webhook: {
      // Thay <BOT_TOKEN> bằng token lấy từ @BotFather
      url: 'https://api.telegram.org/bot<BOT_TOKEN>/sendMessage',
      payloadType: 'x-www-form-urlencoded',
      payload: {
        // Thay <CHAT_ID> bằng ID chat hoặc ID nhóm Telegram của bạn (ví dụ: -100123456789)
        chat_id: '<CHAT_ID>',
        text: '$MSG',
      },
      timeout: 10000,
    },
    // Múi giờ Việt Nam
    timeZone: 'Asia/Ho_Chi_Minh',
    // Chờ 3 phút (3 lần check liên tiếp lỗi) mới gửi thông báo để tránh báo động giả
    gracePeriod: 3,
  },
}

// Cấu hình thông báo bảo trì định kỳ (Để mảng rỗng [] nếu không có lịch bảo trì)
const maintenances: MaintenanceConfig[] = [
  /* Bỏ comment khối dưới đây khi bạn cần thông báo bảo trì trên trang Status:
  {
    monitors: ['main_website', 'api_service'],
    title: 'Bảo trì nâng cấp hệ thống',
    body: 'Hệ thống đang được nâng cấp định kỳ, có thể gián đoạn trong ít phút.',
    start: '2026-12-01T00:00:00+07:00',
    end: '2026-12-01T02:00:00+07:00',
    color: 'yellow',
  },
  */
]

// Don't edit this line
export { maintenances, pageConfig, workerConfig }
