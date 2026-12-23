import { networkInterfaces } from 'node:os'
import type { NextConfig } from 'next'

// Next dev needs its HMR connection before client effects can run over the LAN.
const allowedDevOrigins = Object.values(networkInterfaces()).flatMap(addresses =>
  (addresses ?? [])
    .filter(({ family, internal, address }) =>
      family === 'IPv4' && !internal && /^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(address),
    )
    .map(({ address }) => address),
)

const config: NextConfig = { allowedDevOrigins, output: 'export', trailingSlash: true, images: { unoptimized: true } }

export default config
