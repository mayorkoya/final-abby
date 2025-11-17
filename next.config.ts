// // import type { NextConfig } from "next";

// // const nextConfig: NextConfig = {
// //   /* config options here */
// // };

// // export default nextConfig;
// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//     remotePatterns: [
//       {
//         protocol: 'https',
//         hostname: 'dubrzimhmerkmelalwnn.supabase.co',
//         pathname: '/storage/v1/object/public/**',
         
//       },
//     ],
//   },
// };
// // 
// module.exports = nextConfig;
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // ✅ Supabase storage
      {
        protocol: "https",
        hostname: "dubrzimhmerkmelalwnn.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      // ✅ Google Maps static images
      {
        protocol: "https",
        hostname: "maps.googleapis.com",
        pathname: "/maps/api/staticmap**",
      },
    ],
  },
};

module.exports = nextConfig;

