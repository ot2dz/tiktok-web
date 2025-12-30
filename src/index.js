const QueueManager = require('./queue_manager');

const users = process.argv.slice(2);

if (users.length === 0) {
    console.log("Usage: node src/index.js <username1> <username2> ...");
    process.exit(1);
}

const manager = new QueueManager(users);
manager.start();

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log("\nStopping...");
    manager.stop();
    process.exit(0);
});
