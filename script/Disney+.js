function request(url) {
  return new Promise((resolve) => {
    $httpClient.get(url, (error, response, data) => {
      resolve({ error, response, data });
    });
  });
}

async function main() {
  const { error, response, data } = await request(
    "https://www.disneyplus.com"
  );

  const status = response && response.status;
  if (error || !Number.isInteger(status) || status < 200 || status >= 500) {
    $done({ content: "Network Error", backgroundColor: "" });
    return;
  }

  const page = typeof data === "string" ? data.trim().toLowerCase() : "";

  if (status === 403 || page.includes("not available")) {
    $done({
      content: "不支持的地区",
      backgroundColor: "#666666",
    });
    return;
  }

  if (status >= 300 || !page) {
    $done({ content: "Network Error", backgroundColor: "" });
    return;
  }

  $done({
    content: "Available",
    backgroundColor: "#0063E5", // Disney+ 蓝色
  });
}

main().catch(() => {
  $done({ content: "Network Error", backgroundColor: "" });
});
