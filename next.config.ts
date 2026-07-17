import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload({
  // Three.js requires transpiling
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.public.blob.vercel-storage.com',
      },
    ],
  },
})
