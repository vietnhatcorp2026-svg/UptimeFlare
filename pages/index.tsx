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

interface SparkNode {
  label: string
  breadcrumb: string
  path: string
  depth: number
}

interface DeepBranch {
  title: string
  path: string
  depth: number
  children: {
    title: string
    path: string
    subChildren?: { title: string; path: string }[]
  }[]
}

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
  const [sparks, setSparks] = useState<SparkNode[]>([
    { label: 'Trang chủ DSG', breadcrumb: 'www.dsg.com.vn/', path: '/', depth: 1 },
  ])
  const [tree, setTree] = useState<DeepBranch[]>([])
  const [totalUrls, setTotalUrls] = useState<number>(0)
  const [expandedBranch, setExpandedBranch] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/dsg-sitemap')
      .then((res) => res.json())
      .then((data: any) => {
        if (Array.isArray(data?.sparks) && data.sparks.length > 0) {
          setSparks(data.sparks)
        }
        if (Array.isArray(data?.tree)) {
          setTree(data.tree)
          if (data.tree.length > 0) setExpandedBranch(data.tree[0].path)
        }
        if (typeof data?.totalUrls === 'number') {
          setTotalUrls(data.totalUrls)
        }
      })
      .catch(() => {})
  }, [])

  let state = new CompactedMonitorStateWrapper(compactedStateStr).uncompact()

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

            {/* Bố cục dàn sát 2 biên màn hình, mở rộng khoảng trống ở giữa cho luồng phun */}
            <div className="dsg-wide-layout">
              {/* Cột trái: Sát biên trái */}
              <div className="dsg-left-col">
                <MonitorList monitors={monitors} state={state} />
              </div>

              {/* Khoảng trống hành lang ở giữa dành riêng cho luồng lửa & Deep Sitemap */}
              <div className="dsg-fire-corridor" aria-hidden="true" />

              {/* Cột phải: Sát biên phải */}
              <div className="dsg-guardian-card">
                <div className="dsg-card-header">
                  <span style={{ fontWeight: 700, fontSize: '15px', color: '#1F2937', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🛡️ Thần Thú Hộ Vệ DSG
                  </span>
                  <span className="dsg-active-pill">
                    ● Deep Sitemap {totalUrls > 0 ? `(${totalUrls} nodes)` : ''}
                  </span>
                </div>

                <div className="dsg-guardian-stage">
                  <div className="dsg-gold-aura" />

                  <div className="dsg-fire-box dsg-fire-front">
                    {[...Array(28)].map((_, i) => (
                      <span
                        key={`front-${i}`}
                        className="dsg-flame"
                        style={
                          {
                            '--delay': `${(i % 14) * 0.11}s`,
                            '--size': `${10 + (i % 5) * 3}px`,
                            '--spread': `${(i % 7) * 5 - 15}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}

                    {/* Các nhánh Deep Sitemap bay ra khoảng trống rộng ở giữa */}
                    {sparks.map((node, idx) => (
                      <a
                        key={`spark-${idx}`}
                        href={`https://www.dsg.com.vn${node.path.startsWith('/') ? node.path : ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dsg-sitemap-spark"
                        style={
                          {
                            '--node-delay': `${idx * 1.45}s`,
                            '--arc-y': `${(idx % 5) * 44 - 65}px`,
                          } as React.CSSProperties
                        }
                      >
                        <span className={`dsg-depth-badge dsg-depth-${node.depth}`}>L{node.depth}</span>
                        <div className="dsg-spark-content">
                          <span className="dsg-spark-breadcrumb">{node.breadcrumb}</span>
                          <span className="dsg-spark-path">{node.path}</span>
                        </div>
                      </a>
                    ))}
                  </div>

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

                {/* Cây Deep Sitemap phân cấp 3 tầng */}
                <div className="dsg-deep-tree">
                  <div className="dsg-tree-root">
                    <span>🌐 https://www.dsg.com.vn/</span>
                    <span style={{ fontSize: '10px', color: '#6B7280', fontWeight: 500 }}>Deep Hierarchy</span>
                  </div>

                  <div className="dsg-tree-list">
                    {tree.map((branch) => {
                      const isOpen = expandedBranch === branch.path
                      return (
                        <div key={branch.path} className="dsg-tree-branch">
                          <div
                            className="dsg-branch-l1"
                            onClick={() => setExpandedBranch(isOpen ? null : branch.path)}
                          >
                            <span style={{ color: '#C92A2A', fontWeight: 700 }}>
                              {branch.children.length > 0 ? (isOpen ? '▾' : '▸') : '├─'}
                            </span>
                            <a
                              href={`https://www.dsg.com.vn${branch.path}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="dsg-l1-link"
                            >
                              {branch.title}
                            </a>
                            <span className="dsg-l1-count">
                              {branch.children.length > 0 ? `${branch.children.length} nhánh` : branch.path}
                            </span>
                          </div>

                          {isOpen && branch.children.length > 0 && (
                            <div className="dsg-branch-children">
                              {branch.children.map((child) => (
                                <div key={child.path} className="dsg-branch-l2-group">
                                  <a
                                    href={`https://www.dsg.com.vn${child.path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="dsg-branch-l2"
                                  >
                                    │ ├─ <span style={{ fontWeight: 600 }}>{child.title}</span>{' '}
                                    <span style={{ color: '#9CA3AF' }}>({child.path})</span>
                                  </a>

                                  {child.subChildren && child.subChildren.length > 0 && (
                                    <div className="dsg-branch-l3-list">
                                      {child.subChildren.map((leaf) => (
                                        <a
                                          key={leaf.path}
                                          href={`https://www.dsg.com.vn${leaf.path}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="dsg-branch-l3"
                                        >
                                          │ │ └─ {leaf.title}
                                        </a>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <Footer />

        <style>{`
          /* Dàn sát biên trái & biên phải toàn màn hình */
          .dsg-wide-layout {
            display: flex;
            flex-direction: column;
            gap: 20px;
            width: 100%;
            max-width: 100%;
            margin: 0 auto;
            padding: 0 20px;
            box-sizing: border-box;
          }

          @media (min-width: 1100px) {
            .dsg-wide-layout {
              flex-direction: row;
              justify-content: space-between;
              align-items: stretch;
              gap: 0;
            }
            /* Khối trạng thái website sát biên trái */
            .dsg-left-col {
              flex: 0 0 44%;
              max-width: 680px;
              min-width: 0;
            }
            /* Khoảng trống hành lang ở giữa cho luồng phun bay rộng */
            .dsg-fire-corridor {
              flex: 1 1 auto;
              min-width: 240px;
            }
            /* Khung linh vật sát biên phải */
            .dsg-guardian-card {
              flex: 0 0 360px;
              width: 360px;
            }
          }

          @media (min-width: 1440px) {
            .dsg-left-col {
              flex: 0 0 46%;
              max-width: 760px;
            }
            .dsg-fire-corridor {
              min-width: 300px;
            }
            .dsg-guardian-card {
              flex: 0 0 400px;
              width: 400px;
            }
          }

          /* Bỏ giới hạn căn giữa mặc định của MonitorList để sát hẳn sang trái */
          .dsg-left-col > div {
            max-width: 100% !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
          }

          .dsg-guardian-card {
            background-color: #FFFFFF;
            border-radius: 10px;
            border: 1px solid rgba(0, 0, 0, 0.08);
            border-top: 4px solid #C92A2A;
            padding: 18px;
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
            padding-bottom: 10px;
            border-bottom: 1px solid #F3F4F6;
          }

          .dsg-active-pill {
            font-size: 11.5px;
            font-weight: 700;
            color: #16A34A;
            background-color: #DCFCE7;
            padding: 3px 10px;
            border-radius: 99px;
          }

          .dsg-guardian-stage {
            position: relative;
            width: 100%;
            margin: 12px 0;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: visible;
          }

          .dsg-gold-aura {
            position: absolute;
            inset: -5px;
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

          /* Luồng lửa & Thẻ Deep Sitemap bay trọn vẹn vào khoảng trống hành lang ở giữa */
          .dsg-fire-box {
            position: absolute;
            z-index: 10;
            pointer-events: none;
          }
          .dsg-fire-front {
            top: 31%;
            left: 34%;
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
            animation: dsgWideFire 1.6s infinite cubic-bezier(0.22, 1, 0.36, 1);
            animation-delay: var(--delay);
          }

          @keyframes dsgWideFire {
            0% {
              opacity: 0;
              transform: translate(0, 0) scale(0.2);
            }
            12% {
              opacity: 0.95;
            }
            75% {
              opacity: 0.45;
            }
            100% {
              opacity: 0;
              transform: translate(-240px, calc(-20px + var(--spread))) scale(2.4);
            }
          }

          .dsg-sitemap-spark {
            position: absolute;
            right: 100%;
            top: 0;
            pointer-events: auto;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            white-space: nowrap;
            padding: 6px 12px;
            border-radius: 10px;
            background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%);
            border: 1.5px solid #F59E0B;
            box-shadow: 0 6px 18px rgba(217, 119, 6, 0.28), 0 0 12px rgba(239, 68, 68, 0.16);
            opacity: 0;
            z-index: 25;
            animation: dsgSpewIntoCorridor 7.2s infinite cubic-bezier(0.16, 1, 0.3, 1);
            animation-delay: var(--node-delay);
          }
          .dsg-sitemap-spark:hover {
            animation-play-state: paused;
            transform: scale(1.05);
            border-color: #C92A2A;
            z-index: 40;
          }
          .dsg-depth-badge {
            font-size: 10px;
            font-weight: 900;
            padding: 2px 6px;
            border-radius: 5px;
            color: #FFFFFF;
          }
          .dsg-depth-1 { background-color: #B91C1C; }
          .dsg-depth-2 { background-color: #D97706; }
          .dsg-depth-3 { background-color: #059669; }

          .dsg-spark-content {
            display: flex;
            flex-direction: column;
            line-height: 1.25;
          }
          .dsg-spark-breadcrumb {
            font-size: 11px;
            font-weight: 800;
            color: #7C2D12;
          }
          .dsg-spark-path {
            font-size: 10px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            color: #B45309;
          }

          /* Thẻ bay thoát hẳn ra bên trái mép ảnh Tỳ Hưu, trải dọc theo chiều cao khoảng trống ở giữa */
          @keyframes dsgSpewIntoCorridor {
            0% {
              opacity: 0;
              transform: translate(-30px, 0) scale(0.25);
            }
            12% {
              opacity: 1;
              transform: translate(-135px, calc(var(--arc-y) * 0.5)) scale(0.95);
            }
            75% {
              opacity: 1;
              transform: translate(-215px, var(--arc-y)) scale(1);
            }
            100% {
              opacity: 0;
              transform: translate(-255px, calc(var(--arc-y) + 18px)) scale(0.9);
            }
          }

          .dsg-deep-tree {
            background: #FAFAFA;
            border: 1px solid #E5E7EB;
            border-radius: 8px;
            padding: 10px 12px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            max-height: 220px;
            overflow-y: auto;
          }
          .dsg-tree-root {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 11.5px;
            font-weight: 800;
            color: #B81812;
            padding-bottom: 6px;
            margin-bottom: 6px;
            border-bottom: 1px dashed #D1D5DB;
          }
          .dsg-tree-list {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .dsg-branch-l1 {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 11.5px;
            cursor: pointer;
            padding: 2px 4px;
            border-radius: 4px;
          }
          .dsg-branch-l1:hover {
            background-color: #FEF2F2;
          }
          .dsg-l1-link {
            font-weight: 700;
            color: #1F2937;
            text-decoration: none;
          }
          .dsg-l1-link:hover {
            color: #C92A2A;
            text-decoration: underline;
          }
          .dsg-l1-count {
            margin-left: auto;
            font-size: 10px;
            color: #6B7280;
            background: #FFFFFF;
            border: 1px solid #E5E7EB;
            padding: 0 5px;
            border-radius: 4px;
          }
          .dsg-branch-children {
            display: flex;
            flex-direction: column;
            gap: 3px;
            padding-left: 6px;
            margin-top: 2px;
          }
          .dsg-branch-l2 {
            display: block;
            font-size: 11px;
            color: #374151;
            text-decoration: none;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .dsg-branch-l2:hover {
            color: #C92A2A;
          }
          .dsg-branch-l3-list {
            display: flex;
            flex-direction: column;
            gap: 2px;
            padding-left: 4px;
          }
          .dsg-branch-l3 {
            display: block;
            font-size: 10.5px;
            color: #047857;
            text-decoration: none;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .dsg-branch-l3:hover {
            text-decoration: underline;
          }
        `}</style>
      </main>
    </>
  )
}

export async function getServerSideProps() {
  const { workerConfig } = await import('@/uptime.config')
  const compactedStateStr = await getFromStore(process.env as any, 'state')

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
