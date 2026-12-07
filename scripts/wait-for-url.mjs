// Polls the given URLs until each one answers below 500 or the deadline expires.
// Used to wait for the Toolshop stack after `docker compose up --wait`.
const urls = process.argv.slice(2);
const timeoutMs = Number(process.env.WAIT_TIMEOUT_MS ?? 180_000);
const deadline = Date.now() + timeoutMs;

if (urls.length === 0) {
  console.error('usage: node scripts/wait-for-url.mjs <url> [url...]');
  process.exit(1);
}

async function isReachable(url) {
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(5_000),
    });
    return response.status < 500;
  } catch {
    return false;
  }
}

for (const url of urls) {
  let reachable = false;

  while (Date.now() < deadline) {
    if (await isReachable(url)) {
      console.log(`ready: ${url}`);
      reachable = true;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }

  if (!reachable) {
    console.error(`timed out waiting for ${url}`);
    process.exit(1);
  }
}
