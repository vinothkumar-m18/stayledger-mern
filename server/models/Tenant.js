import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema({
    name:{type:String, required:true, trim:true},
    phone:{type:String, required:true, trim:true},
    roomId:{type:mongoose.Schema.Types.ObjectId, ref:'Room', required:true},
    checkInDate:{type:Date, default:Date.now},
    securityDeposit:{type:Number, default:0, min:0},
    status:{
        type:String,
        enum:['Active', 'Notice', 'Vacated'],
        default:'Active'
    }
},
{
    timestamps:true
});
export default mongoose.model('Tenant', tenantSchema);