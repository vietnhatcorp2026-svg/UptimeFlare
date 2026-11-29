// Don't edit this line
import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

const pageConfig: PageConfig = {
  // Tiêu đề hiển thị trên trang Status Page
  title: "Trạng Thái Hệ Thống",
  // Các liên kết ở góc trên bên phải trang Status
  links: [
    { link: 'https://vietnhatcorp.vn/', label: 'Trang chủ' },
    { link: 'mailto:vietnhatcorp2026@gmail.com', label: 'Liên hệ', highlight: true },
  ],
}

const workerConfig: WorkerConfig = {
  // Danh sách các dịch vụ cần theo dõi (Monitors)
  monitors: [
    {
      id: 'vietnhatcorp_web',
      name: 'Website Việt Nhật Corp',
      method: 'GET',
      target: 'https://vietnhatcorp.vn/',
      tooltip: 'Trang chủ Việt Nhật Corp',
      statusPageLink: 'https://vietnhatcorp.vn/',
      expectedCodes: [200],
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    },
    {
      id: 'dsg_web',
      name: 'Website DSG',
      method: 'GET',
      target: 'https://www.dsg.com.vn/',
      tooltip: 'Trang chủ DSG',
      statusPageLink: 'https://www.dsg.com.vn/',
      expectedCodes: [200],
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    },
  ],

  // Cấu hình gửi cảnh báo khi sự cố xảy ra
  notification: {
    // Múi giờ Việt Nam
    timeZone: 'Asia/Ho_Chi_Minh',
    // Chờ 3 phút (3 lần check liên tiếp lỗi) mới gửi thông báo để tránh báo động giả
    gracePeriod: 3,
  },
}

// Cấu hình thông báo bảo trì định kỳ (Để mảng rỗng [] nếu không có lịch bảo trì)
const maintenances: MaintenanceConfig[] = []

// Don't edit this line
export { maintenances, pageConfig, workerConfig }
