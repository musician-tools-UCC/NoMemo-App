'use client'

import { useState } from 'react'
import { Bluetooth, BluetoothOff, Volume2 } from 'lucide-react'
import { SHOWS, showDurationSeconds, type ShowId } from '@/lib/songs'
import { cn } from '@/lib/utils'

interface AudioOverlayProps {
  onEnable: (showId: ShowId) => void
  bluetoothMode: boolean
  latencyMs: number
  onChangeBluetoothMode: (enabled: boolean) => void
  onChangeLatency: (ms: number) => void
}

function formatMinutes(seconds: number): string {
  return `~${Math.max(1, Math.round(seconds / 60))} min`
}

export function AudioOverlay({
  onEnable,
  bluetoothMode,
  latencyMs,
  onChangeBluetoothMode,
  onChangeLatency,
}: AudioOverlayProps) {
  const [step, setStep] = useState<'connection' | 'show'>('connection')

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-slate-950/95 px-6 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          Stage Teleprompter
        </h1>
        <p className="max-w-md text-balance text-slate-400">
          Metronome &amp; lyric prompter for live performance.
        </p>
      </div>

      {step === 'connection' && (
        <>
          {/* Paso 1: cómo se conecta el audio */}
          <div className="flex w-full max-w-sm flex-col gap-3">
            <span className="text-center text-xs font-bold uppercase tracking-widest text-slate-500">
              ¿Cómo vas a conectar el audio?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onChangeBluetoothMode(false)}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1.5 rounded-2xl border px-4 py-3 transition-colors',
                  !bluetoothMode
                    ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300'
                    : 'border-slate-800 bg-slate-900/40 text-slate-400',
                )}
              >
                <BluetoothOff className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm font-bold">Sin Bluetooth</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeBluetoothMode(true)}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1.5 rounded-2xl border px-4 py-3 transition-colors',
                  bluetoothMode
                    ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300'
                    : 'border-slate-800 bg-slate-900/40 text-slate-400',
                )}
              >
                <Bluetooth className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm font-bold">Con Bluetooth</span>
              </button>
            </div>

            {bluetoothMode && (
              <div className="flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-300">
                    Delay de tu Bluetooth
                  </span>
                  <span className="font-mono text-sm text-emerald-300">{latencyMs} ms</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={400}
                  step={10}
                  value={latencyMs}
                  onChange={(e) => onChangeLatency(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-emerald-400"
                />
                <p className="text-xs text-slate-500">
                  Si la letra te queda adelantada al clic que escuchás, subí este valor.
                  Podés ajustarlo también durante el show.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setStep('show')}
            className="rounded-2xl bg-emerald-400 px-10 py-5 text-xl font-bold text-slate-950 shadow-2xl shadow-emerald-400/20 transition-transform active:scale-95 sm:text-2xl"
          >
            Continuar
          </button>
        </>
      )}

      {step === 'show' && (
        <>
          {/* Paso 2: qué show es. Al elegir, se activa el audio y se entra a la app. */}
          <div className="flex w-full max-w-sm flex-col gap-3">
            <span className="text-center text-xs font-bold uppercase tracking-widest text-slate-500">
              ¿Qué show es?
            </span>
            {SHOWS.map((show) => (
              <button
                key={show.id}
                type="button"
                onClick={() => onEnable(show.id)}
                className={cn(
                  'flex flex-col gap-1 rounded-2xl px-6 py-5 text-left text-slate-950 shadow-2xl transition-transform active:scale-95',
                  show.id === 'ucc'
                    ? 'bg-emerald-400 shadow-emerald-400/20'
                    : 'bg-yellow-300 shadow-yellow-300/20',
                )}
              >
                <span className="flex items-center gap-2 text-xl font-black sm:text-2xl">
                  <Volume2 className="h-6 w-6" aria-hidden="true" />
                  {show.name}
                </span>
                <span className="text-sm font-semibold text-slate-900/70">
                  {show.description}
                </span>
                <span className="font-mono text-xs text-slate-900/70">
                  {show.songs.length} canciones · {formatMinutes(showDurationSeconds(show))}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setStep('connection')}
            className="text-sm font-semibold text-slate-400 transition-colors hover:text-slate-200"
          >
            ← Volver
          </button>

          <p className="text-sm text-slate-500">
            Al elegir se activa el audio (necesario en iOS / mobile)
          </p>
        </>
      )}
    </div>
  )
}