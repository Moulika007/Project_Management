const mongoose = require('mongoose');

const connect = async () => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log('✅ MongoDB connected:', process.env.MONGO_URI);
};

module.exports = connect;
