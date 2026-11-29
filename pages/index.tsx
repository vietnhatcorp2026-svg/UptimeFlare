import { useEffect, useState } from 'react'
import Head from 'next/head'

import { Inter } from 'next/font/google'
import { MonitorTarget } from '@/types/config'
import { maintenances, pageConfig } from '@/uptime.config'
import OverallStatus from '@/components/OverallStatus'
import Header from '@/components/Header'
import MonitorList from '@/components/MonitorList'
import { Center, Text } from '@mantine/core'
import MonitorDetail from '@/components/MonitorDetail'
import Footer from '@/components/Footer'
import { useTranslation } from 'react-i18next'
import { CompactedMonitorStateWrapper, getFromStore } from '@/worker/src/store'

export const runtime = 'experimental-edge'
const inter = Inter({ subsets: ['latin'] })

interface SitemapNode {
  label: string
  path: string
}

const DEFAULT_SITEMAP: SitemapNode[] = [
  { label: 'Trang chủ DSG', path: 'dsg.com.vn/' },
  { label: 'Giải pháp An ninh mạng', path: '/giai-phap-an-ninh-mang' },
  { label: 'Hạ tầng & Cloud', path: '/ha-tang-cloud' },
  { label: 'Dịch vụ SOC 24/7', path: '/dich-vu-soc' },
  { label: 'Sản phẩm Bảo mật', path: '/san-pham' },
  { label: 'Tin tức & Cảnh báo', path: '/tin-tuc' },
  { label: 'Liên hệ Kỹ thuật', path: '/lien-he' },
]

