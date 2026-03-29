const getRuntimeEnvironment = () => {
  if (process.env.RENDER === "true" || process.env.RENDER_EXTERNAL_URL) {
    return "production";
  }

  if (process.env.NODE_ENV) {
    return process.env.NODE_ENV;
  }

  return "development";
};

const isProductionRuntime = () => getRuntimeEnvironment() === "production";

module.exports = {
  getRuntimeEnvironment,
  isProductionRuntime,
};
