const { app, BrowserWindow } = require('electron');

app.whenReady().then(async () => {
  const targetW = 1280;
  const targetH = 720;

  // Let's test a window at 1280x720 (fits inside 1536x864 screen)
  const win = new BrowserWindow({
    width: targetW,
    height: targetH,
    useContentSize: true,
    show: false,
    frame: false,
    webPreferences: {
      offscreen: true,
      backgroundThrottling: false,
    }
  });

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          * { box-sizing: border-box; }
          html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; }
          .stage { width:100%; height:100%; background:linear-gradient(to right, red, green); display:flex; align-items:center; justify-content:center; }
        </style>
      </head>
      <body>
        <div class="stage">
          <h1 id="txt">TEST</h1>
        </div>
      </body>
    </html>
  `;
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));

  const vp = await win.webContents.executeJavaScript(`
    ({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      dpr: window.devicePixelRatio,
    })
  `);
  console.log('Viewport at 1280x720:', vp);

  const img = await win.webContents.capturePage();
  console.log('CapturePage size with no rect:', img.getSize());

  win.destroy();
  app.quit();
});
