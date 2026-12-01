import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@sablecab/db"],
  poweredByHeader: false,
};

export default config;
