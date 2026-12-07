'use client'

import { useCallback, useMemo, useState } from 'react'
import { Bluetooth } from 'lucide-react'
import { SHOWS, totalMeasures, type ShowId, type Song } from '@/lib/songs'
import { useMetronome } from '@/lib/use-metronome'
import { AudioOverlay } from './audio-overlay'
import { BeatIndicator } from './beat-indicator'
import { TransportControls } from './transport-controls'
import { ActiveSection } from './section-view'
import { Setlist } from './setlist'
import { SoundSelector } from './sound-selector'
import { SeekBar } from './seek-bar'
import { cn } from '@/lib/utils'

export function Teleprompter() {
  // Show elegido al abrir la app (define qué canciones aparecen en el setlist).
  const [showId, setShowId] = useState<ShowId>(SHOWS[0].id)
  const show = SHOWS.find((s) => s.id === showId) ?? SHOWS[0]
  const songs = show.songs

  const [song, setSong] = useState<Song>(SHOWS[0].songs[0])
  const m = useMetronome(song)

  // Se llama al elegir el show en la pantalla de inicio: deja lista la lista
  // de canciones y activa el audio (el toque del usuario es lo que lo habilita en iOS).
  const handleEnable = (id: ShowId) => {
    const chosen = SHOWS.find((s) => s.id === id) ?? SHOWS[0]
    setShowId(chosen.id)
    setSong(chosen.songs[0])
    void m.enableAudio()
  }

  const activeSection = song.sections[m.sectionIndex]
  const nextSection = song.sections[m.sectionIndex + 1] ?? null

  const songTotalMeasures = useMemo(() => totalMeasures(song), [song])

  const sectionMarkers = useMemo(() => {
    let cursor = 0
    return song.sections.map((s) => {
      const marker = { measure: cursor, label: s.name }
      cursor += s.measuresCount
      return marker
    })
  }, [song])

  const goToOffset = useCallback(
    (offset: number) => {
      const currentIndex = songs.findIndex((s) => s.id === song.id)
      const nextIndex = (currentIndex + offset + songs.length) % songs.length
      setSong(songs[nextIndex])
    },
    [song, songs],
  )

  const goPrev = useCallback(() => goToOffset(-1), [goToOffset])
  const goNext = useCallback(() => goToOffset(1), [goToOffset])

  return (
    <main className="min-h-dvh w-full overflow-x-hidden bg-slate-950 text-white">
      {!m.ready && (
        <AudioOverlay
          onEnable={handleEnable}
          bluetoothMode={m.bluetoothMode}
          latencyMs={m.latencyMs}
          onChangeBluetoothMode={m.setBluetoothMode}
          onChangeLatency={m.setLatencyMs}
        />
      )}

      <div
        className="mx-auto flex w-full max-w-4xl flex-col gap-4 overflow-x-hidden px-4 pb-6 sm:px-6 sm:pb-8"
        style={{
          paddingTop: 'max(1.5rem, calc(env(safe-area-inset-top) + 0.75rem))',
          paddingLeft: 'max(1rem, env(safe-area-inset-left))',
          paddingRight: 'max(1rem, env(safe-area-inset-right))',
        }}
      >
        {/* Setlist como menú desplegable + prev/next */}
        <Setlist
          songs={songs}
          activeSongId={song.id}
          onSelect={setSong}
          onPrev={goPrev}
          onNext={goNext}
        />

        {/* Letra activa + vista previa transparente de acordes y letra siguiente */}
        {activeSection && (
          <ActiveSection
            section={activeSection}
            nextSection={nextSection}
            measureInSection={m.measureInSection}
            isPlaying={m.isPlaying}
            beatsPerMeasure={m.beatsPerMeasure}
            activeBeat={m.beatInMeasure}
          />
        )}

        {/* Espaciador */}
        <div className="h-2" />
      </div>

      {/* Bloques fijos abajo */}
      <div
        className="sticky bottom-0 left-0 flex w-full flex-col gap-2 px-4 sm:px-6"
        style={{
          paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(1rem, env(safe-area-inset-left))',
          paddingRight: 'max(1rem, env(safe-area-inset-right))',
        }}
      >
        {/* Bloque 1: Play / Pause / Stop + volumen */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/95 p-4 backdrop-blur sm:p-5">
          <TransportControls
            isPlaying={m.isPlaying}
            volume={m.volume}
            muted={m.muted}
            onPlay={m.play}
            onPause={m.pause}
            onStop={m.stop}
            onRestart={m.restart}
            onVolumeChange={m.setVolume}
            onToggleMute={m.toggleMute}
          />
        </div>

        {/* Bloque 2: título + indicador de beat + sonido + ajustes + seek bar */}
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/95 p-4 backdrop-blur sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="truncate text-lg font-black tracking-tight sm:text-xl">
                {song.title}
              </h1>
              <p className="truncate text-xs text-slate-400">
                {song.artist} · {song.bpm} BPM · {m.beatsPerMeasure}/4
              </p>
            </div>
            <BeatIndicator
              beatsPerMeasure={m.beatsPerMeasure}
              activeBeat={m.beatInMeasure}
              isPlaying={m.isPlaying}
            />
          </div>

          <SoundSelector value={m.soundId} onChange={m.setSound} />

          {/* Calibración Bluetooth */}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <button
              type="button"
              onClick={() => m.setBluetoothMode(!m.bluetoothMode)}
              className={cn(
                'flex items-center justify-between gap-2 text-sm font-semibold transition-colors',
                m.bluetoothMode ? 'text-emerald-300' : 'text-slate-400',
              )}
            >
              <span className="flex items-center gap-2">
                <Bluetooth className="h-4 w-4" aria-hidden="true" />
                Modo Bluetooth
              </span>
              <span
                className={cn(
                  'flex h-6 w-11 items-center rounded-full px-0.5 transition-colors',
                  m.bluetoothMode ? 'justify-end bg-emerald-400' : 'justify-start bg-slate-700',
                )}
              >
                <span className="h-5 w-5 rounded-full bg-slate-950" />
              </span>
            </button>

            {m.bluetoothMode && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Delay</span>
                  <span className="font-mono text-emerald-300">{m.latencyMs} ms</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={400}
                  step={10}
                  value={m.latencyMs}
                  onChange={(e) => m.setLatencyMs(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-emerald-400"
                />
              </div>
            )}
          </div>

          {/* Ruido de fondo para estabilizar el volumen en el mixer */}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <button
              type="button"
              onClick={() => m.setNoiseEnabled(!m.noiseEnabled)}
              className={cn(
                'flex items-center justify-between gap-2 text-sm font-semibold transition-colors',
                m.noiseEnabled ? 'text-emerald-300' : 'text-slate-400',
              )}
            >
              <span>
                Ruido de fondo
                <span className="ml-2 font-mono text-xs font-normal text-slate-500">
                  {m.noiseDb} dB
                </span>
              </span>
              <span
                className={cn(
                  'flex h-6 w-11 items-center rounded-full px-0.5 transition-colors',
                  m.noiseEnabled ? 'justify-end bg-emerald-400' : 'justify-start bg-slate-700',
                )}
              >
                <span className="h-5 w-5 rounded-full bg-slate-950" />
              </span>
            </button>
          </div>

          <SeekBar
            totalMeasures={songTotalMeasures}
            currentMeasure={m.currentMeasure}
            markers={sectionMarkers}
            onSeek={m.seek}
          />
        </div>
      </div>
    </main>
  )
}