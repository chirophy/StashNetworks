function request(url) {
  return new Promise((resolve) => {
    $httpClient.get(url, (error, response, data) => {
      resolve({ error, response, data });
    });
  });
}

async function main() {
  const { error, response, data } = await request(
    "https://gemini.google.com"
  );

  const status = response && response.status;
  if (error || !Number.isInteger(status) || status < 200 || status >= 500) {
    $done({ content: "Network Error", backgroundColor: "" });
    return;
  }

  const page = typeof data === "string" ? data.trim() : "";

  // 当地区不支持时，Gemini 页面会包含特定的不支持说明
  if (page.includes("isn't supported") || page.includes("isn't available")) {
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
    backgroundColor: "#4285F4", // Google 蓝色
  });
}

main().catch(() => {
  $done({ content: "Network Error", backgroundColor: "" });
});
