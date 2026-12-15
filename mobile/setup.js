const fs = require('fs');
const zlib = require('zlib');

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let k = 0; k < 8; k++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function png(w, h, r, g, b, path) {
  const rowLen = 1 + w * 3;
  const raw = Buffer.alloc(rowLen * h);
  for (let y = 0; y < h; y++) {
    const o = y * rowLen;
    raw[o] = 0;
    for (let x = 0; x < w; x++) {
      raw[o + 1 + x * 3] = r;
      raw[o + 2 + x * 3] = g;
      raw[o + 3 + x * 3] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  fs.writeFileSync(
    path,
    Buffer.concat([
      sig,
      chunk('IHDR', ihdr),
      chunk('IDAT', zlib.deflateSync(raw)),
      chunk('IEND', Buffer.alloc(0)),
    ])
  );
}

fs.mkdirSync('assets', { recursive: true });
['icon', 'adaptive-icon', 'splash'].forEach((n) =>
  png(1024, 1024, 27, 127, 59, 'assets/' + n + '.png')
);

const app = {
  expo: {
    name: 'NôdjuntaAgro GB',
    slug: 'nodjuntaagro-gb',
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    backgroundColor: '#FBF6EA',
    icon: './assets/icon.png',
    assetBundlePatterns: ['**/*'],
    plugins: [
      [
        'expo-splash-screen',
        {
          image: './assets/splash.png',
          backgroundColor: '#1B7F3B',
          resizeMode: 'contain',
        },
      ],
      'expo-font',
    ],
    ios: { supportsTablet: true, bundleIdentifier: 'gw.nodjunta.agro' },
    android: {
      package: 'gw.nodjunta.agro',
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#1B7F3B',
      },
      permissions: [
        'CAMERA',
        'READ_MEDIA_IMAGES',
        'READ_MEDIA_VIDEO',
        'ACCESS_FINE_LOCATION',
        'ACCESS_COARSE_LOCATION',
      ],
    },
    extra: { eas: { projectId: '315b394a-f88e-4a50-abdc-800d648aef1b' } },
    owner: 'pedrolopesdjedjo1',
  },
};

fs.writeFileSync('app.json', JSON.stringify(app, null, 2) + '\n');
console.log('Pronto: assets criados e app.json atualizado');
