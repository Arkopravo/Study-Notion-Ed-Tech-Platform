const mongoose = require("mongoose");
require('dotenv').config();

exports.connect = () => {
    mongoose.connect(process.env.MONGODB_URL)
    .then(() => { console.log("DB Connection Successful"); })
    .catch((error) => {
        console.log("Db Connection Failed");
        console.error(error);
        process.exit(1);    // Program exited due to an error [1 -> error, 0 -> successfull]
    })
};