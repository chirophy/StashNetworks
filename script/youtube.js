function request(url) {
  return new Promise((resolve) => {
    $httpClient.get(url, (error, response, data) => {
      resolve({ error, response, data });
    });
  });
}

async function main() {
  const { error, response, data } = await request(
    "https://www.youtube.com/premium"
  );

  const status = response && response.status;
  if (error || !Number.isInteger(status) || status < 200 || status >= 500) {
    $done({
      content: "Network Error",
      backgroundColor: "",
    });
    return;
  }

  const page = typeof data === "string" ? data.trim().toLowerCase() : "";

  // 检查返回内容中是否包含“在您所在的国家/地区不可用”的英文特征字符
  if (page.includes("premium is not available") || page.includes("is not currently available")) {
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
    backgroundColor: "#FF0000", // YouTube 红色
  });
}

main().catch(() => {
  $done({ content: "Network Error", backgroundColor: "" });
});
