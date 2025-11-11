const dotenv= require ("dotenv");
const mongoose=require('mongoose');
dotenv.config();
const connectDB=async()=>{
    try{
        console.log("Connecting to MongoDB with URI:", process.env.MONGODB_URI);
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB connected");
    }catch(err){
        console.error(err.message);
        process.exit(1);
    }
}

module.exports=connectDB;