# cocos-build-zipper

中文 | English

## 简介 / Introduction

### CN

`cocos-build-zipper` 是一个适用于 Cocos Creator 2.4.x 的编辑器扩展，用于将构建后的 `build/<platform>` 目录压缩为 zip 文件。

插件会在编辑器菜单中添加压缩命令。压缩包会直接输出到项目的 `build/` 目录，例如 `build/web-mobile.zip`。重复压缩同一平台时，会覆盖旧 zip，保持输出目录简洁。

### EN

`cocos-build-zipper` is a Cocos Creator 2.4.x editor extension for packaging a generated `build/<platform>` directory into a zip archive.

The extension adds a simple editor menu command. Zip files are written directly into the project's `build/` directory, for example `build/web-mobile.zip`. Packaging the same platform again overwrites the old zip file, keeping the output directory clean.

## 功能 / Features

### CN

- 将 `build/` 下最新的构建目录压缩为 `.zip` 文件。
- zip 文件直接保存到 `build/`，例如 `build/web-mobile.zip`。
- 重复压缩同平台时覆盖旧 zip，不生成带时间戳的历史文件。
- 手动压缩完成后自动打开 `build/` 目录。
- 支持构建完成后自动压缩开关。
- 菜单支持中英文 i18n，跟随 Cocos Creator 面板语言。
- 不依赖第三方 npm 包。

### EN

- Package the latest build directory under `build/` into a `.zip` file.
- Save zip files directly to `build/`, for example `build/web-mobile.zip`.
- Overwrite old zip files for the same platform instead of keeping timestamped history.
- Automatically open the `build/` folder after manual packaging.
- Provide an optional auto-package toggle after Cocos Creator finishes building.
- Support Chinese and English menu i18n following the Cocos Creator editor language.
- No third-party npm dependencies.

## 兼容性 / Compatibility

### CN

- Cocos Creator 2.4.x
- 已按 Cocos Creator 2.4.11 兼容目标维护。

### EN

- Cocos Creator 2.4.x
- Maintained for compatibility with Cocos Creator 2.4.11.

## 安装 / Installation

### CN

将本仓库文件夹复制到 Cocos Creator 项目的扩展目录：

```text
<your-cocos-project>/packages/cocos-build-zipper
```

也可以安装为全局 Creator 扩展：

```text
~/.CocosCreator/packages/cocos-build-zipper
```

重启 Cocos Creator，或在编辑器中刷新扩展。

### EN

Copy this repository folder into your Cocos Creator project's extension directory:

```text
<your-cocos-project>/packages/cocos-build-zipper
```

Or install it as a global Creator extension:

```text
~/.CocosCreator/packages/cocos-build-zipper
```

Restart Cocos Creator, or refresh extensions from the editor.

## 使用 / Usage

### CN

打开菜单：

```text
扩展 > 构建包压缩
```

可用命令：

- `压缩最新构建包`: 压缩最新构建目录，并打开 `build/` 目录。
- `开启或关闭构建后自动压缩`: 开启或关闭构建完成后的自动压缩。

菜单文案通过扩展的 `i18n` 文件跟随 Cocos Creator 编辑器语言。

示例输出：

```text
build/web-mobile.zip
```

重复压缩同一平台时，旧 zip 文件会被覆盖。

### EN

Open the menu:

```text
Packages > Build Zipper
```

Available commands:

- `Package Latest Build`: Compress the latest build directory and open the `build/` folder.
- `Toggle Auto Zip After Build`: Toggle automatic zip packaging after build.

The menu text follows the Cocos Creator editor language through the extension `i18n` files.

Example output:

```text
build/web-mobile.zip
```

When packaging the same platform again, the previous zip file is overwritten.

## 配置 / Configuration

### CN

扩展会将本地设置保存到：

```text
local/cocos-build-zipper.json
```

示例：

```json
{
  "autoZipAfterBuild": true
}
```

### EN

The extension stores local settings at:

```text
local/cocos-build-zipper.json
```

Example:

```json
{
  "autoZipAfterBuild": true
}
```
