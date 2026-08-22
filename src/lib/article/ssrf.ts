import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

const privateNets = new BlockList();
privateNets.addSubnet("0.0.0.0", 8, "ipv4");
privateNets.addSubnet("10.0.0.0", 8, "ipv4");
privateNets.addSubnet("127.0.0.0", 8, "ipv4");
privateNets.addSubnet("169.254.0.0", 16, "ipv4");
privateNets.addSubnet("172.16.0.0", 12, "ipv4");
privateNets.addSubnet("192.168.0.0", 16, "ipv4");
privateNets.addSubnet("::1", 128, "ipv6");
privateNets.addSubnet("fc00::", 7, "ipv6");
privateNets.addSubnet("fe80::", 10, "ipv6");
privateNets.addAddress("::ffff:127.0.0.1", "ipv6");

const BLOCKED_HOSTS = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata.google.com",
  "instance-data",
]);

function isBlockedIp(address: string) {
  if (address.startsWith("::ffff:")) {
    const v4 = address.slice(7);
    if (isIP(v4) === 4) return privateNets.check(v4, "ipv4");
  }
  const version = isIP(address);
  if (version === 4) return privateNets.check(address, "ipv4");
  if (version === 6) return privateNets.check(address, "ipv6");
  return true;
}

export async function assertPublicHttpUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("That does not look like a valid URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http and https URLs can be opened.");
  }
  if (url.username || url.password) {
    throw new Error("URLs with credentials are not allowed.");
  }
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new Error("Only standard web ports are allowed.");
  }

  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (BLOCKED_HOSTS.has(host) || host.endsWith(".localhost") || host.endsWith(".local")) {
    throw new Error("That host cannot be fetched.");
  }
  if (host === "0.0.0.0" || isIP(host) && isBlockedIp(host)) {
    throw new Error("That host cannot be fetched.");
  }

  const records = await lookup(host, { all: true });
  if (records.length === 0) {
    throw new Error("Could not resolve that host.");
  }
  for (const record of records) {
    if (isBlockedIp(record.address)) {
      throw new Error("That host cannot be fetched.");
    }
  }

  return url;
}
