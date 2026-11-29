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
  let state = new CompactedMonitorStateWrapper(compactedStateStr).uncompact()

  // Specify monitorId in URL hash to view a specific monitor (can be used in iframe)
  const monitorId = window.location.hash.substring(1)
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
                  <span className="dsg-active-pill">● Active Shield</span>
                </div>

                {/* Sân khấu Tỳ Hưu: Nền ấm sang trọng + Lửa phun vượt khung */}
                <div className="dsg-guardian-stage">
                  {/* Hào quang vàng ấm phía sau */}
                  <div className="dsg-gold-aura" />

                  {/* Luồng lửa siêu nét từ Tỳ Hưu trước */}
                  <div className="dsg-fire-box dsg-fire-front">
                    {[...Array(32)].map((_, i) => (
                      <span
                        key={`front-${i}`}
                        className="dsg-flame"
                        style={
                          {
                            '--delay': `${(i % 16) * 0.11}s`,
                            '--size': `${10 + (i % 5) * 3.5}px`,
                            '--spread': `${(i % 7) * 4 - 12}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>

                  {/* Luồng lửa từ Tỳ Hưu sau */}
                  <div className="dsg-fire-box dsg-fire-back">
                    {[...Array(22)].map((_, i) => (
                      <span
                        key={`back-${i}`}
                        className="dsg-flame"
                        style={
                          {
                            '--delay': `${(i % 11) * 0.14}s`,
                            '--size': `${8 + (i % 4) * 3}px`,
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

                {/* Thông điệp chân thẻ tinh tế */}
                <div className="dsg-card-footer">
                  <div style={{ color: '#B81812', fontSize: '14px', fontWeight: 800, letterSpacing: '0.3px' }}>
                    TỲ HƯU TRẤN TRẠCH — BẢO VỆ HỆ THỐNG 24/7
                  </div>
                  <div style={{ color: '#6B7280', fontSize: '12px', marginTop: '4px' }}>
                    Giám sát liên tục • Ngăn chặn rủi ro • Vận hành thông suốt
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

          /* Thẻ trắng đồng bộ hoàn toàn với thẻ MonitorList bên trái */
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
            margin: 16px 0;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: visible;
          }

          .dsg-gold-aura {
            position: absolute;
            inset: -6px;
            border-radius: 14px;
            background: radial-gradient(circle, rgba(245, 158, 11, 0.25) 0%, rgba(201, 42, 42, 0.08) 70%, transparent 100%);
            filter: blur(8px);
            z-index: 0;
          }

          .dsg-img-wrapper {
            position: relative;
            width: 100%;
            border-radius: 12px;
            overflow: hidden;
            border: 1.5px solid rgba(217, 119, 6, 0.45);
            box-shadow: 0 8px 24px rgba(180, 83, 9, 0.18);
            z-index: 1;
          }

          .dsg-guardian-img {
            width: 100%;
            height: auto;
            display: block;
            filter: contrast(1.06) saturate(1.12) brightness(1.02);
          }

          .dsg-card-footer {
            text-align: center;
            padding-top: 12px;
            border-top: 1px solid #F3F4F6;
          }

          /* Hệ thống phun lửa thanh mảnh, sắc nét, vươn tự do qua mép khung */
          .dsg-fire-box {
            position: absolute;
            z-index: 5;
            pointer-events: none;
          }
          .dsg-fire-front {
            top: 30%;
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
              opacity: 0.45;
            }
            100% {
              opacity: 0;
              transform: translate(-175px, calc(-42px + var(--spread))) scale(2.2);
            }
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
