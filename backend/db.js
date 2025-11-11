const mongoose=require('mongoose');
const dotenv=require('dotenv');

dotenv.config();


const userSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        trim:true,
        minLength:3,
        maxLength:30,
        unique:true,
        lowercase:true  
    },
    password:{
        type:String,
        required:true,
        minLength:6
    },
    firstName:{
        type:String,
        required:true,
        maxLength:50,
        trim:true
    },
    lastName:{
        type:String,
        required:true,
        maxLength:50,
        trim:true
    }
})

const AccountSchema=new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    balance:{
        type:Number,
        required:true
    }
})

const User=mongoose.model('User',userSchema);
const Account=mongoose.model('Account',AccountSchema);
module.exports={User,Account};