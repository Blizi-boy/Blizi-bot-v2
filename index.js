const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const OWNER = '2347041060325@s.whatsapp.net';
const BOT_NAME = 'Blizi-bot';
async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth');
    const sock = makeWASocket({ auth: state, printQRInTerminal: false });
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
        if (qr) {
            const code = await sock.requestPairingCode('2347041060325');
            console.log('Your pairing code:', code);
        }
        if (connection === 'close') {
            const shouldReconnect = new Boom(lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log(BOT_NAME + ' connected!');
        }
    });
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message) return;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        const from = msg.key.remoteJid;
        if (msg.key.fromMe) return;
        if (text === '.blizi') { await sock.sendMessage(from, { text: 'Yes sir!' }); }
        if (text === '.owner') { await sock.sendMessage(from, { text: BOT_NAME + ' was created by the one and only Blizi-boy' }); }
    });
}
startBot();
