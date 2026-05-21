'use strict';

var fs = require('fs');
var path = require('path');
var childProcess = require('child_process');
var zip = require('./zip');

var PACKAGE_NAME = 'cocos-build-zipper';
var DEFAULT_CONFIG = {
  autoZipAfterBuild: false
};

var buildFinishedHandler = null;

function projectPath() {
  return Editor.Project && Editor.Project.path ? Editor.Project.path : Editor.projectPath;
}

function configPath() {
  return path.join(projectPath(), 'local', PACKAGE_NAME + '.json');
}

function readConfig() {
  var file = configPath();
  if (!fs.existsSync(file)) {
    return Object.assign({}, DEFAULT_CONFIG);
  }

  try {
    return Object.assign({}, DEFAULT_CONFIG, JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch (error) {
    Editor.warn('[' + PACKAGE_NAME + '] Failed to read config, fallback to defaults: ' + error.message);
    return Object.assign({}, DEFAULT_CONFIG);
  }
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    ensureDir(path.dirname(dir));
    fs.mkdirSync(dir);
  }
}

function writeConfig(config) {
  var file = configPath();
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(config, null, 2));
}

function findLatestBuildDir() {
  var buildRoot = path.join(projectPath(), 'build');
  if (!fs.existsSync(buildRoot)) {
    throw new Error('Build root not found: ' + buildRoot);
  }

  var dirs = fs.readdirSync(buildRoot)
    .map(function (name) {
      var fullPath = path.join(buildRoot, name);
      if (!fs.statSync(fullPath).isDirectory()) {
        return null;
      }
      return {
        name: name,
        fullPath: fullPath,
        mtime: fs.statSync(fullPath).mtime.getTime()
      };
    })
    .filter(Boolean)
    .sort(function (a, b) {
      return b.mtime - a.mtime;
    });

  if (!dirs.length) {
    throw new Error('No build directory found under: ' + buildRoot);
  }

  return dirs[0];
}

function outputDir() {
  return path.join(projectPath(), 'build');
}

function packageBuild(buildDir) {
  var target = buildDir || findLatestBuildDir();
  var name = target.name || path.basename(target.fullPath || target);
  var fullPath = target.fullPath || target;
  var outDir = outputDir();
  var outputFile = path.join(outDir, name + '.zip');
  var result = zip.createZip(fullPath, outputFile);

  Editor.log('[' + PACKAGE_NAME + '] Zip created: ' + result.outputFile + ' (' + result.fileCount + ' files)');
  Editor.success('[' + PACKAGE_NAME + '] 打包完成: ' + result.outputFile);
  return result;
}

function electronShell() {
  try {
    var electron = require('electron');
    return electron.shell || (electron.remote && electron.remote.shell);
  } catch (error) {
    return null;
  }
}

function openWithSystem(target) {
  var command;
  var args;

  if (process.platform === 'darwin') {
    command = 'open';
    args = [target];
  } else if (process.platform === 'win32') {
    command = 'explorer';
    args = [target];
  } else {
    command = 'xdg-open';
    args = [target];
  }

  childProcess.execFile(command, args, function (error) {
    if (error) {
      Editor.warn('[' + PACKAGE_NAME + '] 无法自动打开输出目录，请手动打开: ' + target);
    }
  });
}

function openInFinder(target) {
  if (Editor.shell && Editor.shell.openPath) {
    Editor.shell.openPath(target);
    return;
  }

  if (Editor.shell && Editor.shell.openItem) {
    Editor.shell.openItem(target);
    return;
  }

  var shell = electronShell();
  if (shell && shell.openPath) {
    shell.openPath(target);
    return;
  }

  if (shell && shell.openItem) {
    shell.openItem(target);
    return;
  }

  openWithSystem(target);
  Editor.log('[' + PACKAGE_NAME + '] Output folder: ' + target);
}

module.exports = {
  load: function () {
    if (Editor.Builder && Editor.Builder.on) {
      buildFinishedHandler = function (options, callback) {
        var config = readConfig();
        if (!config.autoZipAfterBuild) {
          if (callback) {
            callback();
          }
          return;
        }

        try {
          var dest = options && (options.dest || options.buildPath || options.outputPath);
          packageBuild(dest ? {
            name: path.basename(dest),
            fullPath: dest
          } : null);
        } catch (error) {
          Editor.error('[' + PACKAGE_NAME + '] Auto zip failed: ' + error.stack);
        }

        if (callback) {
          callback();
        }
      };

      Editor.Builder.on('build-finished', buildFinishedHandler);
    }

    Editor.log('[' + PACKAGE_NAME + '] loaded');
  },

  unload: function () {
    if (Editor.Builder && Editor.Builder.removeListener && buildFinishedHandler) {
      Editor.Builder.removeListener('build-finished', buildFinishedHandler);
    }
    buildFinishedHandler = null;
  },

  messages: {
    'package-latest': function () {
      try {
        var result = packageBuild();
        openInFinder(path.dirname(result.outputFile));
      } catch (error) {
        Editor.error('[' + PACKAGE_NAME + '] ' + error.stack);
      }
    },

    'toggle-auto-zip': function () {
      var config = readConfig();
      config.autoZipAfterBuild = !config.autoZipAfterBuild;
      writeConfig(config);
      Editor.success('[' + PACKAGE_NAME + '] 构建完成后自动压缩: ' + (config.autoZipAfterBuild ? '开启' : '关闭'));
    }
  }
};
