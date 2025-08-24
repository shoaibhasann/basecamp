import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const connecting = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ Database connected ${connecting.connection.host}`);
    } catch (error) {
        console.log("❌ Failed to connect Database", error);
        process.exit(1);
    }
}

export default connectDB;