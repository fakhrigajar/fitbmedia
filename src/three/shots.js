import { GAP } from './sets/shelf'
import { BAG_X } from './sets/bag'
import { ZERO, DOOR } from './sets/zero'
import { STUDIO_Y } from './sets/studio'
import { STEPS_Y } from './sets/steps'
import { TODAY_Y } from './sets/today'

/* KAMERA PLANI. Hər sətir: [bölmə, q, geniş ekran, dik ekran]
   at: baxdığı nöqtə | w,h: kadra sığmalı ölçü | ox,oy: obyektin ekranda sürüşməsi (-1..1)
   yaw/pitch/roll: dönmə | cover: doldur | cut: montaj kəsiyi */
const j = (i) => i * GAP

export const SHOTS = [
  ['hook', 0, { at: [0, 1.75, 0], h: 5.1, w: 4, ox: 0.54, yaw: -0.2, pitch: 0.05 }, { at: [0, 1.75, 0], h: 10.6, w: 3.2, oy: 0.52, yaw: -0.12, pitch: 0.05 }],
  ['hook', 1, { at: [0, 1.9, 0], h: 4.4, w: 3, ox: 0.46, yaw: -0.42, pitch: 0.09 }, { at: [0, 1.8, 0], h: 9.9, w: 3, oy: 0.51, yaw: -0.3, pitch: 0.08 }],

  ['jars', 0.04, { at: [j(1), 1.7, 0], h: 6.9, w: 4, oy: 0.3, yaw: 0.2, pitch: 0.03 }, { at: [j(1), 1.7, 0], h: 7.4, w: 3, oy: 0.26, yaw: 0.16 }],
  ['jars', 0.2, { at: [j(1), 1.8, 0], h: 6.3, w: 4, oy: 0.3, yaw: 0.04, pitch: 0.03 }, { at: [j(1), 1.8, 0], h: 6.8, w: 3, oy: 0.26, yaw: 0 }],
  ['jars', 0.29, { at: [j(2), 1.5, 0], h: 6.2, w: 4, oy: 0.28, yaw: -0.24, pitch: 0.16 }, { at: [j(2), 1.5, 0], h: 6.6, w: 3, oy: 0.26, yaw: -0.2, pitch: 0.12 }],
  ['jars', 0.46, { at: [j(2), 1.4, 0], h: 5.7, w: 4, oy: 0.28, yaw: -0.1, pitch: 0.1 }, { at: [j(2), 1.4, 0], h: 6.2, w: 3, oy: 0.26, yaw: -0.08, pitch: 0.08 }],
  ['jars', 0.55, { at: [j(3), 1.9, 0], h: 7, w: 4, oy: 0.28, yaw: 0.26, pitch: -0.06, roll: 0.05 }, { at: [j(3), 1.9, 0], h: 7.4, w: 3, oy: 0.26, yaw: 0.2, roll: 0.05 }],
  ['jars', 0.72, { at: [j(3), 1.9, 0], h: 6.4, w: 4, oy: 0.3, yaw: 0.1, pitch: -0.04, roll: 0 }, { at: [j(3), 1.9, 0], h: 6.8, w: 3, oy: 0.26, yaw: 0.08 }],
  ['jars', 0.81, { at: [j(4), 1.7, 0], h: 6.3, w: 4, oy: 0.3, yaw: -0.16, pitch: 0.04 }, { at: [j(4), 1.7, 0], h: 6.8, w: 3, oy: 0.26, yaw: -0.14 }],
  // Möhür kadrı doldurur
  ['jars', 1, { at: [j(4), 1.25, 1.2], h: 2.7, w: 2.6, oy: 0.5, yaw: 0, pitch: 0 }, { at: [j(4), 1.2, 1.2], h: 3.4, w: 2.2, oy: 0.26, yaw: 0 }],

  ['bag', 0, { at: [BAG_X + 0.3, 2.3, 0], h: 6.8, w: 6, ox: 0.34, yaw: 0.16, pitch: 0.03 }, { at: [BAG_X + 0.35, 2.4, 0], h: 12.2, w: 4.4, oy: 0.55, yaw: 0.1 }],
  ['bag', 1, { at: [BAG_X + 0.3, 2.4, 0], h: 6.2, w: 6, ox: 0.34, yaw: -0.1, pitch: 0.03 }, { at: [BAG_X + 0.35, 2.4, 0], h: 11.8, w: 4.2, oy: 0.55, yaw: -0.08 }],

  ['zero', -0.12, { at: [ZERO.x, ZERO.y + 4.4, 0], h: 15, w: 12, oy: 0.34, pitch: 0.05 }, { at: [ZERO.x, ZERO.y + 4.4, 0], h: 16, w: 10.4, oy: 0.24, pitch: 0.05 }],
  ['zero', 0.34, { at: [ZERO.x, ZERO.y + 4.2, 0], h: 14.6, w: 12, oy: 0.33, pitch: 0.05 }, { at: [ZERO.x, ZERO.y + 4.2, 0], h: 15, w: 10, oy: 0.24, pitch: 0.05 }],
  ['zero', 0.62, { at: [ZERO.x, ZERO.y + 2.8, 0], h: 9, w: 8, oy: 0.36, pitch: 0.05 }, { at: [ZERO.x, ZERO.y + 2.8, 0], h: 11, w: 6.4, oy: 0.2, pitch: 0.05 }],
  ['zero', 0.8, { at: [ZERO.x, ZERO.y + DOOR.h * 0.5, 0], h: 5.6, w: 3, pitch: 0.01 }, { at: [ZERO.x, ZERO.y + DOOR.h * 0.5, 0], h: 7, w: 3, pitch: 0.01 }],
  ['zero', 0.96, { at: [ZERO.x, ZERO.y + DOOR.h * 0.5, -1.4], h: DOOR.h * 0.62, w: DOOR.w * 0.7, cover: 1 }, { at: [ZERO.x, ZERO.y + DOOR.h * 0.5, -1.4], h: DOOR.h * 0.62, w: DOOR.w * 0.7, cover: 1 }],

  // Sarı içində görünməz kəsik: sıfırın içi = 9:16 kadrın içi
  ['zero', 1, { at: [0, STUDIO_Y, 0], h: 4.2, w: 3.7, cover: 1, cut: 1 }, { at: [0, STUDIO_Y, 0], h: 6.6, w: 3.5, cover: 1, cut: 1 }],
  ['reveal', 1.12, { at: [0, STUDIO_Y, 0], h: 4.4, w: 4.0, cover: 1 }, { at: [0, STUDIO_Y, 0], h: 7, w: 3.7, cover: 1 }],
  ['studio', 0.02, { at: [0, STUDIO_Y - 0.3, 0], h: 11.0, w: 5, ox: 0.4, yaw: 0 }, { at: [0, STUDIO_Y, 0], h: 17.2, w: 5, oy: 0.36 }],

  ['studio', 0.13, { at: [0, STUDIO_Y - 0.3, 0.8], h: 10.8, w: 6, ox: 0.4, yaw: -0.5, pitch: 0.1 }, { at: [0, STUDIO_Y, 0.8], h: 17.2, w: 5.6, oy: 0.36, yaw: -0.42, pitch: 0.1 }],
  ['studio', 0.24, { at: [0, STUDIO_Y - 0.3, 1.4], h: 10.4, w: 6, ox: 0.4, yaw: -0.3, pitch: 0.05 }, { at: [0, STUDIO_Y, 1.4], h: 17.0, w: 5.6, oy: 0.36, yaw: -0.3, pitch: 0.0 }],
  ['studio', 0.38, { at: [0, STUDIO_Y - 0.6, 1.4], h: 10.6, w: 6, ox: 0.4, yaw: -0.62, pitch: 0.16 }, { at: [0, STUDIO_Y, 1.4], h: 17.2, w: 5.8, oy: 0.36, yaw: -0.5, pitch: 0.1 }],
  ['studio', 0.52, { at: [0, STUDIO_Y - 0.9, 1.6], h: 9.6, w: 6, ox: 0.4, yaw: -0.36, pitch: 0.04 }, { at: [0, STUDIO_Y - 0.4, 1.6], h: 16.4, w: 5.6, oy: 0.36, yaw: -0.34, pitch: 0.0 }],
  ['studio', 0.66, { at: [0, STUDIO_Y - 0.6, 1.8], h: 10.6, w: 6.4, ox: 0.4, yaw: 0.48, pitch: 0.06 }, { at: [0, STUDIO_Y, 1.8], h: 17.4, w: 6, oy: 0.36, yaw: 0.4, pitch: 0.1 }],
  ['studio', 0.8, { at: [0, STUDIO_Y - 0.5, 1.9], h: 11.0, w: 7, ox: 0.4, yaw: 0.66, pitch: 0.12 }, { at: [0, STUDIO_Y, 1.9], h: 17.6, w: 6.2, oy: 0.36, yaw: 0.52, pitch: 0.1 }],
  ['studio', 0.91, { at: [0, STUDIO_Y - 0.35, 0], h: 10.6, w: 5, ox: 0.4 }, { at: [0, STUDIO_Y - 0.35, 0], h: 16.6, w: 5, oy: 0.36 }],
  ['studio', 1.05, { at: [0, STUDIO_Y - 0.35, 0], h: 10.4, w: 5, ox: 0.4 }, { at: [0, STUDIO_Y - 0.35, 0], h: 16.6, w: 5, oy: 0.36 }],

  ['pricing', -0.3, { at: [0, STEPS_Y, 0], h: 10 }, { at: [0, STEPS_Y, 0], h: 10 }],
  ['pricing', 1.02, { at: [0, STEPS_Y, 0], h: 10 }, { at: [0, STEPS_Y, 0], h: 10 }],

  ['today', -0.15, { at: [-0.2, TODAY_Y + 3.1, 0], h: 9, w: 6.4, ox: 0.48, yaw: -0.12, pitch: 0.05 }, { at: [-0.1, TODAY_Y + 3.1, 0], h: 16, w: 6, oy: 0.47, pitch: 0.04 }],
  ['today', 1, { at: [-0.2, TODAY_Y + 3.2, 0], h: 8.6, w: 6.4, ox: 0.48, yaw: 0.06, pitch: 0.05 }, { at: [-0.1, TODAY_Y + 3.1, 0], h: 16, w: 6, oy: 0.47, pitch: 0.04 }],
  ['end', 0, { at: [0, TODAY_Y + 3.6, 0], h: 13.4, w: 8, ox: 0.54, oy: 0.36, yaw: 0, pitch: 0.03 }, { at: [0, TODAY_Y + 3.6, 0], h: 19, w: 7, oy: 0.46, pitch: 0.03 }],
]
