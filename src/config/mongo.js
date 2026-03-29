const DEFAULT_LOCAL_URI = "mongodb://localhost:27017/resvaspot";
const DEFAULT_DB_NAME = "resvaspot";

const hasDatabaseName = (uri) => {
  try {
    const withoutScheme = uri.replace(/^mongodb(?:\+srv)?:\/\//i, "");
    const slashIndex = withoutScheme.indexOf("/");

    if (slashIndex === -1) {
      return false;
    }

    const afterHost = withoutScheme.slice(slashIndex + 1);
    return Boolean(afterHost && !afterHost.startsWith("?"));
  } catch {
    return false;
  }
};

const getMongoDbName = () => process.env.MONGO_DB_NAME?.trim() || DEFAULT_DB_NAME;

const appendDatabaseName = (uri, dbName = getMongoDbName()) => {
  if (!uri || !dbName || hasDatabaseName(uri)) {
    return uri;
  }

  const [baseUri, ...queryParts] = uri.split("?");
  const normalizedBaseUri = baseUri.replace(/\/$/, "");
  const queryString = queryParts.join("?");

  return `${normalizedBaseUri}/${encodeURIComponent(dbName)}${queryString ? `?${queryString}` : ""}`;
};

const getMongoUri = ({ allowLocalFallback = false } = {}) => {
  const configuredUri = process.env.MONGO_URI?.trim();

  if (configuredUri) {
    return appendDatabaseName(configuredUri);
  }

  return allowLocalFallback ? DEFAULT_LOCAL_URI : "";
};

const getMongoOptions = () => ({
  serverSelectionTimeoutMS: 5000,
});

const maskMongoUri = (uri) => {
  if (!uri) {
    return "(not set)";
  }

  return uri.replace(/(mongodb(?:\+srv)?:\/\/)([^:\/]+):([^@]+)@/i, "$1$2:***@");
};

const hasAtlasPlaceholderCredentials = (uri) =>
  /^mongodb\+srv:\/\//i.test(uri) && /[<>]/.test(uri);

const formatMongoConnectionError = (error, uri) => {
  const hints = [];
  const atlasUri = /^mongodb\+srv:\/\//i.test(uri);
  const message = error?.message || "Unknown MongoDB connection error";

  if (!uri) {
    hints.push("`MONGO_URI` is not set. Add it to `backend/.env` or use a local MongoDB URI.");
  }

  if (hasAtlasPlaceholderCredentials(uri)) {
    hints.push("Your Atlas URI still contains `<` or `>` placeholder characters. Replace them with your real username/password values.");
  }

  if (atlasUri && !hasDatabaseName(uri)) {
    hints.push("Add the database name to the URI path, for example `/resvaspot`, so the app targets the intended database.");
  }

  if (
    atlasUri &&
    (message.includes("Could not connect to any servers") ||
      error?.reason?.type === "ReplicaSetNoPrimary")
  ) {
    hints.push("If you are using MongoDB Atlas, add your current IP address to Atlas Network Access, or temporarily allow `0.0.0.0/0` for development.");
    hints.push("Also confirm the Atlas cluster is running and that your network, VPN, or firewall is not blocking outbound MongoDB access.");
  }

  if (message.includes("bad auth") || message.includes("Authentication failed")) {
    hints.push("Double-check the Atlas database username/password and URL-encode special password characters.");
  }

  if (!hints.length) {
    return `MongoDB connection failed: ${message}`;
  }

  return [
    `MongoDB connection failed: ${message}`,
    "",
    "Helpful checks:",
    ...hints.map((hint) => `- ${hint}`),
    "",
    `Configured URI: ${maskMongoUri(uri)}`,
  ].join("\n");
};

module.exports = {
  appendDatabaseName,
  DEFAULT_DB_NAME,
  DEFAULT_LOCAL_URI,
  formatMongoConnectionError,
  getMongoDbName,
  getMongoOptions,
  getMongoUri,
  maskMongoUri,
};
