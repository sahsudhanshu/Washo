const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const WashoDB = require('./class')
require('dotenv').config();

const url = process.env.MONGO_DB;
const washoDb = new WashoDB(url, 'users')
washoDb.connect()

const TARGET_GROUP = String(process.env.GROUP).trim().toLowerCase();
const client = new Client({
    authStrategy: new LocalAuth({ dataPath: './session' })
});

client.on('qr', qr => {
    console.log('📱 Scan this QR code to log in:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ Bot is ready!');
});

client.on('message', async msg => {
    const chat = await msg.getChat();

    const contact = await msg.getContact()
    if (washoDb.isGen(contact.number))

        if (chat.isGroup && chat.name.trim().toLowerCase() === TARGET_GROUP) {
            console.log(`💬 Message in target group: ${msg.body}`);

            const msgArray = msg.body.split(' ');
            if (msgArray[0] === '@washo') {
                if (msgArray[1] === 'status') {
                    const m1 = await washoDb.isFree('m1')
                    const m2 = await washoDb.isFree('m2')
                    msg.reply(`Machine 1 : ${m1 ? 'Free' : 'Occupied'}\nMachine 2 : ${m2 ? 'Free' : 'Occupied'} `)
                }
                if (msgArray[1] === 'book') {
                    if (await washoDb.isFree('m1')) {
                        washoDb.book('m1', { name: contact.name, ph: contact.number })
                        msg.reply(`Booked Washing Machine 1\nTime: 2 hr\nUser: ${contact.name} `)
                    } else if (await washoDb.isFree('m2')) {
                        washoDb.book('m2', { name: contact.name, ph: contact.number })
                        msg.reply(`Booked Washing Machine 2\nTime: 2 hr\nUser: ${contact.name} `)
                    }
                    else {
                        msg.reply('Booking Failed! , Washing Machines are already in use!')
                    }
                }
            }
        } else {
            console.log(`Ignored message from ${chat.name} `);
        }
});

client.initialize();
