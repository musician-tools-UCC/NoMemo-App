import type { Section, Song } from './songs/types'

// Cada canción vive en su propio archivo dentro de lib/songs/.
// Para agregar una nueva: 1) creá lib/songs/nombre-cancion.ts siguiendo el
// mismo formato que las demás, 2) importala acá abajo, 3) sumala a la lista
// de cada show en el que se toca (UCC_SONGS / INVITADO_SONGS, más abajo).
import { song as kilometros100k } from './songs/100k-kilometros'
import { song as treintaAnos } from './songs/30-anos'
import { song as comoQueman } from './songs/como-queman'
import { song as quieroVerteDeNafta } from './songs/quiero-verte-de-nafta'
import { song as cuchilloGuantanamera } from './songs/cuchillo-guantanamera'
import { song as queSomos } from './songs/que-somos'
import { song as astros } from './songs/astros'
import { song as instanteSagrado } from './songs/instante-sagrado'
import { song as irresponsables } from './songs/irresponsables'
import { song as mujerEstrella } from './songs/mujer-estrella'

export type { Section, Song }

export type ShowId = 'ucc' | 'invitado'

export interface Show {
  id: ShowId
  name: string
  description: string
  songs: Song[]
}

// Show UCC: show propio, set completo, en el orden en que se toca en vivo.
const UCC_SONGS: Song[] = [
  irresponsables,
  treintaAnos,
  comoQueman,
  kilometros100k,
  quieroVerteDeNafta,
  queSomos,
  cuchilloGuantanamera,
  instanteSagrado,
  astros,
  mujerEstrella,
]

// Show Invitado: solo temas de Un Cuento Chino (set corto para cuando somos
// banda invitada). Para sumar o sacar canciones de este show, editá solo
// esta lista.
const INVITADO_SONGS: Song[] = [
  irresponsables,
  treintaAnos,
  comoQueman,
  kilometros100k,
  quieroVerteDeNafta,
  instanteSagrado,
  astros,
  mujerEstrella,
]

export const SHOWS: Show[] = [
  {
    id: 'ucc',
    name: 'Show UCC',
    description: 'Show propio · set completo',
    songs: UCC_SONGS,
  },
  {
    id: 'invitado',
    name: 'Show Invitado',
    description: 'Banda invitada · solo temas de UCC',
    songs: INVITADO_SONGS,
  },
]

/** Lista completa de canciones. */
export const SONGS: Song[] = UCC_SONGS

export function totalMeasures(song: Song): number {
  return song.sections.reduce((sum, s) => sum + s.measuresCount, 0)
}

/** Duración estimada de una canción en segundos (compases × tiempos ÷ BPM). */
export function songDurationSeconds(song: Song): number {
  let beats = 0
  for (const section of song.sections) {
    beats += section.measuresCount * (section.timeSignature ?? song.timeSignature)
  }
  return (beats * 60) / song.bpm
}

/** Duración estimada de un show en segundos (solo la música, sin charla). */
export function showDurationSeconds(show: Show): number {
  return show.songs.reduce((sum, song) => sum + songDurationSeconds(song), 0)
}