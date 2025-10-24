
const mongoose=require("mongoose")
const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://localhost:27017/ucconnect")
        console.log("connection ok");
        
        
    } catch (error) {
        console.log("connection failed");
        
        
    }
}
module.exports = connectDB;
