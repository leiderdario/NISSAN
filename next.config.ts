import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Car images come from the dealership website's image hosts.
    remotePatterns: [
      { protocol: "https", hostname: "vehicle-images.carscommerce.inc" },
      { protocol: "https", hostname: "di-enrollment-api.s3.amazonaws.com", pathname: "/nissan/**" },
    ],
  },
};

export default nextConfig;
