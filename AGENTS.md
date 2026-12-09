# StashNetworks 维护说明

## 项目入口

在 Stash 的「覆写」中安装 `test.stoverride`，然后在「第三方服务」查看卡片。这个 YAML 文件定义了卡片、图标和脚本下载地址。`tiles[].name` 对应 `script-providers` 中的同名键。

- `script/` 下的四个独立脚本分别用于 Disney+、Gemini、Netflix 和 YouTube。Stash 按 URL 单独下载每个文件，并提供 `$httpClient.get(url, callback)` 和 `$done(result)`。新增处理分支时，验证每次执行只提交一次卡片结果。
- 三个 IPPure 卡片和两个 ChatGPT 卡片的脚本来自外部仓库 `StashNetworks/misc`。修改本仓库的四个脚本只会影响各自的卡片。
- `img/` 下的图片可以通过公开 URL 单独访问。移动或删除资源前，核对覆写中的完整下载路径、大小写、提交历史和仓外使用情况。

## 本地验证

项目没有包安装或构建步骤。在仓库根目录通过 PowerShell 检查全部脚本的语法。

```powershell
Get-ChildItem script -Filter *.js | ForEach-Object {
    node --check $_.FullName
    if ($LASTEXITCODE) { throw "语法检查失败 $($_.Name)" }
}
```

运行 `node --test` 执行 `test/tiles.test.js`。已验证的本地环境为 Node.js v24.13.1。测试通过 Node 的内置模块模拟 HTTP 回调，并核对请求地址、卡片文案、颜色和完成次数。

## Stash 验证

覆写中的本仓库脚本 URL 指向 jsDelivr 的 `@main`。验证未发布的修改时，将本地脚本粘贴到 Stash 脚本编辑器调试；需要验证完整安装流程时，在临时覆写中把对应 provider 指向设备可访问的待测脚本。安装后，在已知支持和受限的出口上分别刷新卡片，核对显示与实际服务访问结果。

页面文案、地区和 Netflix 剧集页面都会影响判断。调整识别规则时，记录能复现差异的 HTTP 状态、必要的页面片段和预期结果，并增补离线用例。
