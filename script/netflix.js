function request(url) {
  return new Promise((resolve) => {
    $httpClient.get(url, (error, response, data) => {
      resolve({ error, response, data });
    });
  });
}

async function main() {
  const { error, response, data } = await request(
    "https://www.netflix.com/title/81215153"
  );

  const status = response && response.status;
  if (error || !Number.isInteger(status) || status < 100 || status > 599) {
    $done({
      content: "Network Error",
      backgroundColor: "",
    });
    return;
  }

  if (status === 200) {
    if (typeof data !== "string" || !data.trim()) {
      $done({ content: "Network Error", backgroundColor: "" });
      return;
    }
    // 根据返回页面是否包含目标剧集 ID 推测解锁范围。
    if (data.includes("81215153")) {
      $done({
        content: "完全解锁",
        backgroundColor: "#E50914", // Netflix 红色
      });
    } else {
      $done({
        content: "仅限自制剧",
        backgroundColor: "#F5A623", // 橙色表示仅限自制剧
      });
    }
    return;
  }

  if (status === 403 || status === 404) {
    $done({
      content: "不支持的地区",
      backgroundColor: "#666666",
    });
    return;
  }

  $done({
    content: "Blocked",
    backgroundColor: "#000000",
  });
}

main().catch(() => {
  $done({ content: "Network Error", backgroundColor: "" });
});