export default function Home({
  compactedStateStr,
  monitors,
}: {
  compactedStateStr: string
  monitors: MonitorTarget[]
  tooltip?: string
  statusPageLink?: string
}) {
  const { t } = useTranslation('common')
  const [sitemapNodes, setSitemapNodes] = useState<SitemapNode[]>(DEFAULT_SITEMAP)

  useEffect(() => {
    fetch('/api/dsg-sitemap')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.nodes) && data.nodes.length > 0) {
          setSitemapNodes(data.nodes)
        }
      })
      .catch(() => {})
  }, [])

  let state = new CompactedMonitorStateWrapper(compactedStateStr).uncompact()

  // Specify monitorId in URL hash to view a specific monitor (can be used in iframe)
  const monitorId = typeof window !== 'undefined' ? window.location.hash.substring(1) : ''
  if (monitorId) {
    const monitor = monitors.find((monitor) => monitor.id === monitorId)
    if (!monitor || !state) {
      return <Text fw={700}>{t('Monitor not found', { id: monitorId })}</Text>
    }
    return (
      <div style={{ maxWidth: '810px' }}>
        <MonitorDetail monitor={monitor} state={state} />
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>{pageConfig.title}</title>
        <link rel="icon" href={pageConfig.favicon ?? '/favicon.png'} />
      </Head>

      <main className={inter.className}>
        <Header />

        {state.lastUpdate === 0 ? (
          <Center>
            <Text fw={700}>{t('Monitor State not defined')}</Text>
          </Center>
        ) : (
          <div>
            <OverallStatus state={state} monitors={monitors} maintenances={maintenances} />

            {/* Grid 2 cột cân đối chiều cao & đồng bộ thiết kế DSG */}
            <div className="dsg-dashboard-grid">
              <div style={{ minWidth: 0 }}>
                <MonitorList monitors={monitors} state={state} />
              </div>

              <div className="dsg-guardian-card">
                {/* Header đồng bộ với thẻ bên trái */}
                <div className="dsg-card-header">
                  <span style={{ fontWeight: 700, fontSize: '15px', color: '#1F2937', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🛡️ Thần Thú Hộ Vệ DSG
                  </span>
                  <span className="dsg-active-pill">● Sitemap Live</span>
                </div>

                {/* Sân khấu Tỳ Hưu: Phun lửa kèm các node Sitemap dsg.com.vn */}
                <div className="dsg-guardian-stage">
                  <div className="dsg-gold-aura" />

                  {/* Luồng lửa siêu nét từ Tỳ Hưu trước */}
                  <div className="dsg-fire-box dsg-fire-front">
                    {[...Array(26)].map((_, i) => (
                      <span
                        key={`front-${i}`}
                        className="dsg-flame"
                        style={
                          {
                            '--delay': `${(i % 13) * 0.12}s`,
                            '--size': `${10 + (i % 5) * 3}px`,
                            '--spread': `${(i % 7) * 4 - 12}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}

                    {/* Các nút Sitemap dsg.com.vn bắn ra theo luồng lửa */}
                    {sitemapNodes.map((node, idx) => (
                      <a
                        key={`node-${idx}`}
                        href={`https://dsg.com.vn${node.path.startsWith('/') ? node.path : ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dsg-sitemap-spark"
                        style={
                          {
                            '--node-delay': `${idx * 1.15}s`,
                            '--arc-y': `${(idx % 3) * 26 - 65}px`,
                          } as React.CSSProperties
                        }
                      >
                        <span className="dsg-spark-dot">🔥</span>
                        <span className="dsg-spark-title">{node.label}</span>
                        <span className="dsg-spark-path">{node.path}</span>
                      </a>
                    ))}
                  </div>

                  {/* Luồng lửa phụ từ Tỳ Hưu sau */}
                  <div className="dsg-fire-box dsg-fire-back">
                    {[...Array(18)].map((_, i) => (
                      <span
                        key={`back-${i}`}
                        className="dsg-flame"
                        style={
                          {
                            '--delay': `${(i % 9) * 0.15}s`,
                            '--size': `${8 + (i % 4) * 2.5}px`,
                            '--spread': `${(i % 5) * 3 - 6}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>

                  <div className="dsg-img-wrapper">
                    <img
                      src="/ty-huu.jpg"
                      alt="Thần Thú Tỳ Hưu DSG & Việt Nhật"
                      className="dsg-guardian-img"
                    />
                  </div>
                </div>

                {/* Thanh liệt kê nhanh Sitemap dsg.com.vn bên dưới */}
                <div className="dsg-sitemap-tree">
                  <div className="dsg-tree-root">🌐 dsg.com.vn (Sitemap Architecture)</div>
                  <div className="dsg-tree-branches">
                    {sitemapNodes.slice(0, 6).map((node, i) => (
                      <a
                        key={i}
                        href={`https://dsg.com.vn${node.path.startsWith('/') ? node.path : ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dsg-branch-chip"
                      >
                        ├─ {node.path}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <Footer />

        <style>{`
          .dsg-dashboard-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 24px;
            max-width: 1280px;
            margin: 0 auto;
            padding: 0 16px;
            align-items: stretch;
          }
          @media (min-width: 992px) {
            .dsg-dashboard-grid {
              grid-template-columns: 1.85fr 1fr;
            }
          }

          .dsg-guardian-card {
            background-color: #FFFFFF;
            border-radius: 10px;
            border: 1px solid rgba(0, 0, 0, 0.08);
            border-top: 4px solid #C92A2A;
            padding: 20px;
            margin-top: 16px;
            position: relative;
            overflow: visible;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }

          .dsg-card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 12px;
            border-bottom: 1px solid #F3F4F6;
          }

          .dsg-active-pill {
            font-size: 12px;
            font-weight: 700;
            color: #16A34A;
            background-color: #DCFCE7;
            padding: 3px 10px;
            border-radius: 99px;
          }

          .dsg-guardian-stage {
            position: relative;
            width: 100%;
            margin: 14px 0;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: visible;
          }

          .dsg-gold-aura {
            position: absolute;
            inset: -6px;
            border-radius: 14px;
            background: radial-gradient(circle, rgba(245, 158, 11, 0.22) 0%, rgba(201, 42, 42, 0.06) 70%, transparent 100%);
            filter: blur(8px);
            z-index: 0;
          }

          .dsg-img-wrapper {
            position: relative;
            width: 100%;
            border-radius: 12px;
            overflow: hidden;
            border: 1.5px solid rgba(217, 119, 6, 0.45);
            box-shadow: 0 8px 24px rgba(180, 83, 9, 0.16);
            z-index: 1;
          }

          .dsg-guardian-img {
            width: 100%;
            height: auto;
            display: block;
            filter: contrast(1.06) saturate(1.12);
          }

          /* Luồng lửa & Thẻ Sitemap bắn ra từ miệng Tỳ Hưu */
          .dsg-fire-box {
            position: absolute;
            z-index: 10;
            pointer-events: none;
          }
          .dsg-fire-front {
            top: 31%;
            left: 35%;
          }
          .dsg-fire-back {
            top: 24%;
            left: 10%;
          }
          .dsg-flame {
            position: absolute;
            width: var(--size);
            height: var(--size);
            border-radius: 50%;
            background: radial-gradient(
              circle,
              #FFFFFF 0%,
              #FEF08A 25%,
              #F97316 55%,
              #DC2626 80%,
              transparent 100%
            );
            opacity: 0;
            filter: blur(1px);
            animation: dsgElegantFire 1.4s infinite cubic-bezier(0.22, 1, 0.36, 1);
            animation-delay: var(--delay);
          }

          @keyframes dsgElegantFire {
            0% {
              opacity: 0;
              transform: translate(0, 0) scale(0.2);
            }
            12% {
              opacity: 0.95;
            }
            70% {
              opacity: 0.4;
            }
            100% {
              opacity: 0;
              transform: translate(-155px, calc(-38px + var(--spread))) scale(2.1);
            }
          }

          /* Thẻ Node Sitemap bay theo ngọn lửa */
          .dsg-sitemap-spark {
            position: absolute;
            left: 0;
            top: 0;
            pointer-events: auto;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            white-space: nowrap;
            padding: 5px 11px;
            border-radius: 99px;
            background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%);
            border: 1.5px solid #F59E0B;
            box-shadow: 0 4px 14px rgba(217, 119, 6, 0.35), 0 0 12px rgba(239, 68, 68, 0.25);
            opacity: 0;
            z-index: 20;
            animation: dsgSpewSitemap 5.6s infinite cubic-bezier(0.16, 1, 0.3, 1);
            animation-delay: var(--node-delay);
          }
          .dsg-sitemap-spark:hover {
            animation-play-state: paused;
            transform: scale(1.06);
            border-color: #C92A2A;
          }
          .dsg-spark-dot {
            font-size: 12px;
          }
          .dsg-spark-title {
            font-size: 11.5px;
            font-weight: 800;
            color: #991B1B;
          }
          .dsg-spark-path {
            font-size: 10.5px;
            font-family: monospace;
            color: #B45309;
            background: rgba(255, 255, 255, 0.75);
            padding: 1px 6px;
            border-radius: 6px;
          }

          @keyframes dsgSpewSitemap {
            0% {
              opacity: 0;
              transform: translate(0, 0) scale(0.25);
            }
            12% {
              opacity: 1;
              transform: translate(-85px, calc(var(--arc-y) * 0.45)) scale(0.95);
            }
            65% {
              opacity: 1;
              transform: translate(-220px, var(--arc-y)) scale(1);
            }
            100% {
              opacity: 0;
              transform: translate(-275px, calc(var(--arc-y) - 22px)) scale(0.88);
            }
          }

          /* Cây Sitemap thu gọn bên dưới ảnh */
          .dsg-sitemap-tree {
            background: #FAFAFA;
            border: 1px solid #F3F4F6;
            border-radius: 8px;
            padding: 10px 12px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          }
          .dsg-tree-root {
            font-size: 12px;
            font-weight: 800;
            color: #B81812;
            margin-bottom: 6px;
          }
          .dsg-tree-branches {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
          }
          .dsg-branch-chip {
            font-size: 11px;
            color: #374151;
            background: #FFFFFF;
            border: 1px solid #E5E7EB;
            padding: 2px 7px;
            border-radius: 5px;
            text-decoration: none;
            transition: all 0.15s ease;
          }
          .dsg-branch-chip:hover {
            border-color: #C92A2A;
            color: #C92A2A;
            background: #FEF2F2;
          }
        `}</style>
      </main>
    </>
  )
}

export async function getServerSideProps() {
  const { workerConfig } = await import('@/uptime.config')
  // Read state as string from storage, to avoid hitting server-side cpu time limit
  const compactedStateStr = await getFromStore(process.env as any, 'state')

  // Only present these values to client
  const monitors = workerConfig.monitors.map((monitor) => {
    return {
      id: monitor.id,
      name: monitor.name,
      // @ts-ignore
      tooltip: monitor?.tooltip,
      // @ts-ignore
      statusPageLink: monitor?.statusPageLink,
      // @ts-ignore
      hideLatencyChart: monitor?.hideLatencyChart,
    }
  })

  return { props: { compactedStateStr, monitors } }
}
