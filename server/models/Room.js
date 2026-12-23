import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
    roomNumber:{type:String, unique:true, required:true, trim:true},
    floor:{type:Number, required:true, min:0},
    totalBeds:{type:Number, required:true, min:1},
    occupiedBeds:{type:Number, default:0, min:0},
    rentPerBed:{type:Number, required:true, min:0},
    lastMeterReading:{type:Number, default:0, min:0}
},{
    timestamps:true
});
export default mongoose.model('Room', roomSchema);