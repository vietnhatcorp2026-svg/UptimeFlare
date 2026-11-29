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

            {/* Khung Grid 2 cột: Cột trái là MonitorList, Cột phải là Cặp Tỳ Hưu Phun Lửa */}
            <div className="dsg-dashboard-grid">
              <div style={{ minWidth: 0 }}>
                <MonitorList monitors={monitors} state={state} />
              </div>

              <div className="dsg-guardian-card">
                <div className="dsg-guardian-badge">🛡️ DSG &amp; VIỆT NHẬT GUARDIANS</div>

                <div className="dsg-guardian-stage">
                  {/* Luồng lửa phun từ miệng Tỳ Hưu trước */}
                  <div className="dsg-fire-box dsg-fire-front">
                    {[...Array(28)].map((_, i) => (
                      <span
                        key={`front-${i}`}
                        className="dsg-flame"
                        style={
                          {
                            '--delay': `${(i % 14) * 0.14}s`,
                            '--size': `${14 + (i % 5) * 4}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>

                  {/* Luồng lửa phun từ miệng Tỳ Hưu sau */}
                  <div className="dsg-fire-box dsg-fire-back">
                    {[...Array(20)].map((_, i) => (
                      <span
                        key={`back-${i}`}
                        className="dsg-flame"
                        style={
                          {
                            '--delay': `${(i % 10) * 0.18}s`,
                            '--size': `${10 + (i % 4) * 3}px`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>

                  {/* Hình ảnh cặp Tỳ Hưu trong thư mục public/ty-huu.jpg */}
                  <img
                    src="/ty-huu.jpg"
                    alt="Thần Thú Tỳ Hưu DSG & Việt Nhật"
                    className="dsg-guardian-img"
                  />
                </div>

                <div style={{ textAlign: 'center', marginTop: '14px', zIndex: 2 }}>
                  <div style={{ color: '#F0A020', fontSize: '15px', fontWeight: 800, letterSpacing: '0.5px' }}>
                    THẦN THÚ HỘ VỆ AN NINH MẠNG
                  </div>
                  <div style={{ color: '#9CA3AF', fontSize: '12px', marginTop: '4px' }}>
                    Phun lửa xua tan sự cố &amp; Bảo vệ dịch vụ 24/7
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
            max-width: 1320px;
            margin: 0 auto;
            padding: 0 16px;
            align-items: start;
          }
          @media (min-width: 992px) {
            .dsg-dashboard-grid {
              grid-template-columns: 1.85fr 1fr;
            }
          }
          .dsg-guardian-card {
            background: linear-gradient(180deg, #18191F 0%, #0D0E12 100%);
            border-radius: 16px;
            border: 2px solid #F0A020;
            padding: 20px;
            margin-top: 16px;
            position: relative;
            overflow: hidden;
            box-shadow: 0 12px 35px rgba(240, 160, 32, 0.22);
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .dsg-guardian-badge {
            padding: 4px 12px;
            border-radius: 99px;
            background-color: rgba(240, 160, 32, 0.15);
            border: 1px solid rgba(240, 160, 32, 0.45);
            color: #F0A020;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 1px;
            z-index: 2;
          }
          .dsg-guardian-stage {
            position: relative;
            width: 100%;
            margin-top: 14px;
            border-radius: 12px;
            overflow: hidden;
            display: flex;
            justify-content: center;
            align-items: center;
            box-shadow: inset 0 0 25px rgba(0, 0, 0, 0.8);
          }
          .dsg-guardian-img {
            width: 100%;
            height: auto;
            display: block;
            border-radius: 12px;
            filter: contrast(1.08) saturate(1.15);
            z-index: 1;
          }
          .dsg-fire-box {
            position: absolute;
            z-index: 3;
            pointer-events: none;
          }
          /* Vị trí miệng Tỳ Hưu phía trước (giữa bên trái ảnh) */
          .dsg-fire-front {
            top: 31%;
            left: 36%;
          }
          /* Vị trí miệng Tỳ Hưu phía sau (góc trên bên trái ảnh) */
          .dsg-fire-back {
            top: 25%;
            left: 11%;
          }
          .dsg-flame {
            position: absolute;
            width: var(--size);
            height: var(--size);
            border-radius: 50%;
            background: radial-gradient(circle, #FFFFFF 10%, #FFD000 35%, #FF6600 65%, #D91E18 85%, transparent 100%);
            opacity: 0;
            filter: blur(1.5px);
            mix-blend-mode: screen;
            animation: dsgSpewFire 1.6s infinite ease-out;
            animation-delay: var(--delay);
          }
          @keyframes dsgSpewFire {
            0% {
              opacity: 0;
              transform: translate(0, 0) scale(0.25);
            }
            15% {
              opacity: 1;
            }
            75% {
              opacity: 0.45;
            }
            100% {
              opacity: 0;
              transform: translate(-150px, -45px) scale(3);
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
