# 单词像素岛 · iOS 原生壳工程（自用，不上架）

把现有 100% 离线的《单词像素岛》网页游戏（`Resources/www`，与 Android 版和电脑演示同一份最新代码）打包成 iOS 原生 App：

- `Sources/AppDelegate.swift`、`Sources/GameViewController.swift`：纯 UIKit + WKWebView 壳（无 CocoaPods / 无第三方依赖）
- 锁定横屏（LandscapeLeft / LandscapeRight）、隐藏状态栏、全屏沉浸、延迟 Home 指示条手势
- 本地加载 `Resources/www/index.html`（`loadFileURL`），禁止跳转任何外部链接；Web 内容进程崩溃自动重载
- `AVAudioSession` 设为 `.playback`：静音键打开时也能播放单词发音 / 音效 / BGM；允许内联媒体播放
- 禁用长按菜单、双指缩放、双击缩放
- 应用名「单词像素岛」，包名 `com.personal.englishquest`，版本 1.0，已内置全套图标与启动背景色

## 目录
```
Sources/                 Swift 源码
Resources/Info.plist     应用配置（横屏、全屏、显示名）
Resources/Assets.xcassets  AppIcon 全尺寸图标 + LaunchBackground 颜色
Resources/www/           离线游戏全部文件（HTML/CSS/JS/词库/发音 MP3+WAV）
project.yml              XcodeGen 工程描述
.github/workflows/ios-build.yml  GitHub Actions：macOS 云端编译未签名 IPA
```

## 方式一：GitHub Actions 云端编译未签名 IPA（Windows 上推荐）

1. 在 GitHub 新建一个空仓库（例如 `english-quest-ios`，public / private 都可以，不上架 App Store）。
2. 把本目录推送到仓库的 `main` 分支；推送后 Actions 会自动运行 **Build unsigned iOS IPA**（也可以在 Actions 页手动 Run workflow）。
3. 等待约 3–6 分钟，在该次运行页面底部的 **Artifacts** 下载 `EnglishQuest-unsigned-ipa`（内含 `EnglishQuest-unsigned.ipa` 与 sha256）。
   - 这是**未签名**的设备安装包，需要在你自己的电脑上用你的 Apple ID 自签后才能装到 iPhone。

### 用 Apple ID 自签安装到 iPhone（Windows 上操作）
安装包是未签名的，签名和安装都在**你本机**完成，Apple ID 只填在工具里，不用发给任何人：

1. Windows 安装 [iTunes](https://www.apple.com/itunes/download/win64) 或 Microsoft Store 的「Apple 设备」以提供苹果驱动；iPhone 用数据线连接电脑并点「信任」。
2. 安装 [Sideloadly](https://sideloadly.io/)（免费）或 AltStore。
3. 打开 Sideloadly：把 `EnglishQuest-unsigned.ipa` 拖进去，Apple ID 填你的 Apple ID（免费的普通 Apple ID 即可），点 Start。
   - 首次需要在 iPhone「设置 → 通用 → VPN与设备管理」里信任你的开发者证书；
   - 免费 Apple ID 签名有效期 7 天，过期后重新用 Sideloadly 安装一次（或在 AltStore 里刷新）。
4. 之后桌面出现「单词像素岛」图标，横屏打开即可，全程离线。

> 如果你有付费的 Apple Developer 账号（$99/年），同样用 Sideloadly 选择该 Apple ID 签名即可，证书有效 1 年。

## 方式二：有 Mac 时直接编译
```bash
brew install xcodegen
cd english-quest-ios
xcodegen generate
open EnglishQuest.xcodeproj
```
在 Xcode 中选择自己的 Team，连接 iPhone 后 Run 即可（免费 Apple ID 同样 7 天有效期）。命令行构建未签名包：
```bash
xcodegen generate
xcodebuild -project EnglishQuest.xcodeproj -scheme EnglishQuest -configuration Release \
  -sdk iphoneos -derivedDataPath build CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" build
mkdir -p build/ipa/Payload && cp -R build/Build/Products/Release-iphoneos/EnglishQuest.app build/ipa/Payload/
cd build/ipa && zip -qry EnglishQuest-unsigned.ipa Payload
```

## 本次云端构建结果（已验证）
- GitHub Actions 运行 #4（`runs-on: macos-15`，XcodeGen 1.x + Xcode macOS 云端）**构建成功**，产出未签名 IPA：
  - `dist/单词像素岛-iOS-1.0-unsigned.ipa`（72.4 MB，arm64 Mach-O，含 `www/` 全套离线游戏资源与发音音频）
  - SHA-256：`7d8cf37e3280153ec6934a73b7fc3829ba83cfee3086a0107fdaca990cdda5de`
- 说明：仓库首次构建时 `macos-latest` / `macos-15-intel` 排队 15 分钟未分配到 runner；改用 `macos-15`（arm64 标准 macOS runner）后数分钟内成功。工作流已固定使用 `macos-15`。
