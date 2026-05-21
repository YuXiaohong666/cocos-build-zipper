'use strict';

var fs = require('fs');
var path = require('path');
var zlib = require('zlib');

var CRC_TABLE = makeCrcTable();

function makeCrcTable() {
  var table = new Array(256);
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
}

function crc32(buffer) {
  var crc = 0 ^ -1;
  for (var i = 0; i < buffer.length; i++) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ buffer[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

function dosDateTime(date) {
  var year = date.getFullYear();
  if (year < 1980) {
    year = 1980;
  }

  var dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  var dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return {
    time: dosTime,
    date: dosDate
  };
}

function toZipPath(filePath) {
  return filePath.split(path.sep).join('/');
}

function mkdirp(dir) {
  if (!fs.existsSync(dir)) {
    mkdirp(path.dirname(dir));
    fs.mkdirSync(dir);
  }
}

function collectFiles(rootDir, currentDir, result) {
  var names = fs.readdirSync(currentDir);
  names.sort();

  names.forEach(function (name) {
    if (name === '.DS_Store') {
      return;
    }

    var fullPath = path.join(currentDir, name);
    var stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      collectFiles(rootDir, fullPath, result);
      return;
    }

    if (stat.isFile()) {
      result.push({
        fullPath: fullPath,
        relativePath: toZipPath(path.relative(rootDir, fullPath)),
        stat: stat
      });
    }
  });
}

function writeUInt16(value) {
  var buffer = Buffer.alloc(2);
  buffer.writeUInt16LE(value, 0);
  return buffer;
}

function writeUInt32(value) {
  var buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(value >>> 0, 0);
  return buffer;
}

function createZip(sourceDir, outputFile) {
  if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
    throw new Error('Build directory does not exist: ' + sourceDir);
  }

  mkdirp(path.dirname(outputFile));

  var files = [];
  collectFiles(sourceDir, sourceDir, files);

  var localParts = [];
  var centralParts = [];
  var offset = 0;

  files.forEach(function (file) {
    var input = fs.readFileSync(file.fullPath);
    var compressed = zlib.deflateRawSync(input, { level: 9 });
    var nameBuffer = Buffer.from(file.relativePath, 'utf8');
    var crc = crc32(input);
    var stamp = dosDateTime(file.stat.mtime);

    var localHeader = Buffer.concat([
      writeUInt32(0x04034b50),
      writeUInt16(20),
      writeUInt16(0x0800),
      writeUInt16(8),
      writeUInt16(stamp.time),
      writeUInt16(stamp.date),
      writeUInt32(crc),
      writeUInt32(compressed.length),
      writeUInt32(input.length),
      writeUInt16(nameBuffer.length),
      writeUInt16(0),
      nameBuffer
    ]);

    localParts.push(localHeader, compressed);

    var centralHeader = Buffer.concat([
      writeUInt32(0x02014b50),
      writeUInt16(20),
      writeUInt16(20),
      writeUInt16(0x0800),
      writeUInt16(8),
      writeUInt16(stamp.time),
      writeUInt16(stamp.date),
      writeUInt32(crc),
      writeUInt32(compressed.length),
      writeUInt32(input.length),
      writeUInt16(nameBuffer.length),
      writeUInt16(0),
      writeUInt16(0),
      writeUInt16(0),
      writeUInt16(0),
      writeUInt32(0),
      writeUInt32(offset),
      nameBuffer
    ]);

    centralParts.push(centralHeader);
    offset += localHeader.length + compressed.length;
  });

  var centralDirectory = Buffer.concat(centralParts);
  var endOfCentralDirectory = Buffer.concat([
    writeUInt32(0x06054b50),
    writeUInt16(0),
    writeUInt16(0),
    writeUInt16(files.length),
    writeUInt16(files.length),
    writeUInt32(centralDirectory.length),
    writeUInt32(offset),
    writeUInt16(0)
  ]);

  fs.writeFileSync(outputFile, Buffer.concat(localParts.concat([centralDirectory, endOfCentralDirectory])));

  return {
    fileCount: files.length,
    outputFile: outputFile
  };
}

module.exports = {
  createZip: createZip
};
