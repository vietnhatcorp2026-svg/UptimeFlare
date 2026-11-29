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

            <div className="dsg-dashboard-grid">
              <div style={{ minWidth: 0 }}>
                <MonitorList monitors={monitors} state={state} />
              </div>

              <div className="dsg-guardian-card">
                <div className="dsg-card-header">
                  <span style={{ fontWeight: 700, fontSize: '15px', color: '#1F2937', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🛡️ Thần Thú Hộ Vệ DSG
                  </span>
                  <span className="dsg-active-pill">
                    ● Deep Sitemap {totalUrls > 0 ? `(${totalUrls} nodes)` : ''}
                  </span>
                </div>

                {/* Sân khấu Tỳ Hưu: Phun lửa kèm các nhánh Deep Sitemap tầng L1 -> L2 -> L3 */}
                <div className="dsg-guardian-stage">
                  <div className="dsg-gold-aura" />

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

                    {sparks.map((node, idx) => (
                      <a
                        key={`spark-${idx}`}
                        href={`https://www.dsg.com.vn${node.path.startsWith('/') ? node.path : ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dsg-sitemap-spark"
                        style={
                          {
                            '--node-delay': `${idx * 1.25}s`,
                            '--arc-y': `${(idx % 3) * 32 - 75}px`,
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

                {/* Cây Deep Sitemap phân cấp 3 tầng có thể bấm mở từng nhánh */}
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
              grid-template-columns: 1.75fr 1.1fr;
            }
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

          .dsg-sitemap-spark {
            position: absolute;
            left: 0;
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
            box-shadow: 0 6px 18px rgba(217, 119, 6, 0.35), 0 0 12px rgba(239, 68, 68, 0.2);
            opacity: 0;
            z-index: 25;
            animation: dsgSpewDeepSitemap 6.5s infinite cubic-bezier(0.16, 1, 0.3, 1);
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

          @keyframes dsgSpewDeepSitemap {
            0% {
              opacity: 0;
              transform: translate(0, 0) scale(0.25);
            }
            10% {
              opacity: 1;
              transform: translate(-90px, calc(var(--arc-y) * 0.4)) scale(0.95);
            }
            70% {
              opacity: 1;
              transform: translate(-245px, var(--arc-y)) scale(1);
            }
            100% {
              opacity: 0;
              transform: translate(-300px, calc(var(--arc-y) - 20px)) scale(0.9);
            }
          }

          .dsg-deep-tree {
            background: #FAFAFA;
            border: 1px solid #E5E7EB;
            border-radius: 8px;
            padding: 10px 12px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            max-height: 210px;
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
