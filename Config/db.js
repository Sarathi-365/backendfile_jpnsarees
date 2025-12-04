import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // Set strictQuery to false to prepare for Mongoose 7
    mongoose.set('strictQuery', false);
    
    // Connect to MongoDB
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // Log successful connection with details
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📦 Database Name: ${conn.connection.name}`);
    
  } catch (error) {
    // Log detailed error information
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    
    // Exit process with failure
    process.exit(1);
  }
};

export default connectDB;