// Don't edit this line
import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

const pageConfig: PageConfig = {
  // Tiêu đề hiển thị trên tab trình duyệt
  title: "Trạng Thái Hệ Thống — Công Ty TNHH Giải Pháp Số Toàn Cầu (DSG)",
  // Logo & Favicon đặt trong thư mục public/
  logo: '/logo.png',
  favicon: '/favicon.ico',
  // Các liên kết điều hướng ở góc trên bên phải
  links: [
    { link: 'https://www.dsg.com.vn/', label: 'Trang chủ DSG' },
    { link: 'https://vietnhatcorp.vn/', label: 'Việt Nhật Corp' },
    { link: 'mailto:vietnhatcorp2026@gmail.com', label: 'Hỗ trợ kỹ thuật', highlight: true },
  ],
  // Gom nhóm dịch vụ hiển thị trên trang Status
  group: {
    '🌐 Hệ thống Website & Dịch vụ Trực tuyến': ['dsg_web', 'vietnhatcorp_web'],
  },
  // Chân trang bản quyền DSG
  customFooter: '© 2026 Công Ty TNHH Giải Pháp Số Toàn Cầu (DSG) — Technologies That Simplify.',
}

const workerConfig: WorkerConfig = {
  monitors: [
    {
      id: 'dsg_web',
      name: 'Website Chính Thức DSG',
      method: 'GET',
      target: 'https://www.dsg.com.vn/',
      tooltip: 'Cổng thông tin Công Ty TNHH Giải Pháp Số Toàn Cầu (dsg.com.vn)',
      statusPageLink: 'https://www.dsg.com.vn/',
      expectedCodes: [200],
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    },
    {
      id: 'vietnhatcorp_web',
      name: 'Website Việt Nhật Corp',
      method: 'GET',
      target: 'https://vietnhatcorp.vn/',
      tooltip: 'Cổng thông tin Việt Nhật Corp (vietnhatcorp.vn)',
      statusPageLink: 'https://vietnhatcorp.vn/',
      expectedCodes: [200],
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    },
  ],

  notification: {
    timeZone: 'Asia/Ho_Chi_Minh',
    gracePeriod: 3,
  },
}

const maintenances: MaintenanceConfig[] = []

// Don't edit this line
export { maintenances, pageConfig, workerConfig }
