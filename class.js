const { MongoClient } = require("mongodb");
const users = require('./users.json')[0]

class WashoDB {
    client
    dbName
    db
    users = users

    constructor(url, dbName) {
        this.client = new MongoClient(url);
        this.dbName = dbName;
        this.db = null;
    } 

    async connect() {
        await this.client.connect();
        this.db = this.client.db(this.dbName);
    }

    get(name) {
        return this.db.collection(name);
    }

    async book(collectionName, data) {
        const collection = this.get(collectionName);
        return await collection.insertOne({
            ...data,
            createdAt: Date.now()
        });
    }

    async getLastEntry(collectionName) {
        const collection = this.get(collectionName);
        return await collection.find().sort({ createdAt: -1 }).limit(1).toArray();
    }

    async isFree(collectionName) {
        const lastEntry = await this.getLastEntry(collectionName);
        if (!lastEntry.length) return true;
        const createdAt = lastEntry[0].createdAt;
        const now = Date.now();
        const diffMinutes = (now - createdAt) / (1000 * 60);
        return (diffMinutes >= 120);
    }

    isGen(phoneNumber) {
        const gen = users.find(user => user.phoneNumber === phoneNumber)
        return (gen ? true : false)
    }


}

module.exports = WashoDB;
