import React, { useState, useEffect } from 'react'

export default function SecurityShieldGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false)
  const [unlocking, setUnlocking] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (sessionStorage.getItem('dsg_shield_unlocked') === 'true') {
      setUnlocked(true)
    }
  }, [])

  const handleShieldClick = () => {
    if (unlocking) return
    setShowLogin(true)
    setErrorMsg('')
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading || unlocking) return

    setLoading(true)
    setErrorMsg('')

    try {
      const res = await fetch('/api/verify-shield', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = (await res.json()) as { ok?: boolean; message?: string }

      if (res.ok && data.ok) {
        setUnlocking(true)
        sessionStorage.setItem('dsg_shield_unlocked', 'true')
        setTimeout(() => {
          setUnlocked(true)
        }, 800)
      } else {
        setErrorMsg(data.message || '⚠️ Sai tên đăng nhập hoặc mật khẩu truy cập!')
      }
    } catch {
      setErrorMsg('⚠️ Không thể kết nối máy chủ xác thực!')
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return <>{children}</>

  return (
    <>
      {!unlocked && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: '#0D0E12',
            backgroundImage:
              'radial-gradient(circle at 50% 45%, rgba(184, 24, 18, 0.25) 0%, rgba(13, 14, 18, 0.98) 65%), linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 36px 36px, 36px 36px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            transition: 'opacity 0.7s ease, transform 0.7s ease',
            opacity: unlocking ? 0 : 1,
            transform: unlocking ? 'scale(1.06)' : 'scale(1)',
            userSelect: 'none',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          {/* Huy hiệu trạng thái phía trên */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              borderRadius: '999px',
              backgroundColor: 'rgba(184, 24, 18, 0.18)',
              border: '1px solid rgba(242, 140, 40, 0.45)',
              color: '#F28C28',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              marginBottom: '24px',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: unlocking ? '#22C55E' : '#F28C28',
                boxShadow: unlocking ? '0 0 10px #22C55E' : '0 0 10px #F28C28',
              }}
            />
            {unlocking
              ? 'ACCESS GRANTED — VERIFIED'
              : showLogin
                ? 'SECURITY AUTHENTICATION REQUIRED'
                : 'DSG CYBERSECURITY GATEWAY'}
          </div>

          {/* Tấm Khiên trung tâm */}
          <button
            type="button"
            onClick={handleShieldClick}
            aria-label="Mở khung đăng nhập hệ thống DSG"
            style={{
              position: 'relative',
              width: showLogin ? '110px' : '164px',
              height: showLogin ? '110px' : '164px',
              borderRadius: '50%',
              border: `2px solid ${unlocking ? '#22C55E' : 'rgba(217, 56, 41, 0.75)'}`,
              background: unlocking
                ? 'radial-gradient(circle, rgba(34, 197, 94, 0.25) 0%, rgba(24, 24, 24, 0.9) 70%)'
                : 'radial-gradient(circle, rgba(217, 56, 41, 0.28) 0%, rgba(24, 24, 24, 0.92) 70%)',
              boxShadow: unlocking
                ? '0 0 45px rgba(34, 197, 94, 0.55), inset 0 0 25px rgba(34, 197, 94, 0.3)'
                : '0 0 40px rgba(184, 24, 18, 0.55), inset 0 0 25px rgba(242, 140, 40, 0.25)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.35s ease',
              outline: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '8px',
                borderRadius: '50%',
                border: '1.5px dashed rgba(242, 140, 40, 0.5)',
                animation: 'dsgSpin 14s linear infinite',
              }}
            />

            <svg
              width={showLogin ? '52' : '76'}
              height={showLogin ? '52' : '76'}
              viewBox="0 0 24 24"
              fill="none"
              stroke={unlocking ? '#22C55E' : '#FFFFFF'}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                filter: unlocking
                  ? 'drop-shadow(0 0 12px rgba(34, 197, 94, 0.9))'
                  : 'drop-shadow(0 0 10px rgba(217, 56, 41, 0.85))',
                transition: 'all 0.3s ease',
              }}
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="rgba(184, 24, 18, 0.35)" />
              {unlocking ? (
                <path d="M9 12l2 2 4-4" stroke="#22C55E" strokeWidth="2.4" />
              ) : (
                <>
                  <rect x="9" y="11" width="6" height="5" rx="1" stroke="#F28C28" strokeWidth="1.8" />
                  <path d="M10 11V9a2 2 0 1 1 4 0v2" stroke="#F28C28" strokeWidth="1.8" />
                </>
              )}
            </svg>
          </button>

          {!showLogin ? (
            <>
              <h1
                style={{
                  marginTop: '28px',
                  marginBottom: '10px',
                  fontSize: '24px',
                  fontWeight: 800,
                  letterSpacing: '0.5px',
                  color: '#FFFFFF',
                }}
              >
                HỆ THỐNG GIÁM SÁT AN TOÀN &amp; TRẠNG THÁI DỊCH VỤ
              </h1>

              <p
                style={{
                  margin: '0 0 22px 0',
                  fontSize: '14px',
                  color: '#9CA3AF',
                  maxWidth: '480px',
                  lineHeight: 1.6,
                }}
              >
                Công Ty TNHH Giải Pháp Số Toàn Cầu (DSG) &amp; Việt Nhật Corp
              </p>

              <div
                onClick={handleShieldClick}
                style={{
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#F28C28',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  animation: 'dsgPulse 2s infinite',
                }}
              >
                [ BẤM VÀO TẤM KHIÊN ĐỂ XÁC THỰC TRUY CẬP ]
              </div>
            </>
          ) : (
            <form
              onSubmit={handleLoginSubmit}
              style={{
                marginTop: '22px',
                width: '100%',
                maxWidth: '360px',
                backgroundColor: 'rgba(24, 24, 27, 0.92)',
                border: '1px solid rgba(217, 56, 41, 0.5)',
                borderRadius: '14px',
                padding: '24px',
                boxShadow: '0 12px 35px rgba(0, 0, 0, 0.65)',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  marginBottom: '16px',
                  textAlign: 'center',
                  letterSpacing: '0.5px',
                }}
              >
                ĐĂNG NHẬP HỆ THỐNG GIÁM SÁT
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#D1D5DB',
                    marginBottom: '6px',
                  }}
                >
                  Tên đăng nhập (User)
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tài khoản..."
                  autoFocus
                  required
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #3F3F46',
                    backgroundColor: '#09090B',
                    color: '#FFFFFF',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#D1D5DB',
                    marginBottom: '6px',
                  }}
                >
                  Mật khẩu (Password)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #3F3F46',
                    backgroundColor: '#09090B',
                    color: '#FFFFFF',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              {errorMsg && (
                <div
                  style={{
                    marginBottom: '14px',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(220, 38, 38, 0.18)',
                    border: '1px solid rgba(220, 38, 38, 0.5)',
                    color: '#FCA5A5',
                    fontSize: '12px',
                    textAlign: 'center',
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || unlocking}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '8px',
                  border: 'none',
                  background: unlocking
                    ? '#22C55E'
                    : 'linear-gradient(135deg, #D93829 0%, #B81812 100%)',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: loading || unlocking ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.5px',
                  opacity: loading ? 0.75 : 1,
                }}
              >
                {unlocking ? 'ĐANG MỞ KHÓA...' : loading ? 'ĐANG KIỂM TRA...' : 'XÁC NHẬN & TRUY CẬP'}
              </button>
            </form>
          )}

          <style>{`
            @keyframes dsgSpin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            @keyframes dsgPulse {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.45; }
            }
          `}</style>
        </div>
      )}
      {children}
    </>
  )
}
