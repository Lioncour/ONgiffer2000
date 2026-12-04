const crypto = require('crypto');
const path = require('path');
const express = require('express');

const app = express();
const port = process.env.PORT || 5000;

// Kommando -> filnavn i giffer/
const gifs = {
  lett: '20kglett.gif',
  backend: 'techlead.gif',
  brukervennlig: 'brukervennlig.gif',
  bukseseler: 'bukseseler.gif',
  danse: 'dans.gif',
  frontend: 'frontend.gif',
  hitman: 'hitman.gif',
  ios: 'ios.gif',
  kaffe: 'kaffe.gif',
  oppfinner: 'oppfinner.gif',
  ungdom: 'ungdom.gif',
  alko: 'alko.gif',
  kos: 'kos.gif',
  gimse: 'gimse.gif',
  okr: 'okr.gif',
  sus: 'sus.gif',
};

app.use('/giffer', express.static(path.join(__dirname, 'giffer'), { maxAge: '7d' }));

// På Vercel kommer forespørslene inn som /api, lokalt som /
const routes = ['/', '/api'];

app.get(routes, (req, res) => res.send('works'));

app.post(routes, async (req, res) => {
  const raw = await readRawBody(req);

  if (!verifySlack(req, raw)) {
    return res.status(401).send('Ugyldig signatur');
  }

  const body = Object.fromEntries(new URLSearchParams(raw));
  const text = (body.text || '').trim().toLowerCase();
  console.log('User searched for: ' + text);

  if (!gifs.hasOwnProperty(text)) {
    return res.json({
      response_type: 'ephemeral',
      text: 'Dissa kan giffes:\n' + Object.keys(gifs).sort().join('\n'),
    });
  }

  const url = `${baseUrl(req)}/giffer/${gifs[text]}`;
  res.json({
    response_type: 'in_channel',
    blocks: [{ type: 'image', image_url: url, alt_text: text }],
  });
});

// Offentlig adresse til appen. Sett BASE_URL hvis den ikke kan leses fra forespørselen.
function baseUrl(req) {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  return `${proto}://${req.headers['x-forwarded-host'] || req.headers.host}`;
}

// Leser rå body (trengs for å sjekke Slack-signaturen).
function readRawBody(req) {
  if (typeof req.rawBody === 'string') return Promise.resolve(req.rawBody);
  return new Promise((resolve, reject) => {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

// https://api.slack.com/authentication/verifying-requests-from-slack
// Hoppes over hvis SLACK_SIGNING_SECRET ikke er satt.
function verifySlack(req, raw) {
  const secret = process.env.SLACK_SIGNING_SECRET;
  if (!secret) return true;

  const ts = req.headers['x-slack-request-timestamp'];
  const sig = req.headers['x-slack-signature'];
  if (!ts || !sig || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;

  const expected =
    'v0=' + crypto.createHmac('sha256', secret).update(`v0:${ts}:${raw}`).digest('hex');
  return (
    expected.length === sig.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))
  );
}

if (require.main === module) {
  app.listen(port, () => console.log(`ONgiffer2000 lytter på port ${port}`));
}

module.exports = app;
